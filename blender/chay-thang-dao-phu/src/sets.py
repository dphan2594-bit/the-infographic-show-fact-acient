# all scenery. metres, z up
from people import *
from PIL import Image,ImageDraw,ImageFont
PF='../dl/pf/'
import glob
def font(kind,s):
    c=[f for f in glob.glob(PF+'**/*.ttf',recursive=True)+glob.glob(PF+'*.ttf') if kind.lower() in os.path.basename(f).lower()]; return ImageFont.truetype(c[0],s)
LOOKS={
 'noon':dict(top='#3f8fd6',bot='#cfe8f6',cloud='#ffffff',shade='#b9cfe2',sun='#fff1da',se=4.2,el=52,az=-38,amb='#a9c8e8',as_=.85,haze='#cfe3f0'),
 'gold':dict(top='#5a97c9',bot='#ffdc9a',cloud='#fff1d2',shade='#eab987',sun='#ffc47a',se=5.2,el=30,az=-52,amb='#a9b9d6',as_=.72,haze='#fbdca6'),
 'room':dict(top='#3f94dc',bot='#d3ebf7',cloud='#ffffff',shade='#b4cee2',sun='#fff3e0',se=4.0,el=23,az=-30,amb='#b9d0e6',as_=.95,haze='#cfe5f2'),
 'plaza':dict(top='#2f86d8',bot='#bfe2f7',cloud='#ffffff',shade='#a9c5de',sun='#ffedcf',se=4.4,el=44,az=-46,amb='#9fc3ea',as_=.85,haze='#c6e0f2'),
}
class Env: pass
E_=Env(); E_.look=LOOKS['noon']
def sky(look,cov=.52,seed=0,rot=0.):
    k=LOOKS[look]; E_.look=k; w=bpy.data.worlds.new('sky'); lib.S.world=w; w.use_nodes=True; nt=w.node_tree; N=nt.nodes.new; L=nt.links.new; bg=nt.nodes['Background']; out=nt.nodes['World Output']
    bg.inputs[0].default_value=(*srgb(k['amb']),1); bg.inputs[1].default_value=k['as_']
    tc=N('ShaderNodeTexCoord'); sx=N('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'],sx.inputs[0])
    def ma(op,a,b=None,c=None,cl=False):
        q=N('ShaderNodeMath'); q.operation=op; q.use_clamp=cl
        for i,x in enumerate((a,b,c)):
            if x is None: continue
            if isinstance(x,(int,float)): q.inputs[i].default_value=x
            else: L(x,q.inputs[i])
        return q.outputs[0]
    z=ma('MAXIMUM',sx.outputs['Z'],0.); g=N('ShaderNodeValToRGB'); e=g.color_ramp.elements; e[0].position=0; e[0].color=(*srgb(k['bot']),1); e[1].position=.55; e[1].color=(*srgb(k['top']),1); m_=e.new(.16); m_.color=tuple(.55*a+.45*b for a,b in zip((*srgb(k['bot']),1),(*srgb(k['top']),1))); L(z,g.inputs[0])
    dn=ma('ADD',z,.16); cx=ma('DIVIDE',sx.outputs['X'],dn); cy=ma('DIVIDE',sx.outputs['Y'],dn); cb=N('ShaderNodeCombineXYZ'); L(cx,cb.inputs[0]); L(cy,cb.inputs[1]); cb.inputs[2].default_value=seed+.37
    def cl(off):
        mp=N('ShaderNodeMapping'); mp.inputs['Location'].default_value=(seed*3.1+off[0],seed*1.7+off[1],0); mp.inputs['Rotation'].default_value=(0,0,rot); L(cb.outputs[0],mp.inputs[0]); n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.15; n.inputs['Detail'].default_value=8; n.inputs['Roughness'].default_value=.52; L(mp.outputs[0],n.inputs['Vector']); return n.outputs['Fac']
    a=cl((0,0)); b=cl((-.06,-.10)); mr=N('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; L(a,mr.inputs[0]); mr.inputs[1].default_value=cov; mr.inputs[2].default_value=cov+.10; sh=N('ShaderNodeMapRange'); L(ma('SUBTRACT',a,b),sh.inputs[0]); sh.inputs[1].default_value=-.05; sh.inputs[2].default_value=.05
    c1=N('ShaderNodeMix'); c1.data_type='RGBA'; L(sh.outputs[0],c1.inputs[0]); c1.inputs[6].default_value=(*srgb(k['shade']),1); c1.inputs[7].default_value=(*srgb(k['cloud']),1)
    fade=ma('MULTIPLY',mr.outputs[0],ma('MULTIPLY',ma('SUBTRACT',z,.02),7.,cl=True)); c2=N('ShaderNodeMix'); c2.data_type='RGBA'; L(fade,c2.inputs[0]); L(g.outputs[0],c2.inputs[6]); L(c1.outputs[2],c2.inputs[7])
    b2=N('ShaderNodeBackground'); L(c2.outputs[2],b2.inputs[0]); b2.inputs[1].default_value=1.0; lp=N('ShaderNodeLightPath'); mx=N('ShaderNodeMixShader'); L(ma('MAXIMUM',lp.outputs['Is Camera Ray'],lp.outputs['Is Glossy Ray']),mx.inputs[0]); L(bg.outputs[0],mx.inputs[1]); L(b2.outputs[0],mx.inputs[2]); L(mx.outputs[0],out.inputs[0])
    l=bpy.data.lights.new('sun','SUN'); l.energy=k['se']; l.angle=.02; l.color=srgb(k['sun']); o=bpy.data.objects.new('sun',l); lib.S.collection.objects.link(o); el,az=math.radians(k['el']),math.radians(k['az']); d=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el))); o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); E_.sun=o; return o
def haze(m,a,b,mx_=.85):
    mx_*=.72
    """mix toward horizon colour with view distance"""
    if m.get('hz'): return m
    nt=m.node_tree; N=nt.nodes.new; L=nt.links.new; out=[n for n in nt.nodes if n.bl_idname=='ShaderNodeOutputMaterial'][0]; src=out.inputs[0].links[0].from_socket; cd=N('ShaderNodeCameraData'); mr=N('ShaderNodeMapRange'); L(cd.outputs['View Distance'],mr.inputs[0]); mr.inputs[1].default_value=a; mr.inputs[2].default_value=b; mr.inputs[4].default_value=mx_; em=N('ShaderNodeEmission'); em.inputs[0].default_value=(*srgb(E_.look['haze']),1); q=N('ShaderNodeMixShader'); L(mr.outputs[0],q.inputs[0]); L(src,q.inputs[1]); L(em.outputs[0],q.inputs[2]); L(q.outputs[0],out.inputs[0]); m['hz']=1; return m
class MB:
    """mesh builder: triangles/quads with material slots"""
    def __init__(s): s.v=[];s.f=[];s.m=[];s.n=0
    def add(s,V,F,mi=0): V=np.asarray(V,float); s.v.append(V); s.f+=[[i+s.n for i in q] for q in F]; s.m+=[mi]*len(F); s.n+=len(V)
    def mesh(s,name,mats,smooth=True):
        me=bpy.data.meshes.new(name); me.from_pydata(np.concatenate(s.v).tolist(),[],s.f); [me.materials.append(m) for m in mats]; me.polygons.foreach_set('material_index',np.array(s.m,'i4')); me.update(); 
        if smooth: me.shade_smooth()
        return me
def put(me,loc,rz=0,s=1,name=None,parent=None,rot=None):
    o=bpy.data.objects.new(name or me.name,me); lib.S.collection.objects.link(o); o.location=loc; o.rotation_euler=rot or (0,0,rz); o.scale=(s,s,s) if np.isscalar(s) else s; o.parent=parent; return o
def leafblade(L,w,curl,n=5,cup=.25,base=.0):
    """leaf along +x rising then curling; returns verts/faces (3 across)"""
    t=np.linspace(0,1,n+1); a=curl[0]+(curl[1]-curl[0])*t; dx=np.cos(a)*L/n; dz=np.sin(a)*L/n; x=np.r_[0,np.cumsum(dx[:-1])]; z=np.r_[0,np.cumsum(dz[:-1])]; wd=w*np.sin(np.pi*np.clip(.12+.86*t,0,1))**.8+base; V=[]; 
    for i in range(n+1): nx,nz=-math.sin(a[i]),math.cos(a[i]); 
    for i in range(n+1): nx,nz=-math.sin(a[i]),math.cos(a[i]); V+=[(x[i]+nx*cup*wd[i],-wd[i],z[i]+nz*cup*wd[i]),(x[i],0,z[i]),(x[i]+nx*cup*wd[i],wd[i],z[i]+nz*cup*wd[i])]
    F=[]; 
    for i in range(n): F+=[[3*i,3*i+3,3*i+4,3*i+1],[3*i+1,3*i+4,3*i+5,3*i+2]]
    return np.array(V),F
def rz3(a): c,s=math.cos(a),math.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
def leafmat(name,a,b,rough=.5,sc=9): return mat(name,a,col2=b,nscale=sc,rough=rough,spec=.35,coat=.12)
def m_leaf(): return leafmat('leaf1','#3f7a2c','#6aa53a')
def cabbage(seed,cols=('#7fae6a','#a9cc8a')):
    r=RNG(seed); b=MB(); 
    for ring,(n,L,w,c0,c1) in enumerate(((7,.30,.14,.15,1.0),(7,.25,.13,.7,1.9),(6,.19,.11,1.1,2.6),(5,.14,.09,1.35,3.2))):
        for i in range(n): V,F=leafblade(L*(.9+.2*r.random()),w,(c0+r.normal(0,.08),c1+r.normal(0,.15)),6,cup=.35); V[:,2]+=.010*np.sin(V[:,1]*90+r.random()*6)*np.abs(V[:,1])/w; b.add(V@rz3((i+r.random()*.3+ring*.5)/n*6.283).T,F)
    b.add(*uvs(.085,.085,.08,(0,0,.10))); return b.mesh('cabbage',[leafmat('cab',*cols,sc=14)])
def uvs(rx,ry,rz,c=(0,0,0),n=20,m=12,rib=0,nr=8):
    V=[];F=[]
    for i in range(m+1):
        th=math.pi*i/m
        for j in range(n): a=2*math.pi*j/n; k=1-rib*abs(math.cos(a*nr/2))**2.5*0-rib*(abs(math.sin(a*nr/2))<.0)-rib*(1-abs(math.sin(a*nr/2)))**1.6*math.sin(th); V.append((c[0]+rx*k*math.sin(th)*math.cos(a),c[1]+ry*k*math.sin(th)*math.sin(a),c[2]+rz*math.cos(th)*(1-.0)))
    for i in range(m):
        for j in range(n): F.append([i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n])
    return np.array(V),F
def pumpkin(seed):
    b=MB(); V,F=uvs(.21,.21,.155,(0,0,.145),n=80,m=18,rib=.16,nr=10); r=np.hypot(V[:,0],V[:,1]); V[:,2]-=np.sign(V[:,2]-.145)*.05*np.exp(-(r/.06)**2); b.add(V,F,0); 
    P=[(.022-.008*t,.13+.12*t) for t in np.linspace(0,1,6)]; a=np.linspace(0,6.283,9)[:-1]; V=np.concatenate([np.c_[R*np.cos(a)+.05*(z-.25)*6*(z>.2),R*np.sin(a),np.full(8,z+.12)] for R,z in P]); b.add(V,[[i*8+j,i*8+(j+1)%8,(i+1)*8+(j+1)%8,(i+1)*8+j] for i in range(5) for j in range(8)],1)
    return b.mesh('pumpkin',[mat('pump','#e8801e',col2='#c95f10',nscale=9,rough=.38,coat=.25),mat('stem','#7d8a3f',rough=.8)])
def radish(leaf=True,seed=0,big=1.):
    r=RNG(seed); b=MB(); pr=[(.004,-.21),(.007,-.15),(.018,-.115),(.048,-.075),(.060,-.035),(.052,.0),(.028,.018),(.010,.024)]; a=np.linspace(0,6.283,21)[:-1]; V=np.concatenate([np.c_[R*np.cos(a),R*np.sin(a),np.full(20,z)] for R,z in pr]); b.add(V,[[i*20+j,i*20+(j+1)%20,(i+1)*20+(j+1)%20,(i+1)*20+j] for i in range(7) for j in range(20)],0)
    if leaf:
        for i in range(9): V,F=leafblade(.26*(.8+.4*r.random()),.048,(1.25+r.normal(0,.15),.35+r.normal(0,.35)),6,cup=.3,base=.004); V[:,2]+=.015; b.add(V@rz3(i/9*6.283+r.random()*.4).T,F,1)
    m=mat('radm','#d3214a',rough=.3,coat=.4); 
    if not m.get('g'):
        nt=m.node_tree; tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); rr=nt.nodes.new('ShaderNodeValToRGB'); mr=nt.nodes.new('ShaderNodeMapRange'); L=nt.links.new; L(tc.outputs['Object'],sx.inputs[0]); L(sx.outputs[2],mr.inputs[0]); mr.inputs[1].default_value=-.16; mr.inputs[2].default_value=-.08; L(mr.outputs[0],rr.inputs[0]); rr.color_ramp.elements[0].color=(*srgb('#f6ece8'),1); rr.color_ramp.elements[1].color=(*srgb('#d3214a'),1); L(rr.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); m['g']=1
    return b.mesh('radish',[m,leafmat('radleaf','#4c8f34','#7db84c',sc=16)])
def bush(seed,h=.34,n=26,w=.05,cols=('#4a8a33','#82b850'),name='bush'):
    r=RNG(seed); b=MB()
    for i in range(n): V,F=leafblade(h*(.6+.5*r.random()),w*(.8+.4*r.random()),(1.3-r.random()*.7,.1+r.normal(0,.4)),5,cup=.3,base=.003); b.add(V@rz3(r.random()*6.283).T+[r.normal(0,.03),r.normal(0,.03),0],F)
    return b.mesh(name,[leafmat(name+'m',*cols,sc=12)])
def grass(seed,n=60,R=.22,h=.13):
    r=RNG(seed); b=MB(); V=[];F=[]
    for i in range(n):
        a=r.random()*6.283; q=R*r.random()**.5; c=np.array([q*math.cos(a),q*math.sin(a),0]); d=r.random()*6.283; u=np.array([math.cos(d),math.sin(d),0]); s=np.array([-u[1],u[0],0])*.0045; H=h*(.5+.8*r.random()); k=len(V); V+=[c-s,c+s,c+u*H*.22-s*.8+[0,0,H*.6],c+u*H*.22+s*.8+[0,0,H*.6],c+u*H*.6+[0,0,H]]; F+=[[k,k+1,k+3,k+2],[k+2,k+3,k+4]]
    b.add(V,F); return b.mesh('grass',[leafmat('grassm','#5f9a35','#8fbf4f',rough=.7,sc=3)])
def cypress(seed,h=6.,r0=.62,n=5200):
    r=RNG(seed); u=np.where(r.random(n)<.22,r.random(n)*.16,r.random(n)**.9); z=.5+u*(h-.5); R=r0*np.sin(np.pi*np.clip(.10+.90*(1-u)**.75,0,1))**.75*(1-u*.35); a=r.random(n)*6.283; R=R*(.86+.18*np.sin(a*5+z*2.3)*np.sin(z*3.1+a))*(.80+.22*r.random(n)); c=np.stack([R*np.cos(a),R*np.sin(a),z],1); out=np.stack([np.cos(a)*.45,np.sin(a)*.45,np.full(n,1.)],1)+r.normal(0,.25,(n,3)); out/=np.linalg.norm(out,axis=1,keepdims=True); sd=np.cross(out,np.stack([np.cos(a),np.sin(a),0*a],1)+r.normal(0,.3,(n,3))); sd/=np.linalg.norm(sd,axis=1,keepdims=True); L=.20*(.7+.6*r.random(n))[:,None]; w=.042
    V=np.concatenate([c-out*L*.4,c+sd*w,c+out*L,c-sd*w]); F=np.stack([np.arange(n),np.arange(n)+n,np.arange(n)+2*n,np.arange(n)+3*n],1).tolist(); b=MB(); b.add(V,F,0); aa=np.linspace(0,6.283,9)[:-1]; b.add(np.concatenate([np.c_[q*np.cos(aa),q*np.sin(aa),np.full(8,zz)] for q,zz in((.10,0),(.07,1.))]),[[j,(j+1)%8,8+(j+1)%8,8+j] for j in range(8)],1)
    pr=[(.70*r0*math.sin(math.pi*min(1,max(0,.10+.90*(1-q)**.75)))**.75*(1-q*.35),.5+q*(h-.5)) for q in(.002,.03,.10,.3,.6,.97)]; aa=np.linspace(0,6.283,15)[:-1]; b.add(np.concatenate([np.c_[q*np.cos(aa),q*np.sin(aa),np.full(14,zz)] for q,zz in pr]),[[i*14+j,i*14+(j+1)%14,(i+1)*14+(j+1)%14,(i+1)*14+j] for i in range(5) for j in range(14)],2)
    return b.mesh('cypress',[haze(leafmat('cypm','#2c5a2c','#4a7d38',rough=.75,sc=2.2),30,170),haze(mat('bark','#6b4c34',col2='#4a3222',nscale=12,rough=.9),30,170),haze(mat('cypcore','#1b3a1e',rough=1),30,170)],smooth=False)
def tree(seed,h=2.6,R=1.15,n=5200,fruit=26):
    r=RNG(seed); b=MB(); cs=[(np.array([r.normal(0,.42),r.normal(0,.42),h+r.normal(0,.28)])*[R,R,1],R*(.50+.25*r.random())) for _ in range(7)]+[(np.array([0,0,h+.2]),R*.75)]; C=[];Nn=[]
    for c,q in cs:
        k=n//len(cs); d=r.normal(0,1,(k,3)); d/=np.linalg.norm(d,axis=1,keepdims=True); C.append(c+d*q*(.82+.22*r.random((k,1)))); Nn.append(d); b.add(*uvs(q*.80,q*.80,q*.78,c,n=14,m=8),2)
    C=np.concatenate(C); D=np.concatenate(Nn); k=len(C); o=D*.6+r.normal(0,.55,(k,3))+[0,0,.1]; o/=np.linalg.norm(o,axis=1,keepdims=True); sd=np.cross(o,D+r.normal(0,.3,(k,3))); sd/=np.linalg.norm(sd,axis=1,keepdims=True); L=.085*(.8+.5*r.random((k,1))); V=np.concatenate([C-o*L,C+sd*.034,C+o*L,C-sd*.034]); b.add(V,np.stack([np.arange(k)+k*j for j in range(4)],1).tolist(),0)
    aa=np.linspace(0,6.283,11)[:-1]; b.add(np.concatenate([np.c_[q*np.cos(aa)+.1*math.sin(zz*1.3),q*np.sin(aa),np.full(10,zz)] for q,zz in((.16,0),(.11,.4),(.09,1.2),(.07,h))]),[[i*10+j,i*10+(j+1)%10,(i+1)*10+(j+1)%10,(i+1)*10+j] for i in range(3) for j in range(10)],1)
    for i in range(fruit): c,q=cs[r.integers(len(cs))]; d=r.normal(0,1,3); d/=np.linalg.norm(d); d[2]=-abs(d[2])*.5; b.add(*uvs(.062,.062,.062,c+d*q*1.02,n=12,m=8),3)
    return b.mesh('tree',[haze(leafmat('treem','#3f7f2f','#79ad45',sc=3),30,170),haze(mat('bark','#6b4c34',col2='#4a3222',nscale=12,rough=.9),30,170),haze(mat('treecore','#224a1e',rough=1),30,170),mat('orange','#f08a1c',rough=.45,coat=.2)],smooth=False)
def textpng(name,lines,w,h,bg=None,fg='#2a1a10',fnt='BeVietnamPro',size=None,pad=.08,align='c'):
    W_,H_=w*2,h*2; im=Image.new('RGBA',(W_,H_),(0,0,0,0) if bg is None else bg); d=ImageDraw.Draw(im); n=len(lines); s=size*2 if size else int(H_*1.1)
    while True:
        f=font(fnt,s); bb=[d.textbbox((0,0),t,font=f) for t in lines]; mw=max(b[2]-b[0] for b in bb); lh=s*1.22
        if size or (mw<W_*(1-2*pad) and lh*n<H_*(1-pad)): break
        s=int(s*.95)
    y=(H_-lh*n)/2
    for t,b in zip(lines,bb): x=(W_-(b[2]-b[0]))/2-b[0] if align=='c' else W_*pad; d.text((x,y+lh*.5-s*.62),t,font=f,fill=fg); y+=lh
    im=im.resize((w,h),Image.LANCZOS); p=DP+f'data/tx_{name}.png'; a=np.array(im); 
    if bg is None: c=ImageDraw.ImageColor.getrgb(fg); a[...,:3]=c
    Image.fromarray(a).save(p); return p
def decal(name,png,w,h,m_rough=.6,emit=0):
    """flat quad in xz plane facing -y"""
    m=mat('dc_'+name,'#ffffff',rough=m_rough); nt=m.node_tree; b=nt.nodes['Principled BSDF']; im=imgnode(nt,png); nt.links.new(im.outputs[0],b.inputs['Base Color']); nt.links.new(im.outputs[1],b.inputs['Alpha']); o=meshuv(name,np.array([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)]),np.array([[0,1,2,3]]),np.array([[0,1,2,3]]),np.array([(0,0),(1,0),(1,1),(0,1.)]),m); return o
def m_wood(name='wood',a='#9a6a3e',b='#6e4524',sc=5): 
    if name in MATS: return MATS[name]
    m=mat(name,a,rough=.65,spec=.3); nt=m.node_tree; bs=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new; tc=N('ShaderNodeTexCoord'); mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(sc*.35,sc*3,sc*3); L(tc.outputs['Object'],mp.inputs[0]); n=N('ShaderNodeTexNoise'); n.inputs['Detail'].default_value=6; n.inputs['Distortion'].default_value=1.2; n.inputs['Scale'].default_value=1.6; L(mp.outputs[0],n.inputs['Vector']); r=N('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[1].position=.68; r.color_ramp.elements[0].color=(*srgb(b),1); r.color_ramp.elements[1].color=(*srgb(a),1); L(n.outputs['Fac'],r.inputs[0]); L(r.outputs[0],bs.inputs['Base Color']); bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.004; L(n.outputs['Fac'],bp.inputs['Height']); L(bp.outputs[0],bs.inputs['Normal']); return m
def bx(name,c,s,m,bev=.012,parent=None):
    x,y,z=[q/2 for q in s]; V=[(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)]; F=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]; me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); me.materials.append(m); o=bpy.data.objects.new(name,me); lib.S.collection.objects.link(o); o.location=c; o.parent=parent
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2
    return o
def sign(name,lines,loc,rz=0,w=1.5,h=.6,post=1.1,fnt='BeVietnamPro',fg='#2b180c',board='#e6cfa0',tilt=2,two=1):
    e=empty(name); e.location=loc; e.rotation_euler=(0,math.radians(tilt),rz); wd=m_wood('signw',board,'#c9a870',4); pw=m_wood('postw','#7d5432','#553519')
    n=3; 
    for i in range(n): bx(name+f'b{i}',(0,0,post+h*(i+.5)/n),(w*(1+.03*math.sin(i*2.1)),.05,h/n-.008),wd,.012,e)
    for x in((-w*.32,w*.32) if two else (0,)): bx(name+'p',(x,.05,(post+h*.9)/2),(.08,.07,post+h*.9),pw,.01,e)
    d=decal(name+'t',textpng(name,lines,int(900),int(900*h/w),fg=fg,fnt=fnt),w*.94,h*.94); d.parent=e; d.location=(0,-.0285,post+h/2); return e
# ---------- grounds
def gridmesh(name,x0,x1,y0,y1,nx,ny,fn,m):
    X,Y=np.meshgrid(np.linspace(x0,x1,nx),np.linspace(y0,y1,ny)); Z_=fn(X,Y); V=np.stack([X,Y,Z_],-1).reshape(-1,3); i,j=np.meshgrid(np.arange(nx-1),np.arange(ny-1)); q=np.stack([j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i],-1).reshape(-1,4); return meshuv(name,V,q,np.zeros_like(q),np.zeros((1,2)),m)
def sea(z=-1.0,y0=44,look=None,x0=-260,x1=260,y1=420,cam_y=0):
    m=mat('sea','#0f6f86',rough=.07,spec=.5); nt=m.node_tree; b=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new; tc=N('ShaderNodeTexCoord'); H_=None
    for sc,st in((.32,1.),(1.1,.45),(4.2,.16)):
        mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,.55,1); L(tc.outputs['Object'],mp.inputs[0]); n=N('ShaderNodeTexNoise'); n.noise_dimensions='4D'; n.name=f'wv{sc}'; n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=3; L(mp.outputs[0],n.inputs['Vector']); q=N('ShaderNodeMath'); q.operation='MULTIPLY'; L(n.outputs['Fac'],q.inputs[0]); q.inputs[1].default_value=st
        if H_ is None: H_=q.outputs[0]
        else: ad=N('ShaderNodeMath'); L(H_,ad.inputs[0]); L(q.outputs[0],ad.inputs[1]); H_=ad.outputs[0]
    bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=.8; bp.inputs['Distance'].default_value=.55; L(H_,bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal'])
    r=N('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.55; r.color_ramp.elements[1].position=1.05; r.color_ramp.elements[0].color=(*srgb('#0b5f7c' if look!='gold' else '#1d6a70'),1); r.color_ramp.elements[1].color=(*srgb('#3bb3b8' if look!='gold' else '#c9a35a'),1); L(H_,r.inputs[0]); L(r.outputs[0],b.inputs['Base Color']); haze(m,60,330,.8); E_.sea=m
    return obj('sea',[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[[0,1,2,3]],m,smooth=False)
def seatime(t):
    m=getattr(E_,'sea',None)
    if m:
        for n in m.node_tree.nodes:
            if n.name.startswith('wv'): n.inputs['W'].default_value=t*(.35 if '0.32' in n.name else .55)
def hills(y=330,look='noon',seed=1,h=26,base=-1.5):
    r=RNG(seed); ph=r.random(8)*6.28
    def fn(X,Y): 
        u=X/90; H_=h*(.42+.25*np.sin(u*1.7+ph[0])+.16*np.sin(u*3.9+ph[1])+.07*np.sin(u*8.7+ph[2])+.03*np.sin(u*19+ph[3])); v=(Y-y)/60; return base+np.clip(H_,1,99)*np.sin(np.clip(v,0,1)*np.pi/2)**.8+.6*np.sin(X*.9+Y*.3)*np.clip(v,0,1)
    m=haze(mat('hill','#5d8a49',col2='#8aa65a',nscale=.09,rough=1,detail=9),60,520,.62); gridmesh('hills',-330,330,y,y+60,260,26,fn,m)
    cy=cypress(77,9,1.2,700); tr=tree(78,3.2,2.0,700,0); wl=haze(mat('hwall','#efe3cc',rough=.9),60,520,.5); rf=haze(mat('hroof','#b5553a',rough=.9),60,520,.5)
    for i in range(110):
        x=r.uniform(-210,210); yy=y+r.uniform(3,40); z=float(fn(np.array(x),np.array(yy))); put(cy if r.random()<.5 else tr,(x,yy,z-.4),r.random()*6,(.9+.9*r.random()))
    for i in range(34):
        x=r.uniform(-200,200); yy=y+r.uniform(2,24); z=float(fn(np.array(x),np.array(yy))); w=r.uniform(4,8); hh=r.uniform(3,5.5); bx('hh',(x,yy,z+hh/2-.5),(w,5,hh),wl,0); b=MB(); a=w/2+.5; b.add([(-a,-3,0),(a,-3,0),(a,3,0),(-a,3,0),(-a*.4,0,1.8),(a*.4,0,1.8)],[[0,1,5,4],[1,2,5],[2,3,4,5],[3,0,4]]); put(b.mesh('roof',[rf],False),(x,yy,z+hh-.5))
def sailboat(loc,s=1.,rz=0):
    b=MB(); n=14; V=[];F=[]
    for i in range(n): 
        u=i/(n-1); w=1.0*math.sin(math.pi*min(1,.12+.80*u))**.7*(1-.15*u); sh=.55*(2*u-1)**2
        for k in range(7): a=math.pi*k/6; V.append(((u-.5)*7,-w*math.cos(a),-.55*math.sin(a)**.8*(1-.3*abs(2*u-1))+sh+.25))
    F=[[i*7+k,(i+1)*7+k,(i+1)*7+k+1,i*7+k+1] for i in range(n-1) for k in range(6)]; b.add(V,F,0); a=np.linspace(0,6.283,7)[:-1]; b.add(np.concatenate([np.c_[.06*np.cos(a),.06*np.sin(a),np.full(6,z)] for z in(0,6.)]),[[j,(j+1)%6,6+(j+1)%6,6+j] for j in range(6)],0)
    S_=[(-2.4,0,1.),(2.9,0,.9),(1.4,0,6.6)]; V=[];F=[]; m=10
    for i in range(m+1):
        for j in range(m+1-i): p=np.array(S_[0])*(1-(i+j)/m)+np.array(S_[1])*(i/m)+np.array(S_[2])*(j/m); q=min(i,j,m-i-j)/m; V.append((p[0],p[1]+2.2*q,p[2]))
    ix={}; c=0
    for i in range(m+1):
        for j in range(m+1-i): ix[(i,j)]=c; c+=1
    for i in range(m):
        for j in range(m-i): F.append([ix[(i,j)],ix[(i+1,j)],ix[(i,j+1)]]); 
        for j in range(m-i-1): F.append([ix[(i+1,j)],ix[(i+1,j+1)],ix[(i,j+1)]])
    b.add(V,F,1); return put(b.mesh('sail',[haze(m_wood('bw','#7a4f2c','#53331a'),40,330,.7),haze(mat('sailm','#f7ecd2',rough=.9),40,330,.6)]),loc,rz,s)
def rowboat(name='boat',L=6.4,W=1.75):
    """open wooden boat, seats, z=0 waterline; bow toward +y"""
    e=empty(name); n=26; k=13; V=[];
    def sec(u): return W/2*math.sin(math.pi*min(1,.10+.70*u if u>.0 else .1))**.65*(1-.96*max(0,(u-.72)/.28)**2.2), .22+.55*max(0,(u-.55)/.45)**2+.20*max(0,(.2-u)/.2)**2
    for sh in(0,1):
        for i in range(n):
            u=i/(n-1); w,s_=sec(u); w-=sh*.045
            for j in range(k): a=math.pi*j/(k-1); y=(u-.5)*L; V.append((-w*np.sign(math.cos(a))*abs(math.cos(a))**.7,y,(s_+.18)-(s_+.18+.36-sh*.05)*math.sin(a)**.55*(1-.55*max(0,(u-.8)/.2)**2)))
    F=[[i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j] for i in range(n-1) for j in range(k-1)]; o=n*k; F+=[[o+i*k+j,o+(i+1)*k+j,o+(i+1)*k+j+1,o+i*k+j+1] for i in range(n-1) for j in range(k-1)]; F+=[[i*k,(i+1)*k,o+(i+1)*k,o+i*k] for i in range(n-1)]+[[i*k+k-1,o+i*k+k-1,o+(i+1)*k+k-1,(i+1)*k+k-1] for i in range(n-1)]+[[j,o+j,o+j+1,j+1] for j in range(k-1)]
    h=obj(name+'h',V,F,m_wood('boatw','#a8713c','#6f4520'),e); h.data.materials.append(mat('boatred','#a3281f',rough=.4,coat=.3)); z=np.array(V)[:,2]; 
    for p in h.data.polygons: p.material_index=1 if (p.index<(n-1)*(k-1) and (p.index%(k-1)) in(0,k-2)) else 0
    for y in(-1.4,0.,1.3): bx(name+'s',(0,y,.12),(W*.90,.34,.05),MATS['boatw'],.01,e)
    return e
def cushion(name='cushion',col='#c4232b',s=.34,parent=None,tass=True):
    n=26; u=np.linspace(-1,1,n); X,Y=np.meshgrid(u,u); h=(np.clip(1-np.abs(X)**3.2,0,1)*np.clip(1-np.abs(Y)**3.2,0,1))**.45; k=1-.07*(1-np.abs(X)**2)*np.abs(Y)**6; k2=1-.07*(1-np.abs(Y)**2)*np.abs(X)**6; V=[];F=[]
    for sg in(1,-1): V+=np.stack([X*s*k2,Y*s*k,sg*h*s*.36],-1).reshape(-1,3).tolist()
    for q in range(2):
        for j in range(n-1):
            for i in range(n-1): a=q*n*n+j*n+i; f=[a,a+1,a+n+1,a+n]; F.append(f if q==0 else f[::-1])
    o=obj(name,V,F,cloth('cush_'+col,col,col2=None,rough=.7,sheen=.6),parent); g=mat('gold_s','#e6b84c',metal=1,rough=.25)
    if tass:
        for a in(-1,1):
            for b in(-1,1): t=lathe_('tas',[(0,.03),(.022,.02),(.018,0),(.030,-.03),(.036,-.10),(0,-.10)],g,12); t.parent=o; t.location=(a*s*.98,b*s*.98,0)
    return o
def lathe_(name,prof,m,n=48,loc=(0,0,0),parent=None,ang=40):
    a=np.linspace(0,2*np.pi,n,endpoint=False); p=np.array(prof,float); V=np.concatenate([np.c_[r*np.cos(a),r*np.sin(a),np.full(n,z)] for r,z in p]); F=[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(len(p)-1) for j in range(n)]; o=obj(name,V,F,m,parent); o.location=loc; o.data.set_sharp_from_angle(angle=math.radians(ang)); return o
def m_stone(name='stone',a='#d9ccb2',b='#b3a386',sc=2.2,bump=.6): return mat(name,a,col2=b,nscale=sc,rough=.85,bump=bump,bscale=35,detail=8)
def m_tiles(name='tiles',a='#dccfb4',b='#bfae8d',g='#8d7d62',sc=1.1,axis='xy'):
    if name in MATS: return MATS[name]
    m=mat(name,a,rough=.8); nt=m.node_tree; bs=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new; tc=N('ShaderNodeTexCoord'); br=N('ShaderNodeTexBrick'); br.inputs['Scale'].default_value=sc; br.inputs['Mortar Size'].default_value=.012; br.inputs['Brick Width'].default_value=.9; br.inputs['Row Height'].default_value=.6; br.inputs['Color1'].default_value=(*srgb(a),1); br.inputs['Color2'].default_value=(*srgb(b),1); br.inputs['Mortar'].default_value=(*srgb(g),1); mpp=N('ShaderNodeMapping'); mpp.inputs['Rotation'].default_value=(-math.pi/2,0,0) if axis=='xz' else ((0,math.pi/2,0) if axis=='zy' else (0,0,0)); L(tc.outputs['Object'],mpp.inputs[0]); L(mpp.outputs[0],br.inputs['Vector']); n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.8; n.inputs['Detail'].default_value=8; L(tc.outputs['Object'],n.inputs['Vector']); mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.5; L(br.outputs[0],mx.inputs[6]); L(n.outputs['Color'],mx.inputs[7]); hs=N('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=.9; hs.inputs['Value'].default_value=1.35; L(mx.outputs[2],hs.inputs['Color']); L(hs.outputs[0],bs.inputs['Base Color']); bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=.5; bp.inputs['Distance'].default_value=.02; bp.invert=True; L(br.outputs['Fac'],bp.inputs['Height']); L(bp.outputs[0],bs.inputs['Normal']); return m
def button(name='btn',R=1.5,shaft=True,parent=None):
    """returns (root, cap). cap travels -0.12"""
    e=empty(name); e.parent=parent; st=m_stone('btnstone','#e8dcc4','#c4b392'); gd=mat('gold_s','#e6b84c',metal=1,rough=.25); red=mat('btnred','#e3161c',rough=.22,coat=.7,spec=.5)
    lathe_(name+'rim',[(R-.02,-.02),(R-.02,.30),(R+.03,.34),(R+.26,.34),(R+.34,.28),(R+.36,.0)],st,96,(0,0,0),e); lathe_(name+'gr',[(R+.02,.335),(R+.035,.362),(R+.085,.362),(R+.10,.335)],gd,96,(0,0,0),e)
    for i in range(36): a=i/36*6.283; q=put(_dome(),((R+.355)*math.cos(a),(R+.355)*math.sin(a),.15),0,1,parent=e)
    c=empty(name+'cap'); c.parent=e; lathe_(name+'red',[(R-.03,.05),(R-.03,.52),(R-.06,.60),(R-.14,.645),(R*.6,.675),(0,.685)],red,96,(0,0,0),c)
    p=textpng('thuhoi',['THU HỒI'],1400,480,fg='#ffffff',fnt='Anton'); d=decal(name+'txt',p,2.35,.80,.35); d.parent=c; d.rotation_euler=(-math.pi/2,0,0); d.location=(0,-.05,.690); 
    # flat text plate slightly above dome: drop vertices to dome height
    me=d.data; bm_sub(d,14); 
    for v in me.vertices: x,y=v.co.x,v.co.z-.05; r=math.hypot(x,y); z=np.interp(r,[0,R*.6,R-.14],[.685,.675,.645]); v.co.y=-(z+.004-.690)
    me.update(); return e,c
def bm_sub(o,n):
    import bmesh; b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.subdivide_edges(b,edges=b.edges[:],cuts=n,use_grid_fill=True); b.to_mesh(o.data); b.free()
_D={}
def _dome():
    if 'd' not in _D or _D['d'].users==0: b=MB(); b.add(*uvs(.045,.045,.045,n=12,m=8)); _D['d']=b.mesh('dome',[mat('gold_s','#e6b84c',metal=1,rough=.25)])
    return _D['d']
def seatwall(y=42,gate=True,x0=-34,x1=34,h=3.6,th=1.4):
    st=m_tiles('wallst','#e3d2ae','#c9b388','#94805e',.62,'xz'); W=1.55; H_=3.0
    def seg(a,b): 
        o=bx('wall',((a+b)/2,y,h/2),(b-a,th,h),st,.0); return o
    seg(x0,-W); seg(W,x1)
    # arch block over the gate
    n=24; V=[];F=[]; zc=H_-W*.75
    for s_ in(-1,1):
        for i in range(n+1): a=math.pi*i/n; x=W*math.cos(a); z=zc+W*.75*math.sin(a); V.append((x,y+s_*th/2,z)); V.append((x,y+s_*th/2,h+.75))
    q=2*(n+1)
    for i in range(n): F+= [[2*i,2*i+1,2*i+3,2*i+2],[q+2*i,q+2*i+2,q+2*i+3,q+2*i+1],[2*i,2*i+2,q+2*i+2,q+2*i]]
    F.append([1,q+1,q+2*n+1,2*n+1]); F.append([0,q,q+1,1]); F.append([2*n,2*n+1,q+2*n+1,q+2*n]); obj('arch',V,F,st,smooth=False)
    for sg in(-1,1): bx('pil',(sg*(W+.32),y,(h+.75)/2),(.64,th+.24,h+.75),st,.02); bx('cap',(sg*(W+.32),y,h+.85),(.84,th+.44,.20),m_stone('stone'),.03)
    bx('capg',(0,y,h+.85),(2*W,th+.3,.18),m_stone('stone'),.03)
    for x in np.arange(x0+.6,x1,1.35):
        if abs(x)>W+1.0: bx('mer',(x,y,h+.28),(.78,th*.8,.62),st,.04)
def pier(y0=43,y1=54,w=3.0,z=0.):
    m=m_wood('pierw','#b08a5e','#7d5c3a',3); r=RNG(4)
    for i,y in enumerate(np.arange(y0,y1,.30)): o=bx('pl',(r.normal(0,.015),y+.15,z-.04),(w+r.normal(0,.04),.275,.07),m,.01); o.rotation_euler=(r.normal(0,.004),r.normal(0,.004),r.normal(0,.006))
    for y in np.arange(y0+1,y1+.1,2.6):
        for s_ in(-1,1): lathe_('post',[(0,-2.2),(.13,-2.2),(.13,.62),(.10,.70),(0,.70)],m_wood('postw','#7d5432','#553519'),16,(s_*(w/2+.05),y,0)); 
# ---------- painted tiles and carpet textures (drawn here, original motifs)
def _izpng():
    p=DP+'data/tx_iznik.png'
    if os.path.exists(p): return p
    n=1024; im=Image.new('RGB',(n,n),'#f4f3ea'); d=ImageDraw.Draw(im); c=n/2; bl,tq,rd,dk='#1f4e9c','#2aa3a6','#c8372b','#14356e'
    def petal(cx,cy,a,L,w,col): 
        P=[]; 
        for t in np.linspace(0,1,24): P.append((t*L,w*math.sin(math.pi*t**.8)))
        for t in np.linspace(1,0,24): P.append((t*L,-w*math.sin(math.pi*t**.8)))
        d.polygon([(cx+x*math.cos(a)-y*math.sin(a),cy+x*math.sin(a)+y*math.cos(a)) for x,y in P],fill=col)
    def ros(cx,cy,R):
        for i in range(8): petal(cx,cy,i*math.pi/4+math.pi/8,R*1.0,R*.20,dk)
        for i in range(8): petal(cx,cy,i*math.pi/4+math.pi/8,R*.92,R*.15,tq)
        for i in range(8): petal(cx,cy,i*math.pi/4,R*.80,R*.21,'#f4f3ea'); petal(cx,cy,i*math.pi/4,R*.74,R*.17,bl)
        d.ellipse([cx-R*.24,cy-R*.24,cx+R*.24,cy+R*.24],fill='#f4f3ea'); d.ellipse([cx-R*.18,cy-R*.18,cx+R*.18,cy+R*.18],fill=rd)
    for i in range(4):
        a=i*math.pi/2+math.pi/4
        for s_ in(-1,1):
            P=[(c+r*math.cos(a+s_*.55*math.sin(r/n*7.5)),c+r*math.sin(a+s_*.55*math.sin(r/n*7.5))) for r in np.linspace(n*.24,n*.60,40)]; d.line(P,fill=bl,width=13,joint='curve')
            for k in(10,18,27): x,y=P[k]; petal(x,y,a+s_*1.5,72,19,tq); petal(x,y,a-s_*.4,62,16,bl)
        tx,ty=c+n*.46*math.cos(a-math.pi/4),c+n*.46*math.sin(a-math.pi/4); b=a-math.pi/4+math.pi
        for q,w in((-.42,.8),(.42,.8),(0,1.)): petal(tx,ty,b+q,150*w,30,rd if q else '#e4583f')
    ros(c,c,n*.25)
    for x in(0,n):
        for y in(0,n): ros(x,y,n*.21)
    d.rectangle([0,0,n-1,n-1],outline='#c9ccc4',width=7); im.save(p); return p
def iznik(name='iznik',sc=2.5,axis='xz'):
    if name in MATS: return MATS[name]
    m=mat(name,'#f4f3ea',rough=.18,coat=.5); nt=m.node_tree; N=nt.nodes.new; L=nt.links.new; b=nt.nodes['Principled BSDF']; g=N('ShaderNodeNewGeometry'); mp=N('ShaderNodeMapping'); mp.vector_type='POINT'; mp.inputs['Scale'].default_value=(sc,sc,sc); mp.inputs['Rotation'].default_value=(-math.pi/2,0,0) if axis=='xz' else (0,-math.pi/2,-math.pi/2); L(g.outputs['Position'],mp.inputs[0]); im=imgnode(nt,_izpng()); L(mp.outputs[0],im.inputs[0]); L(im.outputs[0],b.inputs['Base Color']); return m
def _rugpng():
    p=DP+'data/tx_rug.png'
    if os.path.exists(p): return p
    W_,H_=1200,1600; im=Image.new('RGB',(W_,H_),'#8f1d22'); d=ImageDraw.Draw(im)
    for q,c in((0,'#5e1217'),(26,'#d9b36a'),(40,'#1d3f6e'),(120,'#d9b36a'),(134,'#8f1d22')): d.rectangle([q,q,W_-q,H_-q],fill=c)
    def dia(x,y,a,b,c): d.polygon([(x-a,y),(x,y-b),(x+a,y),(x,y+b)],fill=c)
    for i in range(14): y=80+i*(H_-160)/13; [dia(x,y,30,42,'#d9b36a') or dia(x,y,17,25,'#a32a24') for x in(80,W_-80)]
    for i in range(1,10): x=80+i*(W_-160)/10; [dia(x,y,42,30,'#d9b36a') or dia(x,y,25,17,'#a32a24') for y in(80,H_-80)]
    for y in(430,800,1170):
        for k,(s_,c) in enumerate(((1,'#d9b36a'),(.90,'#1d3f6e'),(.66,'#d9b36a'),(.58,'#a8322a'),(.32,'#efe0b8'),(.20,'#1d3f6e'))): 
            P=[]; 
            for j in range(48): a=j/48*6.2832; r=s_*(1+.10*math.cos(8*a)); P.append((W_/2+330*r*math.cos(a),y+170*r*math.sin(a)))
            d.polygon(P,fill=c)
    r=RNG(4)
    for sx in(200,1000):
        for y in range(220,1420,110): dia(sx,y,26,38,'#2f6f73'); dia(sx,y,12,18,'#efe0b8')
    a=np.array(im).astype(float); a*=(.93+.07*np.sin(np.arange(H_)*1.1))[:,None,None]; a+=r.normal(0,5,a.shape[:2])[...,None]; Image.fromarray(np.clip(a,0,255).astype('u1')).save(p); return p
def rug(cx,cy,w,h,z=.012,rz=0):
    m=mat('rugm','#8f1d22',rough=.95,bump=.8,bscale=260); nt=m.node_tree; b=nt.nodes['Principled BSDF']; im=imgnode(nt,_rugpng()); nt.links.new(im.outputs[0],b.inputs['Base Color']); o=meshuv('rug',np.array([(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)]),np.array([[0,1,2,3]]),np.array([[0,1,2,3]]),np.array([(0,0),(1,0),(1,1),(0,1.)]),m); o.location=(cx,cy,z); o.rotation_euler=(0,0,rz); return o
