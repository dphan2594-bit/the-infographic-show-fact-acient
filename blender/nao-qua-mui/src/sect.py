from chamber import *
import lib,shapely
from shapely.geometry import Polygon,LineString,box
from shapely.ops import unary_union
from shapely import affinity
import trimesh
X0=-.0045
ND=np.array([.637,.770]); NOS=np.array([-.1615,.7740]); HOLE=np.array([-.1165,.8292])
def polys(g): return [q for q in getattr(g,'geoms',[g]) if q.geom_type=='Polygon' and q.area>1e-7]
def fbm(x,y,z,s=1): return noise.noise(Vector((x*s,y*s,z*s)))
class Sect:
    def __init__(s,parent,brain=True,crib=True):
        s.root=parent; s.O,s.d=section(parent,skip=() if brain else ('brain_',)); s.cav=Polygon(s.d['cav']).buffer(.0012)
        v,f,_=s.d['parts']['cavity']; s.tm=trimesh.Trimesh(v,f,process=False)
        s.br={k:o for k,o in s.O.items() if k.startswith('brain_')}; s.rest={}
        for k,o in s.br.items(): a=np.empty(len(o.data.vertices)*3,'f4'); o.data.vertices.foreach_get('co',a); s.rest[k]=a.reshape(-1,3).copy()
        s.shards={k:o for k,o in s.O.items() if k.startswith('crib_')}
        for k,o in s.shards.items(): a=np.empty(len(o.data.vertices)*3,'f4'); o.data.vertices.foreach_get('co',a); a=a.reshape(-1,3); c=a.mean(0); o.data.vertices.foreach_set('co',(a-c).ravel()); o.data.update(); o['c']=c.tolist(); o.location=c.tolist()
        s.xs=np.r_[X0,np.linspace(-.010,-.064,10)]; s.sl=[]
        from slicer import slice_x
        for x in s.xs: g=slice_x(v.astype(float),f,x); q=polys(g); s.sl.append(max(q,key=lambda q:q.area) if q else None)
        s.liq=None
    def rod(s,m='rod',L=.40):
        s.rodo=lathe('rod',[(0,0),(.0009,.0006),(.0021,.007),(.0024,.02),(.0027,L-.02),(.0022,L),(0,L)],M(m) if isinstance(m,str) else m,16,parent=s.root); return s.rodo
    def rodset(s,depth,ang=0,x=X0+.0003):
        """tip `depth` metres past nostril along path; ang: tilt (deg) about hole"""
        d=ND; piv=HOLE; tip=NOS+d*depth; a=math.radians(ang); c,sn=math.cos(a),math.sin(a); r=lambda p:np.array([c*p[0]-sn*p[1],sn*p[0]+c*p[1]])
        tip=piv+r(tip-piv); dd=r(d); s.tip=np.array([x,*tip]); s.dir=np.array([0,*dd]); s.rodo.matrix_local=Matrix.Translation(s.tip.tolist())@Vector((-s.dir).tolist()).to_track_quat('Z','Y').to_matrix().to_4x4()
    def crack(s,u,t):
        rng=np.random.default_rng(3)
        for k,o in s.shards.items():
            i,j=map(int,k.split('_')[1:]); c=Vector(o['c']); r=rng.random(4); w={3:1,4:1,2:.45,5:.45}.get(i,0)*(1 if j==0 else .75)
            if u<=0 or w==0: o.location=c; o.rotation_euler=(0,0,0); continue
            if i in(3,4): p=np.array([.004*(j==0)-.002+.004*(r[3]-.5),*(ND*(.010+.016*r[0])*eout(u,0,.35)+np.array([(-.5 if i==3 else .5)*.012*eout(u,0,.4)+.020*u*u,.006*(r[1]-.5)]))]); o.rotation_euler=((r[2]*5+2)*eout(u,0,1.2)*(1 if i==3 else -1),r[0]*2*u,r[1]*2*u)
            else: p=np.array([0,*(ND*.0025*eout(u,0,.2))]); o.rotation_euler=((-.5 if i==2 else .5)*eout(u,0,.2),0,0)
            o.location=c+Vector(p.tolist())
    def mush(s,m,t,level=None,dip=0):
        """m 0..1 melt; channel around rod; pieces sink towards +y (supine)"""
        tip=s.tip; d=s.dir
        for k,o in s.br.items():
            v=s.rest[k].copy(); c=v.mean(0); h=(hash(k)%997)/997
            if m>0:
                w=min(1,max(0,m*1.7-.55*abs(c[1]+.07)/.1-.15*h)); 
                if w>0:
                    n=np.stack([np.sin(v[:,(1)]*170+t*5+h*9)+np.sin(v[:,2]*230-t*4),np.sin(v[:,2]*150+t*6+h*5)+np.sin(v[:,1]*260+t*3.1),np.cos(v[:,1]*160-t*5)+np.sin(v[:,2]*240+t*4+h*3)],1); v=v+n*.0024*w*np.array([.25,1,1])
                    q=c+np.array([0,.030*w*w,.010*math.sin(t*4+h*9)*w]); a=math.sin(t*3+h*20)*.35*w; R=np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]]); v=(v-c)@R.T*(1-.38*w)+q
                    v[:,0]=np.minimum(v[:,0],X0)
            # rod channel
            r=v-tip; al=r@d; pr=r-al[:,None]*d; rr=np.linalg.norm(pr[:,1:],axis=1); al2=np.where(al>0,al*1.6,0); rr=np.hypot(rr,al2); inn=(rr<.0085)&(v[:,0]>X0-.012); 
            if inn.any(): push=(.0085-rr[inn])*.62; dirn=pr[inn]/(np.linalg.norm(pr[inn],axis=1)[:,None]+1e-6); v[inn]+=dirn*push[:,None]; v[inn,0]-=.0030*(1-rr[inn]/.0085)
            o.data.vertices.foreach_set('co',v.astype('f4').ravel()); o.data.update()
            if level is not None: o.hide_render=bool(v[:,1].min()>level+.004)
    def liquid(s,level,down,t,m='liquid',amp=.0012,vort=None,lump=0):
        """level: coordinate along `up` of the surface. up=-down in (y,z)"""
        up=-np.array(down,float); up/=np.linalg.norm(up); hz=np.array([up[1],-up[0]])
        V=[];F=[];
        def surf(u,x): 
            w=amp*(np.sin(u*190+t*9)+.7*np.sin(u*310-t*13+x*200)+.5*np.sin(x*260+t*8)); 
            if vort is not None: w=w-.010*vort[1]*np.exp(-((u-vort[0])**2+(x-X0)**2)/.00016)
            return level+w
        us=np.linspace(-1.2,1.2,1200) if False else None
        def below(x):
            P=s.sl[0] if x is None else x; b=np.array(P.exterior.coords)@hz; u=np.linspace(b.min()-.01,b.max()+.01,130); return u
        g=s.cav; pu=np.array(g.exterior.coords)@hz; u=np.linspace(pu.min()-.01,pu.max()+.01,160); top=surf(u,X0); pts=[tuple(hz*a+up*b) for a,b in zip(u,top)]+[tuple(hz*u[-1]+up*(-9)),tuple(hz*u[0]+up*(-9))]
        reg=g.intersection(Polygon(pts).buffer(0)); o=0
        for q in polys(reg):
            q=q.simplify(.00005); v,f=trimesh.creation.triangulate_polygon(q,engine='earcut'); a,b,c=[v[f[:,i]] for i in range(3)]; sg=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(b[:,1]-a[:,1])*(c[:,0]-a[:,0]); f=np.where(sg[:,None]<0,f[:,::-1],f); V.append(np.c_[np.full(len(v),X0-.0004),v]); F.append(f+o); o+=len(v)
        # top surface loft
        n=70; rows=[]
        for x,P in zip(s.xs,s.sl):
            if P is None: continue
            P=P.buffer(.0012) if x<X0 else s.cav; L=LineString([tuple(hz*-9+up*level),tuple(hz*9+up*level)]).intersection(P)
            if L.is_empty: continue
            c=np.concatenate([np.array(z.coords) for z in getattr(L,'geoms',[L])])@hz; uu=np.linspace(c.min(),c.max(),n); ss=surf(uu,x); rows.append(np.c_[np.full(n,x if x<X0 else X0-.0004),hz[0]*uu+up[0]*ss,hz[1]*uu+up[1]*ss])
        if len(rows)>1:
            V+=rows; k=np.arange(n-1)
            for i in range(len(rows)-1): a=o+i*n; F.append(np.r_[np.c_[a+k,a+k+1,a+n+k+1],np.c_[a+k,a+n+k+1,a+n+k]])
        if s.liq: me=s.liq.data; bpy.data.objects.remove(s.liq); bpy.data.meshes.remove(me); s.liq=None
        if not V or not F: return None
        s.liq=obj('liq',np.concatenate(V),np.concatenate(F),m,s.root); s.liq.data.set_sharp_from_angle(angle=math.radians(50)); return s.liq
def tube(name,pts,rad,m,parent=None,n=14,old=None,cap=True):
    pts=np.asarray(pts,float); k=len(pts); T=np.gradient(pts,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; up=np.array([1.,0,0]); V=[]
    for i in range(k):
        a=np.cross(T[i],up); a/=np.linalg.norm(a)+1e-9; b=np.cross(T[i],a); th=np.linspace(0,2*np.pi,n,endpoint=False); V.append(pts[i]+rad[i]*(np.cos(th)[:,None]*a+np.sin(th)[:,None]*b))
    F=[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(k-1) for j in range(n)]+[list(range(n))[::-1],[(k-1)*n+j for j in range(n)]]
    if old: me=old.data; bpy.data.objects.remove(old); bpy.data.meshes.remove(me)
    return obj(name,np.concatenate(V),F,m,parent)
def supine_root(z=1.0): r=empty('root'); r.matrix_world=Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,z),(0,0,0,1))); return r
def sectlights(t=(0,.82,1.08),k=1.): 
    area((1.0,.35,1.95),t,24*k,.55,'#fff6ea'); area((.9,1.6,1.15),t,8*k,.8,'#dcebff'); area((-.5,.9,1.9),t,9*k,.4,'#ffffff')
