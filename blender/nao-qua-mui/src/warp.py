import numpy as np,trimesh
from human import *
from atlas import *
MHV=morph({**MALE,**CLOSED}); MH=zup(MHV)
FB=part(['body']); TRI=np.array([t for q in FB for t in ((q[0],q[1],q[2]),(q[0],q[2],q[3]))[:len(q)-2]])
X=[]  # (atlas xyz, mh xyz)
mid=[((-.083,1.635),(-.153,.84)),((-.080,1.612),(-.148,.817)),((-.092,1.589),(-.158,.797)),((-.106,1.567),(-.170,.782)),((-.089,1.552),(-.158,.772)),
((-.087,1.537),(-.163,.757)),((-.083,1.530),(-.152,.748)),((-.087,1.524),(-.159,.741)),((-.081,1.518),(-.152,.733)),((-.084,1.505),(-.152,.715)),((-.072,1.490),(-.135,.702)),
((-.040,1.487),(-.096,.697)),((-.028,1.462),(-.088,.67)),((.015,1.7195),(-.045,.929)),((-.045,1.700),(-.11,.908)),((.085,1.70),(.03,.90)),((.1245,1.628),(.048,.845)),((.108,1.58),(.035,.79)),((.083,1.525),(.018,.74)),((.086,1.49),(.022,.69))]
for (a,b),(c,d) in mid: X.append(((0,a,b),(0,c,d)))
for s in(-1,1): X.append(((s*.0315,-.052,1.596),(s*.029,-.128,.820)))
def tps(P,Q,lam=1e-7):
    n=len(P); K=np.linalg.norm(P[:,None]-P[None],axis=2); A=np.zeros((n+4,n+4)); A[:n,:n]=K+lam*np.eye(n); B=np.c_[np.ones(n),P]; A[:n,n:]=B; A[n:,:n]=B.T
    c=np.linalg.solve(A,np.r_[Q,np.zeros((4,3))])
    def f(v):
        out=np.empty_like(v)
        for i in range(0,len(v),20000):
            u=v[i:i+20000]; out[i:i+20000]=np.linalg.norm(u[:,None]-P[None],axis=2)@c[:n]+np.c_[np.ones(len(u)),u]@c[n:]
        return out
    return f
P=np.array([a for a,b in X],float);Q=np.array([b for a,b in X],float)
# lateral refinement
sv,sf=mesh('FJ2810'); As=trimesh.Trimesh(sv,sf,process=False); Ms=trimesh.Trimesh(MH,TRI,process=False)
def halfw(m,y,z,top=False):
    L,_,_=m.ray.intersects_location([[.5,y,z]],[[-1,0,0]],multiple_hits=True); L=L[L[:,0]>0]
    return L[:,0].max() if len(L) else None
f=tps(P,Q)
ex=[]
for y,z in((-.03,1.665),(.02,1.68),(.07,1.665),(.03,1.645),(-.045,1.63),(.09,1.62),(-.035,1.57),(-.045,1.53),(.03,1.50)):
    a=halfw(As,y,z)
    if a is None: continue
    m=f(np.array([[a,y,z]]))[0]; w=halfw(Ms,m[1],m[2])
    if w is None: continue
    print((y,z),'atlas',round(a,4),'warp',m.round(4),'mh',round(w,4))
    if abs(w-m[0])<.02:
        for s in(-1,1): ex.append(((s*a,y,z),(s*w,m[1],m[2])))
P=np.r_[P,[a for a,b in ex]]; Q=np.r_[Q,[b for a,b in ex]]
HEAD=tps(P,Q)
