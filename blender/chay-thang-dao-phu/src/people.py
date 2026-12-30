from wear import *
import spec
HX=lambda r:(r[0],r[1],r[2])
def headbox(v):
    b=BV; m=(b[:,1]>7.75)&(b[:,1]<8.05)&(np.arange(19158)<13380); q=v[m]; top=v[:13380][np.argmax(b[:13380,1])]; return dict(c=np.array([0,(q[:,1].min()+q[:,1].max())/2,(q[:,2].min()+q[:,2].max())/2]),rx=(q[:,0].max()-q[:,0].min())/2,rz=(q[:,2].max()-q[:,2].min())/2,top=top[1])
IMG=lambda n:DP+f'data/{n}.png'
def mk(n,**k):
    v,sk,g=spec.get(n); a=Actor(n,spec.MORPH[n],**k); a.g=g; a.hb=headbox(a.V0); return a,g
FRONT=lambda w0,w1,wa=1.4,neck=5.6: None
def openfront(w_top,w_waist,w_hem,waist,neck,hem):
    """planes keeping cloth outside a front opening on each side -> done as keep test on signed distance"""
    def width(y): return np.interp(y,[hem,waist,neck],[w_hem,w_waist,w_top])
    return width
def outer(r,name,m,width,off=.13,back=True,side=None,cut=None):
    """outer coat = robe minus front opening |x|<width(y) for z front; cut exactly along the opening using warped slicing"""
    g=r.g; 
    class L2(Layer): pass
    V=g.V1; F=g.F1
    # signed distance field per vertex, slice via field instead of plane
    x,y,z=V[:,0],V[:,1],V[:,2]; front=z>.0; d=np.where(front,np.abs(x)-width(y),1.); arm=np.zeros(len(V),bool); arm[np.unique(F[g.farm>0])]=True; d=np.where(arm,1.,d)
    return fieldlayer(r,name,m,d,off)
def fieldlayer(r,name,m,d,off,edgekeep=.35,keepf=None):
    g=r.g; V=np.c_[g.V1[g.F1].reshape(-1,3),g.uv.reshape(-1,2)]; F=np.arange(len(V)).reshape(-1,3); D=d[g.F1].reshape(-1); 
    if keepf is not None: F=F[keepf]
    nv=[V]; nf=[]; cnt=len(V)
    for f in F:
        s_=D[f]>=0; c=s_.sum()
        if c==3: nf.append(list(f)); continue
        if c==0: continue
        i=int(np.argmax(s_)) if c==1 else int(np.argmin(s_)); a,b,e=f[i],f[(i+1)%3],f[(i+2)%3]
        p=V[a]+(V[b]-V[a])*(D[a]/(D[a]-D[b])); q=V[a]+(V[e]-V[a])*(D[a]/(D[a]-D[e])); nv.append(np.stack([p,q])); P,Q=cnt,cnt+1; cnt+=2
        nf+=[[a,P,Q]] if c==1 else [[P,b,e],[P,e,Q]]
    VV=np.concatenate(nv); F=np.array(nf); U=VV[:,3:]; V=VV[:,:3]; uvc=U[F]; key=np.round(V*2e4).astype(np.int64); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); V=V[ix]; F=inv.reshape(-1)[F]; ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0]); F=F[ok]; uvc=uvc[ok]; us=np.unique(F); mp=-np.ones(len(V),int); mp[us]=np.arange(len(us)); V=V[us]; F=mp[F]
    L=Layer.__new__(Layer); L.V=V; L.F=F; L.B=bind(V,g.V1,g.F1); L.o=trimesh_obj(r.name+'_'+name,zu(V),F,m,uvc); E,_,c=edges_of(F); L.be=E[c==1]; L.border=np.unique(L.be); L.offv=(np.full(len(V),off) if np.isscalar(off) else off(V)).astype(float); L.offv[L.border]*=edgekeep; q=L.o.modifiers.new('t','SOLIDIFY'); q.thickness=.004; q.offset=-1; r.layers.append(L); return L
def band(r,name,m,y0,y1,off=.16,tilt=0,rolls=3,amp=.05):
    """sash"""
    g=r.g; V=g.V1; arm=np.zeros(len(V),bool); arm[np.unique(g.F1[g.farm>0])]=True; y=V[:,1]-tilt*V[:,2]; d=np.minimum(y-y0,y1-y); d=np.where(arm,-1,d)
    def of(P): 
        q=(P[:,1]-tilt*P[:,2]-y0)/(y1-y0); a=np.arctan2(P[:,0],P[:,2]); return off+amp*np.abs(np.sin(np.pi*rolls*(q+.10*np.sin(a*2+1)+.05*np.sin(a*5))))
    return fieldlayer(r,name,m,d,of,.2)
def frontpath(r,width,y0,y1,n=160,inset=.0):
    """points along both edges of opening + round the neck"""
    g=r.g; P=[]
    for sg in(-1,1):
        for y in np.linspace(y0,y1,n): 
            w=width(y)+inset; m=(np.abs(g.V1[:,1]-y)<.35)&(np.abs(g.V1[:,0]-sg*w)<.45)&(g.V1[:,2]>0); z=g.V1[m][:,2].mean() if m.any() else 1.6; P.append((sg*w,y,z))
    return np.array(P)
def necktop(r,n=200):
    g=r.g; E,_,c=edges_of(g.F1); b=np.unique(E[c==1]); q=g.V1[b]; q=q[q[:,1]>4.8]; return q
def furry(r,name,W,fm,col,y0,n=22000,wid=.42,L=.17,off=.22):
    g=r.g; V=g.V1; x,y,z=V[:,0],V[:,1],V[:,2]; arm=np.zeros(len(V),bool); arm[np.unique(g.F1[g.farm>0])]=True; e=np.abs(np.abs(x)-W(y)-wid*.45); d1=np.where((z>0)&~arm,wid*.5-e,-1); rim=necktop(r); from scipy.spatial import cKDTree; dn,_=cKDTree(rim).query(V); d=np.maximum(d1,.42-dn); fm2=mat(name+'_b',col,rough=1.,bump=.6,bscale=260); lay=fieldlayer(r,name+'_band',fm2,d,off,.5); rg=RNG(3); T=lay.F; a=np.linalg.norm(np.cross(lay.V[T[:,1]]-lay.V[T[:,0]],lay.V[T[:,2]]-lay.V[T[:,0]]),axis=1); i=rg.choice(len(T),n,p=a/a.sum()); u=rg.random((n,2)); f=u.sum(1)>1; u[f]=1-u[f]; bc=np.c_[1-u.sum(1),u]; p=np.einsum('nk,nkc->nc',bc,lay.V[T[i]]); return fur(r,name,p,fm,n,L,(.0011,.0003),k=4,width=0,flow=(0,-1.1,0))
def shoes(a,col='#6b2a1c',curl_=1.):
    m=mat(a.name+'_shoe',col,rough=.45,bump=.2,bscale=300,coat=.2); a.shoe=[]
    fw=WM[:, [BI[b] for b in BN if b.startswith(('foot','toe'))]].sum(1); k=np.array([fw[q].mean()>.6 for q in a.F]); bpy.context.view_layer.objects.active=a.o
    im=mat('invis','#000000',alpha=0); a.o.data.materials.append(im); mi=np.zeros(len(a.F),'i4'); mi[k]=1; a.o.data.polygons.foreach_set('material_index',mi)
    for sd in 'LR':
        h=a.sk.h['foot.'+sd]; t=a.sk.h['toe2-1.'+sd]; d=t-h; d[1]=0; d/=np.linalg.norm(d); sx=np.cross([0,1.,0],d); y0=a.floor-.06; ns,nt=30,28; V=[]
        for i in range(ns):
            u=i/(ns-1); z=-.62+2.75*u; w=np.interp(u,[0,.06,.18,.40,.62,.80,.92,1.],[.05,.30,.42,.40,.50,.40,.20,.03]); hh=np.interp(u,[0,.06,.18,.34,.5,.70,.86,1.],[.10,.85,1.0,.98,.72,.50,.30,.05]); lift=curl_*.55*np.clip((u-.74)/.26,0,1)**2; zc=z-curl_*.18*np.clip((u-.9)/.1,0,1)**2
            for j in range(nt): an=2*np.pi*j/nt; c,s_=np.cos(an),np.sin(an); yy=hh*(.5+.5*np.sign(s_)*abs(s_)**.7); xx=w*np.sign(c)*abs(c)**.75; V.append(h*[1,0,1]+[0,y0+lift,0]+d*zc+sx*xx+np.array([0,yy,0]))
        F=np.array([[i*nt+j,i*nt+(j+1)%nt,(i+1)*nt+(j+1)%nt,(i+1)*nt+j] for i in range(ns-1) for j in range(nt)]); o=meshuv(a.name+'_shoe'+sd,zu(np.array(V)),F[:,::-1],np.zeros_like(F),np.zeros((1,2)),m,1); a.shoe.append((o,'foot.'+sd)); a.objs.append(o)
SLIM=1.
def slim(a):
    v=a.V0; 
    for sd in 'LR':
        h=a.sk.h['upperleg01.'+sd]; k=a.sk.h['lowerleg01.'+sd]; d=k-h; L=np.linalg.norm(d); d=d/L; w=WM[:,[BI[b] for b in BN if b.startswith(('upperleg','lowerleg')) and b.endswith(sd)]].sum(1); t=(v-h)@d/L; f=np.interp(t,[-.1,.1,.75,1.0,1.25,1.5],[.80,.70,.72,.85,.93,1.]); f=1-(1-f)*SLIM if SLIM<=1.5 else np.interp(t,[-.1,.1,.6,1.0,1.5,1.85],[.80,.66,.58,.55,.55,1.]); q=h+d*((v-h)@d)[:,None]; m=w>.3; v[m]=(q+(v-q)*(1-(1-f)*np.clip((w-.3)/.4,0,1))[:,None])[m]
def leggings(a,col):
    slim(a)
    m=mat(a.name+'_leg',col,rough=.9,bump=.3,bscale=200); lw=WM[:,[BI[b] for b in BN if b.startswith(('lowerleg','upperleg'))]].sum(1); k=np.array([lw[q].mean()>.6 for q in a.F]); mi=np.zeros(len(a.F),'i4'); a.o.data.polygons.foreach_get('material_index',mi); a.o.data.materials.append(m); mi[k&(mi==0)]=len(a.o.data.materials)-1; a.o.data.polygons.foreach_set('material_index',mi)
def flowstache(rb): s=np.sign(rb[:,0]+1e-6); ax=np.abs(rb[:,0]); return np.stack([s*(.55+1.2*ax),-.62+ .9*np.clip(ax-.18,0,1),.10-ax*.35],1)
def flowbeard(k): return lambda rb: np.stack([rb[:,0]*k,-np.ones(len(rb)),.32-.25*np.abs(rb[:,0])],1)
WHITE='#f3efe6'
def osman():
    a,g=mk('osman',skin='skin_old_caucasian_male.jpg',tint=(1.,.90,.80),bright=.92,eyes='eyes_brownlight.png',brow=6,browcol=(3,3,3),shade=(.55,.52,.48,.7)); shoes(a,'#b8902f'); leggings(a,'#efe3c6')
    r=Robe(a,g,cloth('os_in','#e6d3a0','#d9c080',img=IMG('pat_sprig'),uvs=(.5,.5))); W=openfront(.75,.42,1.0,1.4,g.neck-.05,-7.5)
    outer(r,'coat',cloth('os_out','#a81c1e','#8d1416',img=IMG('pat_ogive'),uvs=(.5,.38),metal=.25,sheen=.5),W,.16); band(r,'sash',cloth('os_sash','#f0e2bd','#dcc38a'),1.15,2.05,.22)
    f=hairmat('os_fur','#4a2c18','#7a5030'); furry(r,'fur',W,f,'#4a2c18',-7.4)
    b=a.hb; wear(a,turban('os_turb',cloth('turb_w',WHITE,'#e7e0d0',weave=.12),c=b['c']+[0,.72,-.05],r=(1.42,1.22,1.52),n=17,amp=.20,seed=4)); wear(a,blob('os_cap',[(0.02,1.35),(.45,1.28),(.62,.9),(.66,.3),(.6,-.2)],cloth('capred','#b3221f'),b['c']+[0,1.35,-.05]))
    wear(a,feather('os_f',b['c']+[0,1.05,1.42],1.25))
    beard(a,'beard',hairmat('os_h','#e9e4da','#bdb6aa'),11000,8,'beard',lambda x,y,z:np.interp(y,[6.0,6.35,6.8,7.4],[1.9,1.5,.42,.22])*np.interp(np.abs(x),[0,.45,.9],[1,.75,.5]),flowbeard(.10),clump=.6,wave=.05); stache(a,bpy.data.materials['os_h'],2600,span=.62,droop=.34,curl_=-.10); return a
def feather(name,c,h):
    m=mat('gold_s','#e6b84c',metal=1,rough=.25); g=mat('ruby','#c0142a',rough=.08,coat=1); P=[]; o=blob(name,[(0,-.24),(.17,-.16),(.22,0),(.17,.16),(0,.24)],m,(0,0,0),24,sq=(1,.45)); q=blob(name+'r',[(0,-.12),(.1,-.06),(.12,0),(.1,.06),(0,.12)],g,(0,0,.07),20,sq=(1,.6)); q.parent=o
    s=Strands(name+'h',hairmat('featherh','#fbfaf5','#d8d4c8'),700,8,(.0009,.0003)); r=RNG(3); t=np.linspace(0,1,8); K=[]; 
    for i in range(700): u=r.random(); base=np.array([0,.15+u*h*.75,-.05-.35*u*u]); sd=1 if i%2 else -1; L=.34*(1-u*.55)*(.7+.5*r.random()); K.append(base[None]+np.stack([sd*L*t,.35*L*t**1.5+0*t,-.35*L*t*t+r.normal(0,.02)*t],1))
    s.set(np.array(K)); s.o.parent=o; o.matrix_parent_inverse; W_=blob(name+'e',[(0,0),(.001,0)],m,(0,0,0),3); W_.parent=o; e=empty(name+'P'); o.parent=e; o.location=zu(np.array(c)[None])[0]; return e
def ke():
    a,g=mk('ke',skin='skin_middleage_caucasian_male.jpg',tint=(.93,.76,.62),bright=.86,brow=8,browcol=(.25,.2,.18),shade=(.12,.09,.08,.55)); shoes(a,'#5a3a22')
    leggings(a,'#d9cdb4'); r=Robe(a,g,cloth('ke_robe','#2c3f72','#1f2f5a',weave=.5)); W=openfront(.55,.0,-1,1.4,g.neck-.05,-4.4); 
    V=g.V1; d=np.where((V[:,2]>0)&(V[:,1]>1.6),np.interp(V[:,1],[1.6,g.neck],[.02,.62])-np.abs(V[:,0]),-1); fieldlayer(r,'shirt',cloth('ke_shirt','#e8dfca','#d8ccb0'),d,.035,.8)
    lm=mat('leather','#8a5630',col2='#5f3719',nscale=22,rough=.5,bump=.35,bscale=160,coat=.15); x=np.abs(V[:,0]); y=V[:,1]; wd=np.interp(y,[-3.7,-3.3,1.3,1.5,4.5,4.8],[1.7,2.0,1.75,1.25,.95,.85]); d=np.where(V[:,2]>-.2,np.minimum(np.minimum(wd-x,y-1.2),4.7-y),-1); arm=np.zeros(len(V),bool); arm[np.unique(g.F1[g.farm>0])]=True; d[arm]=-1; fieldlayer(r,'apron',lm,d,.13,.5); band(r,'sash',cloth('ke_sash','#b0402a','#8c2c1c'),1.15,1.75,.26,rolls=2)
    b=a.hb; c=b['c']
    def droop(V_): t=np.clip((V_[:,1]-.25)/1.9,0,1.3); W_=V_.copy(); W_[:,2]-=.75*t**1.7; W_[:,0]+=1.05*t**1.7; W_[:,1]-=1.25*t**2.6; return W_
    wear(a,blob('ke_cap',[(1.02,-.30),(1.05,.1),(1.02,.5),(.92,.95),(.74,1.45),(.52,1.95),(.30,2.25),(.02,2.35)],cloth('felt','#c02a22','#9c1d18',weave=.1,rough=.95,sheen=.7),c+[0,.10,-.02],bend_=droop,sq=(b['rx']/1.0*1.02,b['rz']/1.0*1.03)))
    wear(a,blob('ke_brim',[(1.04,-.34),(1.12,-.30),(1.15,-.12),(1.12,.05),(1.04,.10)],cloth('felt2','#d9a63a','#b98422',weave=.1),c+[0,.02,-.02],sq=(b['rx']*1.02,b['rz']*1.03)))
    stache(a,hairmat('ke_h','#17110e','#2e221b'),3000,span=.84,droop=.07,curl_=.32,thick=.10); return a
def salih():
    a,g=mk('salih',skin='skin_middleage_caucasian_male.jpg',tint=(1.,.84,.72),bright=.98,brow=6,browcol=(.45,.4,.36),shade=(.22,.19,.17,.75)); shoes(a,'#c9a12e'); leggings(a,'#e9dcc0')
    r=Robe(a,g,cloth('sa_in','#e9d8a8','#d8bf80',img=IMG('pat_stripe'),uvs=(.55,.55))); W=openfront(.62,.45,1.0,1.2,g.neck-.05,-7.4)
    outer(r,'coat',cloth('sa_out','#1f7350','#155a3e',img=IMG('pat_trellis'),uvs=(.42,.42),metal=.3,sheen=.5),W,.16); band(r,'sash',cloth('sa_sash','#d8a640','#b9812a',img=IMG('pat_sprig'),uvs=(1.3,1.3)),.85,1.85,.24)
    furry(r,'fur',W,hairmat('sa_fur','#e9e2d2','#b9ab92'),'#d9cfba',-7.4)
    b=a.hb; wear(a,turban('sa_turb',cloth('turb_w',WHITE,'#e7e0d0',weave=.12),c=b['c']+[0,.38,-.05],r=(1.36,.86,1.44),n=13,amp=.20,seed=9)); wear(a,blob('sa_cap',[(.02,1.15),(.5,1.10),(.78,.85),(.86,.4),(.86,-.1)],cloth('capred','#b3221f'),b['c']+[0,.55,-.05]))
    beard(a,'beard',hairmat('sa_h','#3b332d','#a39a90'),9000,6,'beard',lambda x,y,z:np.interp(y,[6.0,6.4,6.9,7.4],[.62,.48,.26,.18]),flowbeard(.35),clump=.45); stache(a,bpy.data.materials['sa_h'],2400,span=.58,droop=.18,curl_=.03); return a
def mahmud():
    a,g=mk('mahmud',skin='skin_young_caucasian_male.jpg',tint=(1.,.87,.76),bright=.98,brow=8,browcol=(.25,.2,.18),shade=(.10,.08,.07,.75)); shoes(a,'#c9a12e'); leggings(a,'#f1e8d2')
    r=Robe(a,g,cloth('ma_in','#f0e6cc','#e0d0a4',img=IMG('pat_sprig'),uvs=(.5,.5))); W=openfront(.62,.40,1.0,1.4,g.neck-.05,-7.4)
    outer(r,'coat',cloth('ma_out','#1f4aa0','#173a82',img=IMG('pat_ogive_b'),uvs=(.5,.38),metal=.35,sheen=.5),W,.16); band(r,'sash',cloth('ma_sash','#c22f2a','#9c1f1c'),1.15,1.95,.22)
    furry(r,'fur',W,hairmat('ma_fur','#2b211b','#574539'),'#2b211b',-7.4)
    b=a.hb; wear(a,turban('ma_turb',cloth('turb_w',WHITE,'#e7e0d0',weave=.12),c=b['c']+[0,.36,-.05],r=(1.28,.84,1.38),n=13,amp=.18,seed=12)); wear(a,blob('ma_cap',[(.02,1.25),(.5,1.2),(.72,.9),(.8,.4),(.8,-.1)],cloth('capred','#b3221f'),b['c']+[0,.55,-.05])); wear(a,feather('ma_f',b['c']+[0,.62,1.32],1.45))
    beard(a,'beard',hairmat('ma_h','#15100e','#2b201a'),9000,6,'beard',lambda x,y,z:np.interp(y,[6.0,6.4,6.9,7.4],[.50,.38,.18,.12]),flowbeard(.25),clump=.45); stache(a,bpy.data.materials['ma_h'],2200,span=.55,droop=.12,curl_=.10); return a
def cu():
    a,g=mk('cu',skin='skin_old_caucasian_male.jpg',tint=(.90,.74,.62),bright=.88,brow=8,browcol=(.7,.66,.6),shade=(.25,.22,.20,.75)); shoes(a,'#3b2a20'); leggings(a,'#c9bda4')
    r=Robe(a,g,cloth('cu_robe','#6d6f74','#55575d',weave=.5)); W=openfront(.45,.0,-1,1.4,g.neck-.05,-6.6); V=g.V1; d=np.where((V[:,2]>0)&(V[:,1]>1.6),np.interp(V[:,1],[1.6,g.neck],[.02,.55])-np.abs(V[:,0]),-1); fieldlayer(r,'shirt',cloth('ke_shirt','#e8dfca','#d8ccb0'),d,.035,.8); band(r,'sash',cloth('cu_sash','#7c2a22','#5c1c16'),1.10,1.95,.24)
    b=a.hb; wear(a,turban('cu_turb',cloth('turb_cu','#cfc3a8','#b3a585',weave=.2),c=b['c']+[0,.34,-.05],r=(1.30,.70,1.38),n=11,amp=.20,seed=21)); wear(a,blob('cu_cap',[(.02,1.02),(.5,.98),(.78,.78),(.86,.4),(.86,-.1)],cloth('felt3','#6a2f2a','#4a201d',weave=.1,rough=.95,sheen=.6),b['c']+[0,.45,-.05]))
    beard(a,'beard',hairmat('cu_h','#4c443e','#b0a89e'),10000,7,'beard',lambda x,y,z:np.interp(y,[6.0,6.4,6.9,7.4],[1.05,.85,.32,.2]),flowbeard(.2),clump=.55,wave=.05); stache(a,bpy.data.materials['cu_h'],2600,span=.66,droop=.30,curl_=-.04); return a
WHO=dict(osman=osman,ke=ke,salih=salih,mahmud=mahmud,cu=cu)
