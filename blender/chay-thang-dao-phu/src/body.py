# MakeHuman body + CC0 skins/eyes/brows/teeth (ara3d-data) + CMU mocap, all in MH space (Y up, +Z front, dm)
import sys,json,base64; sys.path[:0]=['../../nao-qua-mui/src','.']
from human import *
import human as H,mhp,numpy as np
DP='../'
_,BP=mhp.read('base.pack'); FV=BP['faceVerts'].reshape(-1,4); FU=BP['faceUVs'].reshape(-1,4); UV=BP['uvs'].reshape(-1,2)
# dense weights matrix on rig bones (vectorised posing)
BN=[b for b in RIG]; BI={b:i for i,b in enumerate(BN)}
WM=np.zeros((19158,len(BN)),np.float32)
for b,ws in W.items():
    if b in BI and len(ws): a=np.array(ws); WM[a[:,0].astype(int),BI[b]]=a[:,1]
t=WM.sum(1); WM[t>1e-6]/=t[t>1e-6][:,None]
import scipy.sparse as sp; WS=sp.csr_matrix(WM)
ORD=[]
def _o(b):
    if b in ORD: return
    p=RIG[b].get('parent'); 
    if p: _o(p)
    ORD.append(b)
for b in BN: _o(b)
class Skel:
    def __init__(s,v): s.v=v; s.h={b:joint(v,RIG[b]['head']) for b in BN}; s.t={b:joint(v,RIG[b]['tail']) for b in BN}
def fk(sk,P,root=None):
    """P {bone: fn(m,hp)->3x3 or 3x3 left-multiplied rotation}; root 4x4. returns (nb,4,4)"""
    M={}
    for b in ORD:
        p=RIG[b].get('parent'); m=(np.eye(4) if root is None else root) if not p else M[p]
        if b in P:
            hp=m[:3,:3]@sk.h[b]+m[:3,3]; R=P[b]; R=R(m,hp) if callable(R) else R; T=np.eye(4); T[:3,:3]=R; T[:3,3]=hp-R@hp; m=T@m
        M[b]=m
    return M
def skin(v,M,WSs=None):
    A=np.stack([M[b][:3] for b in BN]).reshape(len(BN),12); X=(WS if WSs is None else WSs)@A; X=X.reshape(-1,3,4); o=np.einsum('nij,nj->ni',X[:,:,:3],v)+X[:,:,3]; return o
def pt(M,b,p): return M[b][:3,:3]@p+M[b][:3,3]
# proxies: v = bary(refs) + offset*scale
class Proxy:
    def __init__(s,p):
        s.meta,r=mhp.read(p); s.r=r['refs'].reshape(-1,3); s.w=r['weights'].reshape(-1,3); s.o=r['offsets'].reshape(-1,3)
        s.F=r['faceVerts'].reshape(-1,4); s.FU=r['faceUVs'].reshape(-1,4); s.UV=r['uvs'].reshape(-1,2); s.n=s.meta['vertexCount']
    def fit(s,v):
        S=[abs(v[a][i]-v[b][i])/d for i,(a,b,d) in enumerate(s.meta['scale'])]; return np.einsum('nij,ni->nj',v[s.r],s.w)+s.o*np.array(S)
# mocap
MC=json.load(open(DP+'data/mocap.json'))
def q2m(q):
    x,y,z,w=np.moveaxis(np.asarray(q,float),-1,0); n=np.sqrt(x*x+y*y+z*z+w*w); x,y,z,w=x/n,y/n,z/n,w/n
    return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
class Clip:
    def __init__(s,n):
        d=MC[n]; s.d=d; s.dur=d['duration']; s.n=d['frames']; s.b=d['bones']; s.q=np.frombuffer(base64.b64decode(d['rot']),'<i2').reshape(s.n,len(s.b),4)/32767.; s.h=np.frombuffer(base64.b64decode(d['hips']),'<i2').reshape(s.n,3)/10000.; s.travel=np.array(d.get('travel') or (0,0,0),float); s.loop=d['loop']
    def at(s,t):
        if s.loop: k=np.floor(t/s.dur); t=t-k*s.dur
        else: k=0; t=min(max(t,0),s.dur)
        x=t/s.dur*(s.n-1); i=min(int(x),s.n-2); u=x-i; a,b=s.q[i],s.q[i+1]; b=np.where((a*b).sum(1,keepdims=True)<0,-b,b); q=a*(1-u)+b*u; return {n:q2m(q[j]) for j,n in enumerate(s.b)},s.h[i]*(1-u)+s.h[i+1]*u,k
T2B={'Hips':'root','LeftUpLeg':'upperleg01.L','LeftLeg':'lowerleg01.L','LeftFoot':'foot.L','RightUpLeg':'upperleg01.R','RightLeg':'lowerleg01.R','RightFoot':'foot.R','Spine':'spine05','Spine1':'spine03','Spine2':'spine01','Neck':'neck01','Head':'head','LeftShoulder':'clavicle.L','LeftArm':'upperarm01.L','LeftForeArm':'lowerarm01.L','LeftHand':'wrist.L','RightShoulder':'clavicle.R','RightArm':'upperarm01.R','RightForeArm':'lowerarm01.R','RightHand':'wrist.R'}
TIP={'upperleg01':'lowerleg01','lowerleg01':'foot','upperarm01':'lowerarm01','lowerarm01':'wrist','wrist':'finger3-1'}
def clip_pose(sk,rot_,d,blend=None):
    """world rotations for our bones from a sampled clip"""
    P={}
    for n,R in rot_.items():
        b=T2B[n]; Q=R
        if n in d['bias']: Q=Q@q2m(d['bias'][n])
        base,sd=(b.split('.')+[''])[:2]
        if n in d['dir'] and base in TIP: r=sk.h[TIP[base]+'.'+sd]-sk.h[b]; Q=Q@align(r,np.array(d['dir'][n],float))
        P[b]=Q
    return P
def world_to_P(Q): return {b:(lambda m,hp,R=R:R@m[:3,:3].T) for b,R in Q.items()}
def qslerp(A,B,u): # blend two rotation matrices
    R=A.T@B; c=np.clip((np.trace(R)-1)/2,-1,1); a=np.degrees(np.arccos(c))
    if a<1e-4: return A
    ax=np.array([R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]]); return A@rot(ax if np.linalg.norm(ax)>1e-9 else (1,0,0),a*u)
