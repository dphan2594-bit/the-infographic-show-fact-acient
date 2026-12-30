from chars import *
import lib,trimesh
def lathe(name,prof,m,n=48,loc=(0,0,0),parent=None):
    a=np.linspace(0,2*np.pi,n,endpoint=False); p=np.array(prof,float); V=np.concatenate([np.c_[r*np.cos(a),r*np.sin(a),np.full(n,z)] for r,z in p]); F=[]
    for i in range(len(p)-1):
        for j in range(n): k=(j+1)%n; F.append([i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j])
    o=obj(name,V,F,m,parent); o.location=loc; o.data.set_sharp_from_angle(angle=math.radians(40)); return o
def boxo(name,c,s,m,bev=.012,parent=None):
    x,y,z=[q/2 for q in s]; V=[(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)]; F=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]
    o=obj(name,V,F,m,parent,smooth=False); o.location=c
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=math.radians(35)) if False else None; 
    return o
def wallmat():
    m=mat('wall','#cda673',col2='#b0874f',nscale=3,rough=.9,detail=9); nt=m.node_tree; b=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new; tc=N('ShaderNodeTexCoord'); mp=N('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(math.pi/2,0,math.pi/2); mp.inputs['Scale'].default_value=(.8,.8,.8)
    cb=N('ShaderNodeCombineXYZ'); sx=N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'],sx.inputs[0]); L(sx.outputs['Y'],cb.inputs[0]); L(sx.outputs['Z'],cb.inputs[1])
    im=N('ShaderNodeTexImage'); im.image=bpy.data.images.load(R+'data/hiero_h.png'); im.image.colorspace_settings.name='Non-Color'; sc=N('ShaderNodeVectorMath'); sc.operation='SCALE'; sc.inputs[3].default_value=.75; L(cb.outputs[0],sc.inputs[0]); L(sc.outputs[0],im.inputs[0])
    bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=1; bp.inputs['Distance'].default_value=.02; L(im.outputs[0],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal'])
    old=b.inputs['Base Color'].links[0].from_socket; mx=N('ShaderNodeMix'); mx.data_type='RGBA'; L(im.outputs[0],mx.inputs[0]); mx.inputs[6].default_value=(*srgb('#6d4526'),1); L(old,mx.inputs[7]); L(mx.outputs[2],b.inputs['Base Color']); return m
def bandmat(name,cols,scale,axis='Z'):
    m=mat(name,'#ffffff',rough=.6); nt=m.node_tree; b=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new; tc=N('ShaderNodeTexCoord'); sx=N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'],sx.inputs[0]); q=N('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=scale; L(sx.outputs[axis],q.inputs[0]); fr=N('ShaderNodeMath'); fr.operation='FRACT'; L(q.outputs[0],fr.inputs[0])
    r=N('ShaderNodeValToRGB'); r.color_ramp.interpolation='CONSTANT'; e=r.color_ramp.elements
    while len(e)<len(cols): e.new(.5)
    for i,c in enumerate(cols): e[i].position=i/len(cols); e[i].color=(*srgb(c),1)
    L(fr.outputs[0],r.inputs[0]); L(r.outputs[0],b.inputs['Base Color']); return m
def flame(loc,e=2.0,big=1):
    o=lathe('flame',[(0,0),(.008*big,.008*big),(.0095*big,.018*big),(.006*big,.034*big),(0,.052*big)],mat('flame','#ffb24a',emit=14,emitcol='#ff9a30'),12,loc); return o,point((loc[0],loc[1],loc[2]+.03*big),e,.03)
def jar(loc,h=.30,kind=0,parent=None):
    s=h/.30; b=lathe('jar',[(0,0),(.055*s,0),(.075*s,.06*s),(.088*s,.14*s),(.085*s,.185*s),(.066*s,.205*s),(.066*s,.212*s),(0,.212*s)],mat('alab','#e6d2ac',col2='#cfae7c',nscale=9,ndist=3,rough=.35,coat=.3),40,loc)
    l=lathe('lid',[(.062*s,.212*s),(.066*s,.225*s),(.056*s,.25*s),(.047*s,.262*s),(.052*s,.285*s),(.045*s,.312*s),(.025*s,.33*s),(0,.334*s)],MATS['alab'],32,loc)
    if kind: # animal ears/snout
        for sg in(-1,1): e=lathe('ear',[(.016*s,0),(.012*s,.03*s),(0,.07*s)],MATS['alab'],10,(loc[0],loc[1]+sg*.024*s,loc[2]+.312*s))
        n=lathe('sn',[(.026*s,0),(.018*s,.04*s),(.008*s,.055*s),(0,.057*s)],MATS['alab'],14,(loc[0]+.035*s,loc[1],loc[2]+.278*s)); n.rotation_euler=(0,math.radians(95),0)
    return b
def table():
    boxo('slab',(0,0,TABLE-.045),(.66,2.15,.09),M('slab'),.018)
    for x in(-.24,.24):
        for y in(-.85,.85): boxo('leg',(x,y,(TABLE-.09)/2),(.12,.14,TABLE-.09),M('slab'),.02)
def headrest(): boxo('hr',(0,.80,TABLE+.012),(.16,.13,.024),mat('wood','#6d4425',col2='#4a2b15',nscale=14,ndist=4,rough=.5),.008)
def loincloth(o_v,y0=-.16,y1=.10,m='linen'):
    """drape over supine body; o_v world verts,tris"""
    tm=trimesh.Trimesh(*o_v,process=False); nx,ny=110,70; X=np.linspace(-.27,.27,nx); Y=np.linspace(y0,y1,ny); G=np.array([(x,y,2.) for y in Y for x in X]); H=np.full(len(G),TABLE+.004)
    L,r,_=tm.ray.intersects_location(G,np.tile([0,0,-1.],(len(G),1)),multiple_hits=False); H[r]=np.maximum(H[r],L[:,2]); H=H.reshape(ny,nx)
    from scipy import ndimage as nd
    D=nd.grey_dilation(H,size=(5,9)); D=nd.gaussian_filter(D,(2.0,3.0)); D=np.maximum(D,H+.004)+.004; xx,yy=np.meshgrid(X,Y); D+=.0035*np.sin(yy*95+6*np.sin(xx*9))*(.5+.5*np.sin(xx*23+1))
    V=np.c_[xx.ravel(),yy.ravel(),D.ravel()]; F=[[j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i] for j in range(ny-1) for i in range(nx-1)]; o=obj('cloth',V,F,M(m)); s=o.modifiers.new('t','SOLIDIFY'); s.thickness=.004; return o
def chamber(light=1.):
    fl=obj('floor',[(-4,-5,0),(4,-5,0),(4,5,0),(-4,5,0)],[[0,1,2,3]],M('sand'))
    w=obj('wall',[(-2.3,-5,0),(-2.3,5,0),(-2.3,5,4.4),(-2.3,-5,4.4)],[[0,1,2,3]],wallmat())
    obj('dado',[(-2.285,-5,0),(-2.285,5,0),(-2.285,5,.75),(-2.285,-5,.75)],[[0,1,2,3]],bandmat('dado',['#7d2f1c','#7d2f1c','#7d2f1c','#d9b04e','#1f5f73','#d9b04e'],1.35))
    col=bandmat('col',['#d2b07c','#d2b07c','#d2b07c','#1f6a7d','#b5432a','#d8ab45','#d2b07c','#d2b07c'],.8)
    for y in(-1.55,.25,2.05): lathe('column',[(.0,0),(.27,0),(.27,.12),(.20,.14),(.19,1.),(.18,2.6),(.17,2.75),(.27,3.2),(.33,3.5),(.33,3.6),(0,3.6)],col,40,(-1.85,y,0)); boxo('abac',(-1.85,y,3.7),(.5,.5,.2),M('sand'),.02)
    # shelf with canopic jars
    boxo('shelf',(-1.35,.95,.78),(.34,1.05,.06),mat('wood2','#7a4d2a',col2='#54321a',nscale=12,ndist=4,rough=.5),.01)
    for x in(-1.47,-1.23):
        for y in(.5,1.4): boxo('sl',(x,y,.375),(.05,.05,.75),MATS['wood2'],.006)
    for i,y in enumerate((.58,.83,1.08,1.33)): jar((-1.33,y,.81),.30,i%2)
    lathe('bowl',[(0,0),(.05,0),(.10,.05),(.115,.09),(.108,.09),(.09,.05),(.04,.012),(0,.012)],M('clay'),40,(-1.30,-.75,.0)); 
    F=[]
    for p in((-1.62,-.65,1.62),(-1.62,1.15,1.72)):
        lathe('lamp',[(0,-.03),(.03,-.03),(.055,0),(.06,.015),(.05,.015),(0,.008)],M('clay'),24,p); lathe('lst',[(.012,-p[2]),(.012,-.03)],M('bronze'),12,p); F.append(flame((p[0],p[1],p[2]+.012),6*light,1.6))
    lib.S.world or world('#3a2a1c','#1c130c','#ffd9a8',.28*light)
    area((1.7,-1.1,2.7),(0,.6,1.05),75*light,.9,'#ffe2b8'); area((-.9,2.6,2.6),(0,.7,1.1),38*light,.6,'#ffd092'); area((2.2,1.8,1.5),(0,.7,1.1),14*light,1.2,'#bcd6ff')
    return F
def collar(e):
    """usekh collar draped on embalmer by ray casting in his local space"""
    rz=zup(e.V)[:,2]; f=np.array([t for q in FBODY if max(rz[i] for i in q)<.665 for t in ((q[0],q[1],q[2]),(q[0],q[2],q[3]))[:len(q)-2]]); v=zup(e.pv); tm=trimesh.Trimesh(v,f,process=False); n=J(e.V,'neck01'); c=(e.mt('neck01')@np.append(n,1))[:3]; h=(e.mt('head')@np.append(J(e.V,'head'),1))[:3]; c=zup(c[None])[0]; ax=zup((h)[None])[0]-c; ax/=np.linalg.norm(ax)
    B=np.linalg.svd(ax[None])[2][1:]; na,nr=120,24; V=[];ok=[]
    for r in np.linspace(.070,.168,nr):
        for a in np.linspace(0,2*np.pi,na,endpoint=False):
            d=B[0]*np.cos(a)+B[1]*np.sin(a); V.append((c+d*r+ax*.10))
    V=np.array(V); L,ri,_=tm.ray.intersects_location(V,np.tile(-ax,(len(V),1)),multiple_hits=False); D=np.full(len(V),.0); H=np.full(len(V),np.nan); H[ri]=np.einsum('ij,j->i',L-V[ri],-ax)
    H=np.where(np.isnan(H),.16,H).reshape(nr,na); from scipy import ndimage as nd; H=nd.gaussian_filter(H,(1.2,2.2),mode=('nearest','wrap')); P=V-ax*(H.ravel()[:,None]-.006)
    F=[[j*na+i,j*na+(i+1)%na,(j+1)*na+(i+1)%na,(j+1)*na+i] for j in range(nr-1) for i in range(na)]; o=obj('collar',P,F,mat('gold','#d9a03a',metal=1,rough=.3)); cols=['#d9a03a','#1c7f8f','#d9a03a','#a8321f','#d9a03a','#17467d']
    for i,cc in enumerate(cols[1:]): o.data.materials.append(mat(f'col{i}',cc,rough=.3,coat=.6,metal=1 if cc=='#d9a03a' else 0))
    for p in o.data.polygons: p.material_index=(p.index//na//3)%6 if (p.index//na)<21 else 0
    s=o.modifiers.new('t','SOLIDIFY'); s.thickness=.004; e.place(o); return o
