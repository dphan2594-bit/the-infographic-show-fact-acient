# frames -> 1080x1920 film with labels and transitions (no straight cuts).  python assemble.py <frames dir> <out dir> [step]
import sys,os,json,math,numpy as np,cv2
from multiprocessing import Pool
from PIL import Image,ImageDraw,ImageFont
import film
cv2.setNumThreads(1); DP=film.DP; FPS=24; W,H=1080,1920; SRC=sys.argv[1] if len(sys.argv)>1 else DP+'fr/final'; OUT=sys.argv[2] if len(sys.argv)>2 else DP+'fr/out'
S={n:s for n,s in film.SHOTS.items() if n!='C03'}; ORD=list(S); END=max(s.f1 for s in S.values()); TTF=os.environ.get('TTF','../dl/pf/ttf/')
# how each shot is entered: 6 frames (0.25 s), three on each side of the join
TR=dict(A02=('slide',(-1,0)),A03=('zoom',),A04=('dis',),A05=('slide',(1,0)),A06=('flip',),A07=('zoom',),B01=('flip',),B02=('dis',),B03=('slide',(1,0)),B04=('slide',(-1,0)),B05=('dis',),B06=('zoom',),B07=('dis',),C01=('slide',(0,-1)),C02=('split',))
K=3
BLOOM={'A01':.14,'A02':.12,'A03':.14,'A04':.14,'A05':.16,'A06':.12,'A07':.14}
yy,xx=np.mgrid[-1:1:H*1j,-1:1:W*1j]; VIG=(1-.16*np.clip((xx**2*.8+yy**2*.8)-.45,0,None)).astype('f4')[...,None]; EDGE=np.clip((xx**2+yy**2*.9)-.25,0,1).astype('f4')[...,None]; del xx,yy
def rd(n,i):
    p=f'{SRC}/{n}_{i:04d}.png'
    if not os.path.exists(p) and os.environ.get('NEAR'): p=next((x for x in(f'{SRC}/{n}_{k:04d}.png' for k in(i-1,i+1)) if os.path.exists(x)),p)   # drafts rendered on every second frame
    return cv2.imread(p) if os.path.exists(p) else None
def raw(n,i):
    a=rd(n,i)
    if n!='C02' or a is None: return a
    b=rd('C03',i); return None if b is None else np.vstack([a,b])
def flowblur(n,i,m):
    """180 degree shutter: smear every pixel along its own motion between the neighbouring frames"""
    s=S[n]; N=s.f1-s.f0+s.pre+s.post
    g=lambda q:cv2.cvtColor(cv2.resize(q,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY); p=raw(n,i-1) if i>0 else None; x=raw(n,i+1) if i+1<N else None; D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); c=g(m); F=[]
    if x is not None: F.append(D.calc(c,g(x),None))
    if p is not None: F.append(-D.calc(c,g(p),None))
    if not F: return m
    fl=sum(F)/len(F)
    if len(F)==2:
        k=np.linalg.norm(F[0]-F[1],axis=2,keepdims=True); q=np.where(np.linalg.norm(F[0],axis=2,keepdims=True)<np.linalg.norm(F[1],axis=2,keepdims=True),F[0],F[1]); u=np.clip(k/6-.3,0,1); fl=fl*(1-u)+q*u
    fl=cv2.GaussianBlur(fl,(0,0),2.5); fl=cv2.resize(fl,(m.shape[1],m.shape[0])); L=np.linalg.norm(fl,axis=2)
    if L.max()<1.2: return m
    fl*=np.minimum(1,46/np.maximum(L,1e-3))[...,None]; Y,X=np.mgrid[0:m.shape[0],0:m.shape[1]].astype('f4'); s_=np.zeros(m.shape,'f4'); N=15
    for i in range(N): q=(i+.5)/N-.5; s_+=cv2.remap(m,X-fl[...,0]*q,Y-fl[...,1]*q,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
    return s_/N
def grade(m,n):
    a=cv2.resize(m.astype('f4'),(W,H),interpolation=cv2.INTER_LANCZOS4)/255; a=np.clip(a+.42*(a-cv2.GaussianBlur(a,(0,0),1.4)),0,1)
    sm=cv2.resize(a,(W//6,H//6),interpolation=cv2.INTER_AREA); br=sm*np.clip((sm.max(2,keepdims=True)-.80)/.2,0,1); q=.5*cv2.GaussianBlur(br,(0,0),4)+.5*cv2.GaussianBlur(br,(0,0),14); a=1-(1-a)*(1-BLOOM.get(n,.09)*cv2.resize(q,(W,H)))
    a=a+.055*(a-.5)*4*a*(1-a)*2; l=a.mean(2,keepdims=True); a=l+(a-l)*1.07; return np.clip(a,0,1)*VIG
def sfn(u): u=min(1,max(0,u)); return u*u*(3-2*u)
def aff(a,dx=0,dy=0,z=1.): return cv2.warpAffine(a,np.float32([[z,0,W/2*(1-z)+dx],[0,z,H*.45*(1-z)+dy]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
def slide(a,o,v,d):
    """picture shifted by o (fraction of the frame) along d and smeared over v"""
    L=(W if d[0] else H)*1.; N=17 if v>.004 else 1; s=np.zeros_like(a)
    for i in range(N): q=o+v*((i+.5)/N-.5); s+=aff(a,d[0]*q*L,d[1]*q*L)
    s/=N; k=(int(abs(d[0])*v*L/N)|1,int(abs(d[1])*v*L/N)|1); return cv2.blur(cv2.blur(s,k),k) if max(k)>1 else s
def zoomb(a,z,v):
    N=15 if v>.004 else 1; s=np.zeros_like(a)
    for i in range(N): s+=aff(a,z=z*(1+v*((i+.5)/N-.5)))
    return s/N
def flip(a,th):
    """the frame turning about its vertical axis, th in radians"""
    c,s=math.cos(th),math.sin(th); d=2.6; P=[]
    for x,y in((-1,-1),(1,-1),(1,1),(-1,1)): X,Z=x*c,x*s*.5625; k=d/(d+Z); P.append((W/2+X*W/2*k,H/2+y*H/2*k))
    M=cv2.getPerspectiveTransform(np.float32([(0,0),(W,0),(W,H),(0,H)]),np.float32(P)); bg=cv2.resize(cv2.GaussianBlur(cv2.resize(a,(W//12,H//12),interpolation=cv2.INTER_AREA),(0,0),5),(W,H))*.55; im=cv2.warpPerspective(a,M,(W,H),flags=cv2.INTER_AREA); k=cv2.warpPerspective(np.ones((H,W),'f4'),M,(W,H))[...,None]; return bg*(1-k)+im*(1-.35*abs(s))*k
# ---------------------------------------------------------------- labels
LB=json.load(open(DP+'data/labels.json')); TEAL=(25,211,197); INK=(22,24,34); RED=(214,38,36); GRN=(24,140,78)
def font(sz,f='BeVietnamPro800'): return ImageFont.truetype(TTF+f+'.ttf',sz)
def chip(tx,sz,fill,edge,fg,pad=(30,15),r=20,w=6,fnt='BeVietnamPro800',tail=False,icon=None):
    F=font(sz,fnt); b=F.getbbox(tx); tw=b[2]-b[0]; asc,desc=F.getmetrics(); th=int((asc+desc)*.80); ic=int(th*.95) if icon else 0; w_,h_=tw+2*pad[0]+ic,th+2*pad[1]; im=Image.new('RGBA',(w_+24,h_+24+(26 if tail else 0)),(0,0,0,0)); sh=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(im)
    if tail: d.polygon([(im.width/2-26,h_+4),(im.width/2+26,h_+4),(im.width/2,h_+36)],fill=edge)
    d.rounded_rectangle([12,12,12+w_,12+h_],r,fill=fill,outline=edge,width=w)
    if tail: d.polygon([(im.width/2-16,h_+4),(im.width/2+16,h_+4),(im.width/2,h_+22)],fill=fill)
    d.text((12+pad[0]+ic-b[0],12+h_/2),tx,font=F,fill=fg,anchor='lm')
    if icon:
        cx,cy,q=12+pad[0]+ic*.36,12+h_/2,ic*.30
        if icon=='v': d.line([(cx-q,cy),(cx-q*.25,cy+q*.75),(cx+q,cy-q*.8)],fill=fg,width=int(q*.52),joint='curve')
        else: d.line([(cx-q*.8,cy-q*.8),(cx+q*.8,cy+q*.8)],fill=fg,width=int(q*.52)); d.line([(cx-q*.8,cy+q*.8),(cx+q*.8,cy-q*.8)],fill=fg,width=int(q*.52))
    return im
def paste(a,im,x,y,z=1.,rot=0,al=1.):
    """RGBA chip centred on x,y over the float BGR picture"""
    if al<=.01: return a
    if rot: im=im.rotate(rot,Image.BICUBIC,expand=True)
    if abs(z-1)>.003: im=im.resize((max(2,int(im.width*z)),max(2,int(im.height*z))),Image.LANCZOS)
    q=np.asarray(im).astype('f4')/255; h,w=q.shape[:2]; x0,y0=int(round(x-w/2)),int(round(y-h/2)); X0,Y0=max(0,x0),max(0,y0); X1,Y1=min(W,x0+w),min(H,y0+h)
    if X1<=X0 or Y1<=Y0: return a
    q=q[Y0-y0:Y1-y0,X0-x0:X1-x0]; k=q[...,3:]*al; a[Y0:Y1,X0:X1]=a[Y0:Y1,X0:X1]*(1-k)+q[...,2::-1]*k; return a
def popz(r):
    u=min(1,(r+1)/6)-1; return 1+u*u*(2.9*u+1.9)
def clock(r,N):
    s=230; im=Image.new('RGBA',(s*2,s*2),(0,0,0,0)); d=ImageDraw.Draw(im); c=s; R=190; d.ellipse([c-R-12,c-R-12,c+R+12,c+R+12],fill=(*TEAL,255)); d.ellipse([c-R,c-R,c+R,c+R],fill=(250,246,234,255))
    for i in range(12): a=i*math.pi/6; q=R*.86; e=R*(.70 if i%3==0 else .78); d.line([(c+q*math.sin(a),c-q*math.cos(a)),(c+e*math.sin(a),c-e*math.cos(a))],fill=INK,width=12 if i%3==0 else 7)
    u=r/max(1,N-1); u=u*u*(3-2*u); m=u*3*2*math.pi; h=(9+3*u)*math.pi/6
    for a,L,w in((h,.48,20),(m,.72,13)): d.line([(c,c),(c+R*L*math.sin(a),c-R*L*math.cos(a))],fill=INK,width=w)
    d.ellipse([c-15,c-15,c+15,c+15],fill=RED); return im.resize((s,s),Image.LANCZOS)
def labels(a,n,f):
    for o in LB['labels']:
        if o['shot']!=n: continue
        r=f-o['f0']; N=len(o['pos'])
        if r<0 or r>=N: continue
        x,y=o['pos'][r]; st=o['style']; z=popz(r); end=N-r; al=min(1,(r+1)/3)*(min(1,end/3) if f+3<S[n].f1 else 1)
        if st=='tag':
            im=chip(o['text'],54,(250,247,238,255) if not o.get('dark') else (*RED,255),(*TEAL,255) if not o.get('dark') else (255,255,255,255),INK if not o.get('dark') else (255,255,255),tail=True); k=f-o.get('strike',10**9); 
            if k>=0:
                a=a*(1-EDGE*np.array([.55,.60,.25],'f4')*min(1,(k+1)/5)); d=ImageDraw.Draw(im); u=min(1,(k+1)/4); d.line([(26,im.height*.40+14),(26+(im.width-52)*u,im.height*.40+14-24*u)],fill=(*RED,255),width=15)
            x=min(W-im.width/2-34,max(im.width/2+34,x)); a=paste(a,im,x,max(330,y-im.height/2),z,0,al)
        elif st=='title':
            for i,(t,sz) in enumerate(zip(o['text'].split('|'),(150,112))):
                r2=r-3*i
                if r2<0: continue
                F=font(sz,'Anton'); b=F.getbbox(t,stroke_width=9); im=Image.new('RGBA',(b[2]-b[0]+20,b[3]-b[1]+20),(0,0,0,0)); ImageDraw.Draw(im).text((10-b[0],10-b[1]),t,font=F,fill=(255,255,255) if i==0 else TEAL,stroke_width=9,stroke_fill=INK); a=paste(a,im,x,y+i*165,popz(r2),0,al)
        elif st in('win','lose'): a=paste(a,chip(o['text'],84,(*(GRN if st=='win' else RED),255),(255,255,255,255),(255,255,255),(38,20),26,8,icon='v' if st=='win' else 'x'),x,y,z,0,al)
        elif st=='stamp': 
            q=1+.9*max(0,1-(r+1)/4); a=paste(a,chip(o['text'],96,(0,0,0,0),(*RED,255),RED,(30,16),14,11,'Anton'),x,y,q,9,min(1,(r+1)/3)*al)
        elif st=='clock': a=paste(a,clock(r,N),x,y,z,0,al)
        elif st=='pick': on=f-o['on']; a=paste(a,chip(o['text'],78,(250,247,238,255) if on<0 else (*TEAL,255),(*INK,255),INK,(36,16),24,7),x,y,1+(.10*math.sin(min(1,on/7)*math.pi) if on>=0 else 0),0,1)
    return a
def tags(a,f):
    for t,f0,f1 in LB['tags']:
        if f0<=f<f1: r=f-f0; al=min(1,(r+1)/5)*min(1,(f1-f)/5); im=chip(t,38,(*INK,215),(*TEAL,255),(255,255,255),(22,10),16,4); a=paste(a,im,46+im.width/2,196+im.height/2,1,0,al)
    return a
# ---------------------------------------------------------------- one picture
def base(n,f):
    """shot n at film frame f (may reach into its handles), labels included"""
    i=f-S[n].f0+S[n].pre; m=raw(n,i)
    if m is None: return None
    im=grade(flowblur(n,i,m),n)
    if n=='C02': im[H//2-7:H//2+7]=np.array(TEAL[::-1],'f4')/255
    return labels(im,n,f)
def picture(f):
    n=next(k for k in ORD if S[k].f0<=f<S[k].f1); j=ORD.index(n); nx=ORD[j+1] if j+1<len(ORD) else None; r=S[n].f1-f; q=f-S[n].f0
    out=nx and r<=K and TR[nx]; inn=n in TR and q<K and TR[n]; T=out or inn
    if not T: return base(n,f)
    A,B=(n,nx) if out else (ORD[j-1],n); u=((K-r) if out else (K+q)); u=(u+.5)/(2*K); kind=T[0]     # u 0..1 through the join
    if kind=='dis':
        a,b=base(A,f),base(B,f); 
        if a is None or b is None: return None
        w=sfn(u); return a*(1-w)+b*w
    im=base(n,f)
    if im is None: return None
    if kind=='slide': d=T[1]; o={0:.05,1:.20,2:.52}[int(u*6)] if out else {3:-.44,4:-.15,5:-.04}[int(u*6)]; v={0:.10,1:.28,2:.55,3:.55,4:.26,5:.09}[int(u*6)]; return slide(im,o,v,d)
    if kind=='zoom': z,v={0:(1.05,.05),1:(1.18,.16),2:(1.45,.34),3:(1.42,.30),4:(1.13,.13),5:(1.03,.04)}[int(u*6)]; return zoomb(im,z,v)
    if kind=='flip': th={0:.18,1:.62,2:1.22,3:-1.18,4:-.55,5:-.14}[int(u*6)]; return flip(im,th)
    if kind=='split':
        if out: return zoomb(im,1+.02*(K-r),0)
        p=base(A,S[A].f1-1); s=[.62,.24,.06][q]; o=p*.8; w=int(W*s); t=slide(im,0,.0,(1,0)); o[:H//2,:W-w]=t[:H//2,w:]; o[H//2:,w:]=t[H//2:,:W-w]; return o
def job(f):
    p=f'{OUT}/{f:05d}.jpg'
    if os.path.exists(p) and not os.environ.get('FORCE'): return 0
    im=picture(f)
    if im is None: return 0
    im=tags(im,f); rng=np.random.default_rng(f); im=im+cv2.resize(rng.normal(0,.010,(H//2,W//2)).astype('f4'),(W,H))[...,None]; cv2.imwrite(p,(np.clip(im,0,1)*255+.5).astype('u1'),[cv2.IMWRITE_JPEG_QUALITY,96]); return 1
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); sel=sys.argv[3] if len(sys.argv)>3 else '1'; fs=[int(x) for x in sel[1:].split(',')] if sel[0]=='f' else range(0,END,int(sel))
    with Pool(int(os.environ.get('P','4'))) as p: print('made',sum(p.imap_unordered(job,fs,4)),'of',END)
