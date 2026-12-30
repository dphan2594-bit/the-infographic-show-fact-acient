# robe generator (rest pose, MH dm) + XPBD cloth.  run offline, no bpy
import sys; sys.path[:0]=['../../nao-qua-mui/src','.']
from body import *
import trimesh,numba as nb,scipy.sparse as sp,hashlib,os,pickle
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from trimesh.intersections import slice_faces_plane
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def cone(P,a,b,ra,rb):
    ab=b-a; L=ab@ab; t=np.clip(((P-a)@ab)/L,0,1); q=a+t[...,None]*ab; return np.linalg.norm(P-q,axis=-1)-(ra+(rb-ra)*t)
def robe_rest(v,sk,off=.28,waist=1.3,wr=(1.75,1.35),hem=-7.6,hr=(3.0,2.5),sleeve=.95,sr=(.75,1.15),el=.35,neck=5.75,target=.33,belly=0.,flare=.85,backlen=0.):
    neck=sk.h['neck01'][1]+neck; h=.14; lo=np.array([-7.2,hem-1.2,-3.6]); hi=np.array([7.2,neck+1.2,4.0]); n=np.ceil((hi-lo)/h).astype(int); ax=[lo[i]+h*np.arange(n[i]) for i in range(3)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); P=G.reshape(-1,3)
    T=np.array([t for q in FV for t in((q[0],q[1],q[2]),(q[0],q[2],q[3]))]); tm=trimesh.Trimesh(v[:13380],T,process=False); ins=np.zeros(len(P),bool)
    cand=(P[:,1]>-2.5); ins[cand]=tm.contains(P[cand]); ins=ins.reshape(n); d=(nd.distance_transform_edt(~ins)-nd.distance_transform_edt(ins))*h; d=nd.gaussian_filter(d,1.1)-off
    x,y,z=G[...,0],G[...,1],G[...,2]
    # drop hands: distance along forearm beyond wrist
    for s in 'LR':
        a,b=sk.h['lowerarm01.'+s],sk.h['wrist.'+s]; u=(b-a)/np.linalg.norm(b-a); k=(G-b)@u; near=(x>2.2) if s=='L' else (x<-2.2); d=np.where(near&(k>.0),np.maximum(d,k*1.),d)
        a2=a+(sk.h['upperarm02.'+s]-a)*el; e=b+u*1.6; D=cone(G,a2,e,sr[0],sr[0]+(sr[1]-sr[0])*(np.linalg.norm(e-a2)/np.linalg.norm(b-a2))); d=smin(d,D,.35)
    czw=sk.h['spine05'][2]+.15; U=np.clip((waist-y)/(waist-hem),0,1.2)**flare; rx=wr[0]+(hr[0]-wr[0])*U; rz=wr[1]+(hr[1]-wr[1])*U; cz=czw+belly*.4*np.exp(-((y-waist)/1.6)**2); sk_=(np.sqrt((x/rx)**2+((z-cz)/rz)**2)-1)*np.minimum(rx,rz); sk_=np.maximum(sk_,y-waist-.3)
    d=smin(d,sk_,.5)
    if belly: d=smin(d,(np.sqrt((x/1.75)**2+((y-1.9)/1.9)**2+((z-.75)/(1.25+belly))**2)-1)*1.3,.5)
    d=nd.gaussian_filter(d,.8)
    from skimage.measure import marching_cubes
    V,F,_,_=marching_cubes(d.astype('f4'),0.); V=V*h+lo; F=F[:,::-1].astype(int)
    m=trimesh.Trimesh(V,F,process=True); m=max(m.split(only_watertight=False),key=lambda q:len(q.faces)); V,F=np.array(m.vertices),np.array(m.faces)
    # trims
    V,F,_=slice_faces_plane(V,F,np.array([0,1.,0]),np.array([0,hem,0])); V,F,_=slice_faces_plane(V,F,np.array([0,-1.,-.42]),np.array([0,neck,.3]))
    for s in 'LR':
        a,b=sk.h['lowerarm01.'+s],sk.h['wrist.'+s]; u=(b-a)/np.linalg.norm(b-a); o=a+(b-a)*sleeve; c=V[F].mean(1); idx=np.where(((c[:,0]>2.) if s=='L' else (c[:,0]<-2.))&(np.linalg.norm(c-o,axis=1)<2.6)&(c[:,1]>.6))[0]
        V,F,_=slice_faces_plane(V,F,-u,o,face_index=idx)
    m=trimesh.Trimesh(V,F,process=True); m.merge_vertices(); m=max(m.split(only_watertight=False),key=lambda q:len(q.faces))
    import pymeshlab as ml; ms=ml.MeshSet(); ms.add_mesh(ml.Mesh(np.array(m.vertices),np.array(m.faces))); ms.meshing_isotropic_explicit_remeshing(iterations=8,targetlen=ml.PureValue(target),checksurfdist=False); q=ms.current_mesh(); m=trimesh.Trimesh(q.vertex_matrix(),q.face_matrix(),process=True); m=max(m.split(only_watertight=False),key=lambda q:len(q.faces)); 
    trimesh.repair.fix_normals(m); V,F=np.array(m.vertices),np.array(m.faces); 
    c=V.mean(0); nn=m.vertex_normals; 
    if ((V-c)*nn).sum()<0: F=F[:,::-1]
    print('robe',len(V),len(F),'bounds',V.min(0).round(2),V.max(0).round(2)); return V,F
def edges_of(F):
    E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); E,inv,c=np.unique(E,axis=0,return_inverse=True,return_counts=True); return E,inv.reshape(3,-1).T,c
def loop_sub(V,F):
    """Loop-like subdivision matrix (boundary aware)"""
    E,fe,c=edges_of(F); n=len(V); ne=len(E); r=[];cc=[];w=[]
    opp=[[] for _ in range(ne)]
    for f in range(len(F)):
        for k in range(3): opp[fe[f,k]].append(F[f,(k+2)%3])
    for e in range(ne):
        a,b=E[e]
        if len(opp[e])==2: 
            for i,q in((a,.375),(b,.375),(opp[e][0],.125),(opp[e][1],.125)): r.append(n+e);cc.append(i);w.append(q)
        else:
            for i in(a,b): r.append(n+e);cc.append(i);w.append(.5)
    nbv=[[] for _ in range(n)]; bn=[[] for _ in range(n)]
    for e in range(ne):
        a,b=E[e]; nbv[a].append(b); nbv[b].append(a)
        if len(opp[e])==1: bn[a].append(b); bn[b].append(a)
    for i in range(n):
        if len(bn[i])==2: L=[(i,.75)]+[(j,.125) for j in bn[i]]
        elif len(bn[i]): L=[(i,1.)]
        else: k=len(nbv[i]); be=3/16 if k==3 else 3/(8*k); L=[(i,1-k*be)]+[(j,be) for j in nbv[i]]
        for j,q in L: r.append(i);cc.append(j);w.append(q)
    S=sp.csr_matrix((w,(r,cc)),shape=(n+ne,n)); e=fe+n; NF=np.concatenate([np.stack([F[:,0],e[:,0],e[:,2]],1),np.stack([F[:,1],e[:,1],e[:,0]],1),np.stack([F[:,2],e[:,2],e[:,1]],1),e]); return S,NF
def vnormals(X,F):
    a=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]]); N=np.zeros_like(X)
    for k in range(3): 
        for c in range(3): N[:,c]+=np.bincount(F[:,k],a[:,c],len(X))
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
def bind(P,V,F):
    c,d,t=trimesh.Trimesh(V,F,process=False).nearest.on_surface(P); b=trimesh.triangles.points_to_barycentric(V[F[t]],c); b=np.clip(np.nan_to_num(b,nan=1/3),0,1); b/=b.sum(1,keepdims=True); n=len(P)
    return sp.csr_matrix((b.ravel(),(np.repeat(np.arange(n),3),F[t].ravel())),shape=(n,len(V)))
class Garment:
    """rest robe, skin weights, pin strengths, subdivision, uv, patches"""
    def __init__(s,v,sk,pin=None,**k):
        key=hashlib.md5((repr(sorted(k.items()))+str(v[:100].sum())+'g7').encode()).hexdigest()[:10]; fp=DP+f'data/robe_{key}.pkl'; s.key=key
        if os.path.exists(fp): s.__dict__.update(pickle.load(open(fp,'rb'))); return
        s.V,s.F=robe_rest(v,sk,**k); waist=k.get('waist',1.3)
        src=np.where(np.arange(19158)<13380)[0]; cov=[b for b in BN if not b.startswith(('finger','metac','toe','head','jaw','oris','levator','oculi','special','risor','tempor','tongue','orbic','eye'))]
        ok=src[(WM[src][:,[BI[b] for b in cov]].sum(1)>.98)]; T=cKDTree(v[ok]); d,i=T.query(s.V,k=12); w=1/(d+.15)**2; w/=w.sum(1,keepdims=True); A=np.einsum('nk,nkb->nb',w,WM[ok][i])
        # skirt: blend to pelvis
        y=s.V[:,1]; s.neck=sk.h['neck01'][1]+k.get('neck',.3); leg=np.clip((waist-.2-y)/2.5,0,1); arm=np.abs(s.V[:,0])>2.35
        R=np.zeros(len(BN)); R[BI['root']]=.5; R[BI['pelvis.L']]=.25; R[BI['pelvis.R']]=.25; 
        kk=np.where(arm&(y>waist-.8),0,leg)[:,None]; A=A*(1-kk*.35)+R*kk*.35
        E,_,_=edges_of(s.F); n=len(s.V); Ad=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr(); Ad=sp.diags(1/np.asarray(Ad.sum(1)).ravel())@Ad
        for _ in range(6): A=.5*A+.5*(Ad@A)
        s.W=sp.csr_matrix(A/A.sum(1,keepdims=True))
        # pin strengths: chest strong, sleeves fade to cuff, skirt free
        # arm fraction: distance along limb
        f=np.zeros(n)
        for sd,sg in(('L',1),('R',-1)):
            a,e,b=sk.h['upperarm01.'+sd],sk.h['lowerarm01.'+sd],sk.h['wrist.'+sd]; m=(s.V[:,0]*sg>1.9)&(s.V[:,1]>waist-1.3); p=s.V[m]; l1=np.linalg.norm(e-a); l2=np.linalg.norm(b-e); t1=((p-a)@(e-a))/l1; t2=((p-e)@(b-e))/l2; f[m]=np.clip(np.where(t2>0,l1+t2,np.clip(t1,0,l1))/(l1+l2),0,1.3)
        s.armf=f; chest=np.clip((y-waist+.15)/.35,0,1); s.pin=np.where(f>0,np.interp(f,[0,.25,.5,.8,1.],[.6,.22,.07,.012,.0]),chest*.75)
        s.S1,s.F1=loop_sub(s.V,s.F); V1=s.S1@s.V; s.V1=V1
        s.uvw(V1,s.F1,sk,waist); s.waist=waist; pickle.dump(s.__dict__,open(fp,'wb'))
    def uvw(s,V,F,sk,waist):
        arm=np.zeros(len(V),int); u=np.arctan2(V[:,0],V[:,2]-.2)*2.0; w=V[:,1].copy(); 
        c=V[F].mean(1); armf=np.zeros(len(F),int)
        s.uv=np.stack([u,w],1)[F]; du=s.uv[:,:,0]; m=(du.max(1)-du.min(1))>6; du[m]=np.where(du[m]<0,du[m]+4*np.pi,du[m])
        for sd,sg in(('L',1),('R',-1)):
            a,e,b=sk.h['upperarm01.'+sd],sk.h['lowerarm01.'+sd],sk.h['wrist.'+sd]; m=(c[:,0]*sg>2.15)&(c[:,1]>waist-1.3); d=(b-a)/np.linalg.norm(b-a); q=V[F[m]]-a; h=q@d; r=q-h[...,None]*d; e1=np.array([0,0,1.]); e1-=e1@d*d; e1/=np.linalg.norm(e1); e2=np.cross(d,e1); uu=np.arctan2(r@e2,r@e1)*1.1; k=(uu.max(1)-uu.min(1))>3.3; uu[k]=np.where(uu[k]<0,uu[k]+2.2*np.pi,uu[k]); s.uv[m]=np.stack([uu,-h],-1); armf[m]=1
        s.farm=armf
@nb.njit(cache=True,fastmath=True)
def _solve(x,v,goal0,goal1,pin,E,L,Bn,LB,cb,ca0,cb0,ca1,cb1,ra,rb,cm,boxes,ground,wind,nsub,dt,g,drag,bc):
    n=len(x); h=dt/nsub; p=x.copy(); grd=ground
    for s in range(nsub):
        u=(s+1)/nsub
        for i in range(n):
            v[i,1]-=g*h
            for c in range(3): v[i,c]+=(wind[c]-v[i,c])*drag*h
            for c in range(3): p[i,c]=x[i,c]; x[i,c]+=v[i,c]*h
            k=pin[i]
            if k>0:
                for c in range(3): q=goal0[i,c]+(goal1[i,c]-goal0[i,c])*u; x[i,c]+=(q-x[i,c])*k
        for e in range(len(E)):
            a=E[e,0]; b=E[e,1]; dx=x[a,0]-x[b,0]; dy=x[a,1]-x[b,1]; dz=x[a,2]-x[b,2]; l=(dx*dx+dy*dy+dz*dz)**.5+1e-9; wa=1-.9*pin[a]; wb=1-.9*pin[b]; st=.95 if l>L[e] else .55; f=st*(l-L[e])/l/(wa+wb)
            x[a,0]-=f*dx*wa; x[a,1]-=f*dy*wa; x[a,2]-=f*dz*wa; x[b,0]+=f*dx*wb; x[b,1]+=f*dy*wb; x[b,2]+=f*dz*wb
        for e in range(len(Bn)):
            a=Bn[e,0]; b=Bn[e,1]; dx=x[a,0]-x[b,0]; dy=x[a,1]-x[b,1]; dz=x[a,2]-x[b,2]; l=(dx*dx+dy*dy+dz*dz)**.5+1e-9; f=bc*(l-LB[e])/l*.5
            x[a,0]-=f*dx; x[a,1]-=f*dy; x[a,2]-=f*dz; x[b,0]+=f*dx; x[b,1]+=f*dy; x[b,2]+=f*dz
        for i in range(n):
            for j in range(len(ra)):
                if not cm[i,j]: continue
                ax=ca0[j,0]+(ca1[j,0]-ca0[j,0])*u; ay=ca0[j,1]+(ca1[j,1]-ca0[j,1])*u; az=ca0[j,2]+(ca1[j,2]-ca0[j,2])*u; bx=cb0[j,0]+(cb1[j,0]-cb0[j,0])*u-ax; by=cb0[j,1]+(cb1[j,1]-cb0[j,1])*u-ay; bz=cb0[j,2]+(cb1[j,2]-cb0[j,2])*u-az
                px=x[i,0]-ax; py=x[i,1]-ay; pz=x[i,2]-az; t=(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz+1e-9); t=min(1.,max(0.,t)); px-=t*bx; py-=t*by; pz-=t*bz; r=ra[j]+(rb[j]-ra[j])*t; d2=px*px+py*py+pz*pz
                if d2<r*r and d2>1e-12:
                    d=d2**.5; f=(r-d)/d; x[i,0]+=px*f; x[i,1]+=py*f; x[i,2]+=pz*f
            for j in range(len(boxes)):
                B=boxes[j]
                if B[0]<x[i,0]<B[3] and B[1]<x[i,1]<B[4] and B[2]<x[i,2]<B[5]:
                    best=1e9; ba=0; bs=0.
                    for c in range(3):
                        for sd in range(2):
                            q=(x[i,c]-B[c]) if sd==0 else (B[c+3]-x[i,c]); 
                            if c==1 and sd==1: q*=.35
                            if c==1 and sd==0: q*=9
                            if q<best: best=q; ba=c; bs=sd
                    x[i,ba]=B[ba] if bs==0 else B[ba+3]
                    for c in range(3):
                        if c!=ba: x[i,c]=p[i,c]+(x[i,c]-p[i,c])*.6
            if x[i,1]<grd: 
                x[i,1]=grd; x[i,0]=p[i,0]+(x[i,0]-p[i,0])*.4; x[i,2]=p[i,2]+(x[i,2]-p[i,2])*.4
            for c in range(3): v[i,c]=(x[i,c]-p[i,c])/h
CAPS=[('upperleg01','upperleg01','lowerleg01',1.0,.72),('lowerleg01','lowerleg01','foot',.70,.50),('foot','foot','toe2-1',.45,.40),('upperarm01','upperarm01','lowerarm01',.62,.55),('lowerarm01','lowerarm01','wrist',.52,.36),('wrist','wrist','finger3-1',.38,.42)]
class Sim:
    def __init__(s,g,sk,fat=1.,bend=.035,nsub=18,torso=(1.35,1.25)):
        s.g=g; s.sk=sk; V,F=g.V,g.F; E,fe,c=edges_of(F); s.E=E; s.L=np.linalg.norm(V[E[:,0]]-V[E[:,1]],axis=1); opp={}
        for f in range(len(F)):
            for k in range(3): opp.setdefault(fe[f,k],[]).append(F[f,(k+2)%3])
        s.B=np.array([o for o in opp.values() if len(o)==2]); s.LB=np.linalg.norm(V[s.B[:,0]]-V[s.B[:,1]],axis=1)
        rng=np.random.default_rng(0); q=rng.permutation(len(s.E)); s.E=s.E[q]; s.L=s.L[q]; q=rng.permutation(len(s.B)); s.B=s.B[q]; s.LB=s.LB[q]; s.bend=bend; s.nsub=nsub
        s.caps=[]; cm=[]; x=V[:,0]; arm=g.armf>0
        for sd,sg in(('L',1),('R',-1)):
            for b,a,e,ra,rb in CAPS: 
                e_=e+'.'+sd
                if e_ not in sk.h: e_='toe1-1.'+sd
                s.caps.append((b+'.'+sd,sk.h[a+'.'+sd],sk.h[e_],ra*fat,rb*fat)); up='arm' in b or 'wrist' in b; cm.append((arm&(x*sg>0)) if up else (~arm&(V[:,1]<g.waist)))
        s.caps.append(('spine05',sk.h['spine05']+[-.45,-.2,.1],sk.h['spine05']+[.45,-.2,.1],torso[0],torso[0])); cm.append(V[:,1]<g.waist)
        s.caps.append(('spine02',sk.h['spine03']+[0,0,.2],sk.h['spine02']+[0,.6,.2],torso[1],torso[1])); cm.append(arm&(g.armf>.45))
        s.caps.append(('spine05',sk.h['spine05']+[0,-.6,.2],sk.h['spine05']+[0,1.4,.2],torso[1],torso[1])); cm.append(arm&(g.armf>.45))
        s.cm=np.stack(cm,1); s.ra=np.array([c[3] for c in s.caps]); s.rb=np.array([c[4] for c in s.caps])
    def capsat(s,M): return np.array([pt(M,c[0],c[1]) for c in s.caps]),np.array([pt(M,c[0],c[2]) for c in s.caps])
    def run(s,poses,fps=24,warm=30,settle=14,boxes=(),ground=None,wind=lambda f:(0,0,0),drag=1.2,rest=None,out=None,grab=()):
        """poses: fn(f)->M dict (f float frame).  warm: morph from bind pose to first pose"""
        g=s.g; M0=fk(s.sk,{}) if rest is None else rest; Mf=poses(0); x=skin(g.V,M0,g.W); v=np.zeros_like(x); boxes=np.array(boxes,float).reshape(-1,6); gr=-1e9 if ground is None else ground
        def blend(u): 
            if u>=1: return Mf
            A={}
            for b in BN:
                R=qslerp(M0[b][:3,:3],Mf[b][:3,:3],u); T=np.eye(4); T[:3,:3]=R; h=s.sk.h[b]; T[:3,3]=(M0[b][:3,:3]@h+M0[b][:3,3])*(1-u)+(Mf[b][:3,:3]@h+Mf[b][:3,3])*u-R@h; A[b]=T
            return A
        seq=[blend(ease_((i+1)/warm)) for i in range(warm)]+[Mf]*settle; nf=out; res=[]; prev=M0; g0=skin(g.V,M0,g.W); c0=s.capsat(M0)
        pin=g.pin.astype(float).copy(); gi=[]
        for rp,rad,fn in grab:
            d=np.linalg.norm(g.V-np.asarray(rp,float),axis=1); k=np.where(d<rad)[0]; gi.append((k,(g.V[k]-np.asarray(rp,float))*.35,fn)); pin[k]=.45
        for i in range(len(seq)+nf):
            wm=i<len(seq); M=seq[i] if wm else poses(i-len(seq)); g1=skin(g.V,M,g.W); c1=s.capsat(M)
            for k,o,fn in gi: g1[k]=fn(M)+o
            _solve(x,v,g0,g1,pin,s.E,s.L,s.B,s.LB,0.,c0[0],c0[1],c1[0],c1[1],s.ra,s.rb,s.cm,boxes if i>warm*.0 else boxes[:0],gr,np.array(wind(0 if wm else i-len(seq)),float),s.nsub,1/fps,98.,4. if wm else drag,s.bend)
            g0,c0=g1,c1
            if not wm: res.append(x.astype('f4').copy())
        return np.stack(res)
def ease_(u): return u*u*(3-2*u)
