import os
import numpy as np,json,gzip,functools
D=os.environ.get('WORK','../')+'mh/anny/data/mpfb2/'
G=json.load(open(D+'mesh_metadata/basemesh_vertex_groups.json'))
def grp(n):
    r=[]; [r.extend(range(a,b+1)) for a,b in G[n]]; return np.array(r)
@functools.lru_cache(None)
def base():
    v=[];f=[];g=[];cur=''
    for l in open(D+'3dobjs/base.obj'):
        if l.startswith('v '): v.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): cur=l.split()[1]
        elif l.startswith('f '): f.append([int(x.split('/')[0])-1 for x in l.split()[1:]]); g.append(cur)
    return np.array(v),f,g
@functools.lru_cache(None)
def target(p):
    i=[];d=[]
    for l in gzip.open(D+'targets/'+p+'.target.gz','rt'):
        if l.startswith('#') or not l.strip(): continue
        a=l.split(); i.append(int(a[0])); d.append([float(x) for x in a[1:4]])
    return np.array(i,dtype=int),np.array(d,dtype=float).reshape(-1,3)
def morph(ts):
    v=base()[0].copy()
    for p,w in ts.items(): i,d=target(p); v[i]+=w*d
    return v
MALE={'macrodetails/african-male-young':.35,'macrodetails/caucasian-male-young':.45,'macrodetails/asian-male-young':.2,
 'macrodetails/universal-male-young-averagemuscle-averageweight':1.0,
 'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions':.5}
def units(n,w): return {f'expression/units/{r}/{n}':w*k for r,k in(('african',.35),('caucasian',.45),('asian',.2))}
CLOSED={**units('eye-left-closure',1),**units('eye-right-closure',1)}
W=json.load(open(D+'rigs/standard/weights.default.json'))['weights']
RIG=json.load(open(D+'rigs/standard/rig.default.json')); RIG=RIG.get('bones',RIG)
def joint(v,s):
    if s['strategy']=='CUBE': return v[grp(s['cube_name'])].mean(0)
    if s['strategy']=='VERTEX': return v[s['vertex_index']]
    if s['strategy']=='MEAN': return v[s['vertex_indices']].mean(0)
    raise Exception(s)
def rot(ax,deg):
    a=np.asarray(ax,float); a/=np.linalg.norm(a); t=np.radians(deg); K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]])
    return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def align(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); c=np.cross(a,b); s=np.linalg.norm(c)
    if s<1e-9: return np.eye(3)
    return rot(c,np.degrees(np.arctan2(s,a@b)))
def pose(v,P):
    """P: {bone: 3x3 world rotation applied at the bone head, inherits down the chain}. returns posed verts, joints fn, matrices"""
    M={}
    def mat(b):
        if b in M: return M[b]
        r=RIG[b]; par=r.get('parent')
        m=np.eye(4) if not par else mat(par)
        if b in P:
            h=joint(v,r['head']); hp=(m@np.append(h,1))[:3]; R=P[b]
            if callable(R): R=R(m,hp)
            T=np.eye(4); T[:3,:3]=R; T[:3,3]=hp-R@hp; m=T@m
        M[b]=m; return m
    acc=np.zeros((len(v),4,4)); tot=np.zeros(len(v))
    for b,ws in W.items():
        if b not in RIG: continue
        m=mat(b); a=np.array([x for x in ws]); 
        if len(a)==0: continue
        i=a[:,0].astype(int); w=a[:,1]; acc[i]+=w[:,None,None]*m; tot[i]+=w
    ok=tot>1e-6; acc[ok]/=tot[ok][:,None,None]; acc[~ok]=np.eye(4)
    out=np.einsum('nij,nj->ni',acc,np.c_[v,np.ones(len(v))])[:,:3]
    return out,mat
def J(v,b,end='head'): return joint(v,RIG[b][end])
def jp(v,mat,b,end='head'): return (mat(b)@np.append(J(v,b,end),1))[:3]
def zup(v): # MH (Y up, face +Z, decimetre) -> metres, Z up, face -Y
    return np.stack([v[:,0],-v[:,2],v[:,1]],1)*.1
def part(names):
    _,f,g=base(); return [q for q,n in zip(f,g) if n in names]

def aim(v,tailbone,d,end='head',twist=0):
    """rotate so posed bone direction (head->tailbone) points to d (MH space)"""
    def f(m,hp):
        t=(m@np.append(J(v,tailbone,end),1))[:3]; R=align(t-hp,np.asarray(d,float)); return rot(d,twist)@R if twist else R
    return f
def aimto(v,tailbone,p,end='head'):
    return lambda m,hp: align((m@np.append(J(v,tailbone,end),1))[:3]-hp,np.asarray(p,float)-hp)
def local(ax,deg): # axis given in bone-rest space, carried by parent matrix
    return lambda m,hp: rot(m[:3,:3]@np.asarray(ax,float),deg)
def ik(S,T,l1,l2,pole):
    d=T-S; L=np.linalg.norm(d); L=min(L,(l1+l2)*.999); u=d/np.linalg.norm(d); a=(l1*l1-l2*l2+L*L)/(2*L); h=np.sqrt(max(l1*l1-a*a,0)); p=np.asarray(pole,float); p=p-(p@u)*u; p/=np.linalg.norm(p); return S+u*a+p*h, S+u*L
def palm(v,s):
    w=J(v,'wrist.'+s); i=J(v,'finger2-1.'+s); k=J(v,'finger5-1.'+s); n=np.cross(i-w,k-w); n/=np.linalg.norm(n); n=n if s=='R' else -n; return w,i,k,n  # n points out of the palm side (checked visually)
def curl(v,s,amt,thumb=(20,25,30),spread=0):
    w,i,k,n=palm(v,s); P={}
    for f in(2,3,4,5):
        a=amt[f-2] if isinstance(amt,(list,tuple)) else amt
        d=J(v,f'finger{f}-2.{s}')-J(v,f'finger{f}-1.{s}'); ax=np.cross(d,n); ax/=np.linalg.norm(ax)
        for q,g in((1,.9),(2,1.05),(3,.75)): P[f'finger{f}-{q}.{s}']=local(ax,a*g)
    d=J(v,f'finger1-2.{s}')-J(v,f'finger1-1.{s}'); ax=np.cross(d,n); ax/=np.linalg.norm(ax); up=(i-w)/np.linalg.norm(i-w); op=np.cross(up,n)
    R0=local(ax,thumb[0]); sw=(thumb[3] if len(thumb)>3 else 0)*(1 if s=='R' else -1); P[f'finger1-1.{s}']=(lambda m,hp,R0=R0,sw=sw,up=up: rot(m[:3,:3]@up,sw)@R0(m,hp)) if sw else R0; P[f'finger1-2.{s}']=local(ax,thumb[1]); P[f'finger1-3.{s}']=local(ax,thumb[2]); return P
