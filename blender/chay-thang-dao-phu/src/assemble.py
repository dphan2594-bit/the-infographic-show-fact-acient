# frames -> 1080x1920 film.  python assemble.py <frames dir> <out dir> [step]   writes jpg frames; then encode.sh joins them with the sound
import sys,os,glob,json,math,numpy as np,cv2
from multiprocessing import Pool
from PIL import Image,ImageDraw,ImageFont
import film
cv2.setNumThreads(1); DP=film.DP; FPS=24; W,H=1080,1920; END=1315; SRC=sys.argv[1] if len(sys.argv)>1 else DP+'fr/final'; OUT=sys.argv[2] if len(sys.argv)>2 else DP+'fr/out'
SH=sorted((s.f0,s.f1,n) for n,s in film.SHOTS.items()); START={a:n for a,b,n in SH}
def shot(f): return next((a,b,n) for a,b,n in SH if a<=f<b)
# whip pans: direction in which the picture travels when the film crosses that cut
WHIP={'S04':(-1,0,1.),'S07':(-1,0,.8),'S12':(0,1,.6),'S14':(1,0,1.),'S15':(-1,0,1.),'S17':(0,-1,.35),'S19':(0,-1,1.),'S20':(0,1,1.),'S21':(-1,0,.8)}
# push-in cuts: the first shot keeps growing into the second (matching thing in the middle of both)
PUSH={'S02':.10,'S03':.06,'S11':.16,'S18':.12,'S22':.10,'S24':.12,'S16':.05}
BLOOM={'S04':.14,'S05':.14,'S06':.16,'S07':.14,'S08':.14,'S09':.14,'S10':.18}
yy,xx=np.mgrid[-1:1:H*1j,-1:1:W*1j]; VIG=(1-.20*np.clip((xx**2*.8+yy**2*.8)-.45,0,None)).astype('f4')[...,None]; del xx,yy
def raw(f): 
    p=f'{SRC}/{f:05d}.png'; m=cv2.imread(p) if os.path.exists(p) else None; return m
def flowblur(f,a,b,m):
    """180 degree shutter: smear every pixel along its own motion between the neighbouring frames"""
    g=lambda q:cv2.cvtColor(cv2.resize(q,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY); p=raw(f-1) if f-1>=a else None; n=raw(f+1) if f+1<b else None; D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); c=g(m); F=[]
    if n is not None: F.append(D.calc(c,g(n),None))
    if p is not None: F.append(-D.calc(c,g(p),None))
    if not F: return m
    fl=sum(F)/len(F)
    if len(F)==2: # where the two estimates disagree (edges, flapping cloth) trust the smaller one
        k=np.linalg.norm(F[0]-F[1],axis=2,keepdims=True); s=np.where(np.linalg.norm(F[0],axis=2,keepdims=True)<np.linalg.norm(F[1],axis=2,keepdims=True),F[0],F[1]); u=np.clip(k/6-.3,0,1); fl=fl*(1-u)+s*u
    fl=cv2.GaussianBlur(fl,(0,0),2.5); fl=cv2.resize(fl,(m.shape[1],m.shape[0]))*2*.5; L=np.linalg.norm(fl,axis=2)
    if L.max()<1.2: return m
    fl*=np.minimum(1,46/np.maximum(L,1e-3))[...,None]; Y,X=np.mgrid[0:m.shape[0],0:m.shape[1]].astype('f4'); s=np.zeros(m.shape,'f4'); N=15
    for i in range(N): q=(i+.5)/N-.5; s+=cv2.remap(m,X-fl[...,0]*q,Y-fl[...,1]*q,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
    return s/N
def grade(m,n):
    a=cv2.resize(m.astype('f4'),(W,H),interpolation=cv2.INTER_LANCZOS4)/255; a=np.clip(a+.42*(a-cv2.GaussianBlur(a,(0,0),1.4)),0,1)
    sm=cv2.resize(a,(W//6,H//6),interpolation=cv2.INTER_AREA); br=sm*np.clip((sm.max(2,keepdims=True)-.80)/.2,0,1); q=.5*cv2.GaussianBlur(br,(0,0),4)+.5*cv2.GaussianBlur(br,(0,0),14); a=1-(1-a)*(1-BLOOM.get(n,.09)*cv2.resize(q,(W,H)))
    a=a+.055*(a-.5)*4*a*(1-a)*2; l=a.mean(2,keepdims=True); a=l+(a-l)*1.07; return np.clip(a,0,1)*VIG
def move(a,dx,dy,z,bx,by,N=17):
    """shift (dx,dy) px, zoom z, smeared over (bx,by) px, mirrored past the edges"""
    s=np.zeros_like(a); N=N if abs(bx)+abs(by)>2 else 1
    for i in range(N): q=(i+.5)/N-.5; M=np.float32([[z,0,W/2*(1-z)+dx+bx*q],[0,z,H*.45*(1-z)+dy+by*q]]); s+=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
    s/=N; k=(int(abs(bx)/N)|1,int(abs(by)/N)|1); return cv2.blur(cv2.blur(s,k),k) if max(k)>1 else s
def sfn(u): u=min(1,max(0,u)); return u*u*(3-2*u)
def picture(f):
    a,b,n=shot(f); m=raw(f)
    if m is None: return None
    im=grade(flowblur(f,a,b,m),n)
    r=b-f; nx=START.get(b); 
    if nx in WHIP and r<=3: dx,dy,k=WHIP[nx]; S=W if dx else H*.62; o={3:.05,2:.20,1:.55}[r]*k; v={3:.10,2:.28,1:.55}[r]*k; im=move(im,dx*S*o,dy*S*o,1.,dx*S*v,dy*S*v)
    elif nx in PUSH and r<=4: k=PUSH[nx]*(1-(r-1)/4)**2; im=move(im,0,0,1+k,0,0)
    r=f-a
    if n in WHIP and r<=3 and a: dx,dy,k=WHIP[n]; S=W if dx else H*.62; o={0:.42,1:.15,2:.045,3:.01}[r]*k; v={0:.55,1:.27,2:.10,3:.03}[r]*k; im=move(im,-dx*S*o,-dy*S*o,1.,dx*S*v,dy*S*v)
    elif n in PUSH and r<=4 and a: k=PUSH[n]*.6*(1-r/5)**2; im=move(im,0,0,1+k,0,0)
    return im
def job(f):
    p=f'{OUT}/{f:05d}.jpg'
    if os.path.exists(p) and os.path.getmtime(p)>max([os.path.getmtime(f'{SRC}/{q:05d}.png') for q in(f-1,f,f+1) if os.path.exists(f'{SRC}/{q:05d}.png')] or [0]): return 0
    im=picture(f)
    if im is None: return 0
    rng=np.random.default_rng(f); im=im+cv2.resize(rng.normal(0,.010,(H//2,W//2)).astype('f4'),(W,H))[...,None]; cv2.imwrite(p,(np.clip(im,0,1)*255+.5).astype('u1'),[cv2.IMWRITE_JPEG_QUALITY,96]); return 1
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); st=int(sys.argv[3]) if len(sys.argv)>3 else 1
    with Pool(int(os.environ.get('P','4'))) as p: print('made',sum(p.imap_unordered(job,range(0,END,st),8)))
