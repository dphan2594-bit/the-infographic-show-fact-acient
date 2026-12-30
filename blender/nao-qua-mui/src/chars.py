from lib import *
import lib
from human import *
FBODY=part(['body'])
def skinmat(face,name,col='#a8683f',col2='#8f5230',sss=.12,lip='#8a4a3a'):
    m=mat(name,col,rough=.42,sss=sss,sssr=(1,.35,.18),sscale=.006,spec=.45); nt=m.node_tree; b=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new
    at=N('ShaderNodeAttribute'); at.attribute_name='rest'; v=at.outputs['Vector']
    n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=22; n.inputs['Detail'].default_value=6; L(v,n.inputs['Vector'])
    r=N('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.72; r.color_ramp.elements[0].color=(*srgb(col2),1); r.color_ramp.elements[1].color=(*srgb(col),1); L(n.outputs['Fac'],r.inputs['Fac'])
    sx=N('ShaderNodeSeparateXYZ'); L(v,sx.inputs[0])
    def ma(op,a,b_=None,c=None):
        q=N('ShaderNodeMath'); q.operation=op
        for i,x in enumerate((a,b_,c)):
            if x is None: continue
            if isinstance(x,(int,float)): q.inputs[i].default_value=x
            else: L(x,q.inputs[i])
        return q.outputs[0]
    u=ma('MULTIPLY_ADD',sx.outputs['X'],5.0,.5); w=ma('MULTIPLY_ADD',sx.outputs['Z'],1/.26,-.68/.26)
    cb=N('ShaderNodeCombineXYZ'); L(u,cb.inputs[0]); L(w,cb.inputs[1]); im=N('ShaderNodeTexImage'); im.image=bpy.data.images.load(R+f'data/{face}.png'); im.extension='CLIP'; L(cb.outputs[0],im.inputs[0])
    fr=ma('LESS_THAN',sx.outputs['Y'],-.085); a=ma('MULTIPLY',im.outputs['Alpha'],fr)
    mx=N('ShaderNodeMix'); mx.data_type='RGBA'; L(a,mx.inputs[0]); L(r.outputs[0],mx.inputs[6]); L(im.outputs['Color'],mx.inputs[7])
    # lips tint: ellipsoid mask
    dx=ma('MULTIPLY',sx.outputs['X'],1/.027); dz=ma('MULTIPLY',ma('ADD',sx.outputs['Z'],-.7485),1/.0095); dd=ma('ADD',ma('MULTIPLY',dx,dx),ma('MULTIPLY',dz,dz))
    k=N('ShaderNodeMapRange'); k.inputs[1].default_value=.6; k.inputs[2].default_value=1.15; k.inputs[3].default_value=.75; k.inputs[4].default_value=0; L(dd,k.inputs[0]); k2=ma('MULTIPLY',k.outputs[0],ma('LESS_THAN',sx.outputs['Y'],-.14))
    m2=N('ShaderNodeMix'); m2.data_type='RGBA'; L(k2,m2.inputs[0]); L(mx.outputs[2],m2.inputs[6]); m2.inputs[7].default_value=(*srgb(lip),1); L(m2.outputs[2],b.inputs['Base Color'])
    n2=N('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=1100; L(v,n2.inputs['Vector']); bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=.10; bp.inputs['Distance'].default_value=.0006; L(n2.outputs['Fac'],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal'])
    m['out']=1; return m
def person(name,V,P,m,sub=1,faces=None):
    """V morphed MH verts (dm). returns object in zup metres, plus matrix fn"""
    pv,mt=pose(V,P); o=mesh_person(name,V,pv,m,sub,faces); return o,mt,pv
def mesh_person(name,V,pv,m,sub,faces=None):
    f=faces or FBODY; used=np.unique(np.concatenate([np.array(q) for q in f])); mp=-np.ones(len(V),int); mp[used]=np.arange(len(used))
    o=obj(name,zup(pv)[used],[[int(mp[i]) for i in q] for q in f],m); a=o.data.attributes.new('rest','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',zup(V)[used].astype('f4').ravel())
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    o['n']=len(used); return o
def update_person(o,V,pv,faces=None):
    f=faces or FBODY; used=np.unique(np.concatenate([np.array(q) for q in f])); o.data.vertices.foreach_set('co',zup(pv)[used].astype('f4').ravel()); o.data.update()
DEAD_P=lambda v:{'upperarm01.L':aim(v,'lowerarm01.L',(.16,-1,-.03)),'lowerarm01.L':aim(v,'wrist.L',(-.02,-1,.10)),'upperarm01.R':aim(v,'lowerarm01.R',(-.16,-1,-.03)),'lowerarm01.R':aim(v,'wrist.R',(.02,-1,.10)),
  **curl(v,'L',14,(5,8,8)),**curl(v,'R',14,(5,8,8)),'foot.L':local((1,0,0),14),'foot.R':local((1,0,0),14)}
TABLE=.90; LIFT=.079
def supine(o): # MH zup -> lying face up, head to +Y
    o.matrix_world=Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,TABLE+LIFT),(0,0,0,1)))
def w2(p): return np.array([p[0],p[2],-p[1]+TABLE+LIFT])   # head-space (zup) point -> world supine
class Emb:
    """standing embalmer; world matrix = loc + rotz"""
    def __init__(s,loc,rz,morphs=None):
        s.V=morph({**MALE,**units('eye-left-slit',.75),**units('eye-right-slit',.75),**(morphs or {})}); s.loc=np.array(loc,float); s.rz=rz; s.Rz=rot((0,0,1),rz)
        s.Z=np.array([[1,0,0],[0,0,-1],[0,1,0]],float) # MH->zup
        # grip geometry
        s.g={}
        for h in 'LR':
            c=curl(s.V,h,72,(20,50,55,-55)); _,mt=pose(s.V,c); w=J(s.V,'wrist.'+h)
            q=[np.mean([jp(s.V,mt,f'finger{f}-1.{h}'),jp(s.V,mt,f'finger{f}-2.{h}'),jp(s.V,mt,f'finger{f}-3.{h}'),jp(s.V,mt,f'finger{f}-3.{h}','tail')],0) for f in(2,3,4,5)]
            s.g[h]=(np.mean(q,0)-w,(q[0]-q[3])/np.linalg.norm(q[0]-q[3]),c)
    def to(s,p): q=s.Rz.T@(np.asarray(p,float)-s.loc); return s.Z.T@q*10
    def tod(s,d): return s.Z.T@(s.Rz.T@np.asarray(d,float))
    def arm(s,P,h,T,Rw,pole):
        v=s.V; T=s.to(T); pole=s.tod(pole); l1=np.linalg.norm(J(v,'lowerarm01.'+h)-J(v,'upperarm01.'+h)); l2=np.linalg.norm(J(v,'wrist.'+h)-J(v,'lowerarm01.'+h))
        P['upperarm01.'+h]=lambda m,hp:align((m@np.append(J(v,'lowerarm01.'+h),1))[:3]-hp,ik(hp,T,l1,l2,pole)[0]-hp)
        P['lowerarm01.'+h]=aimto(v,'wrist.'+h,T); P['wrist.'+h]=lambda m,hp:Rw@m[:3,:3].T
    def grip(s,P,h,G,d,roll,pole): # rod point G, rod dir d (pinky->index), world
        c,g,cu=s.g[h]; dd=s.tod(d); dd/=np.linalg.norm(dd); Rw=rot(dd,roll)@align(g,dd); P.update(cu)
        T=s.Rz@(s.Z@(s.to(G)-Rw@c)/10)+s.loc; s.arm(P,h,T,Rw,pole)
    def flat(s,P,h,T,f,n,pole,cv=18): # hand laid flat: fingers dir f, palm normal n (world), wrist T
        w,i,k,pn=palm(s.V,h); a=(J(s.V,'finger3-1.'+h)-w); a/=np.linalg.norm(a); b=pn-(pn@a)*a; b/=np.linalg.norm(b); A=np.stack([a,b,np.cross(a,b)],1)
        f=s.tod(f); f/=np.linalg.norm(f); n=s.tod(n); n=n-(n@f)*f; n/=np.linalg.norm(n); B=np.stack([f,n,np.cross(f,n)],1); P.update(curl(s.V,h,cv,(12,10,10))); s.arm(P,h,T,B@A.T,pole)
    def build(s,P,m,sub=1):
        pv,mt=pose(s.V,P); s.pv=pv; s.mt=mt; o=mesh_person('emb',s.V,pv,m,sub); s.o=o; s.place(o); return o
    def place(s,o):
        o.matrix_world=Matrix.Translation(s.loc.tolist())@Matrix.Rotation(math.radians(s.rz),4,'Z')
    def skirt(s,m='linen'):
        f=part(['helper-skirt']); o=mesh_person('skirt',s.V,s.pv,M(m),1,f); s.place(o); sm=o.modifiers.new('t','SOLIDIFY'); sm.thickness=.006; sm.offset=1; return o
def bend(P,deg,neck=18):
    for b in('spine05','spine04','spine03','spine02','spine01'): P[b]=local((1,0,0),deg/5)
    for b in('neck01','neck02','head'): P[b]=local((1,0,0),neck/3)
