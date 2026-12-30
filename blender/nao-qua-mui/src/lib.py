import bpy,sys,time,math,pickle,os,numpy as np
from mathutils import Vector,Matrix,Euler,noise
R=os.environ.get('WORK','../')
S=None
def reset():
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; MATS.clear(); return S
MATS={}
def ease(t,a=0.,b=1.):
    u=min(1,max(0,(t-a)/(b-a))) if b>a else float(t>=a); return u*u*(3-2*u)
def eout(t,a=0.,b=1.): u=min(1,max(0,(t-a)/(b-a))); return 1-(1-u)**3
def ein(t,a=0.,b=1.): u=min(1,max(0,(t-a)/(b-a))); return u**2.2
def lerp(a,b,u): 
    if isinstance(a,(tuple,list)): return tuple(x+(y-x)*u for x,y in zip(a,b))
    return a+(b-a)*u
def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)
def mat(name,col='#cccccc',col2=None,nscale=200,rough=.45,bump=0,bscale=400,sss=0,sssr=(1,.35,.2),sscale=.004,metal=0,emit=0,emitcol=None,trans=0,ior=1.45,alpha=1,coat=0,spec=.5,detail=4,ndist=0,contrast=(.35,.65),coords='Object'):
    if name in MATS: return MATS[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new
    b.inputs['Base Color'].default_value=(*srgb(col),1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=sssr; b.inputs['Subsurface Scale'].default_value=sscale
    b.inputs['Transmission Weight'].default_value=trans; b.inputs['IOR'].default_value=ior; b.inputs['Alpha'].default_value=alpha; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.12; b.inputs['Specular IOR Level'].default_value=spec
    if emit: b.inputs['Emission Color'].default_value=(*srgb(emitcol or col),1); b.inputs['Emission Strength'].default_value=emit
    if col2 or bump:
        tc=N('ShaderNodeTexCoord')
    if col2:
        n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=nscale; n.inputs['Detail'].default_value=detail; n.inputs['Distortion'].default_value=ndist; L(tc.outputs[coords],n.inputs['Vector'])
        r=N('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=contrast[0]; r.color_ramp.elements[1].position=contrast[1]; r.color_ramp.elements[0].color=(*srgb(col),1); r.color_ramp.elements[1].color=(*srgb(col2),1)
        L(n.outputs['Fac'],r.inputs['Fac']); L(r.outputs['Color'],b.inputs['Base Color'])
    if bump:
        n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bscale; n.inputs['Detail'].default_value=3; L(tc.outputs[coords],n.inputs['Vector'])
        u=N('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.001; L(n.outputs['Fac'],u.inputs['Height']); L(u.outputs['Normal'],b.inputs['Normal'])
    MATS[name]=m; return m
def anim_noise(m,t):
    for n in m.node_tree.nodes:
        if n.bl_idname=='ShaderNodeTexNoise': n.noise_dimensions='4D'; n.inputs['W'].default_value=t
def diploe():
    if 'diploe' in MATS: return MATS['diploe']
    m=mat('diploe','#d9a183',rough=.6); nt=m.node_tree; b=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new
    tc=N('ShaderNodeTexCoord'); v=N('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=620; v.feature='DISTANCE_TO_EDGE'; L(tc.outputs['Object'],v.inputs['Vector'])
    r=N('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.08; r.color_ramp.elements[1].position=.28; r.color_ramp.elements[0].color=(*srgb('#efd9b4'),1); r.color_ramp.elements[1].color=(*srgb('#b5654e'),1)
    L(v.outputs['Distance'],r.inputs['Fac']); L(r.outputs['Color'],b.inputs['Base Color'])
    u=N('ShaderNodeBump'); u.invert=True; u.inputs['Strength'].default_value=.6; u.inputs['Distance'].default_value=.0006; L(v.outputs['Distance'],u.inputs['Height']); L(u.outputs['Normal'],b.inputs['Normal']); return m
def M(k):
    if k in MATS: return MATS[k]
    if k=='diploe': return diploe()
    D=dict(
     skin=dict(col='#a9693f',col2='#94552f',nscale=45,rough=.42,bump=.12,bscale=900,sss=.0),
     skin_cut=dict(col='#c98a62',rough=.45), fat=dict(col='#f2c76f',col2='#e2a94f',nscale=500,rough=.35,bump=.5,bscale=700),
     flesh=dict(col='#c65a50',col2='#a83d38',nscale=160,ndist=1.5,rough=.38,bump=.35,bscale=500), muscle=dict(col='#a02a28',col2='#7d1a1c',nscale=260,ndist=2,rough=.35,bump=.4,bscale=600),
     tongue=dict(col='#c2524f',col2='#a63b3d',nscale=150,ndist=3,rough=.32,bump=.4,bscale=450), mucosa=dict(col='#d9726c',col2='#b8484a',nscale=70,rough=.2,bump=.25,bscale=300,coat=.5),
     dura=dict(col='#e9d3b8',rough=.4), bone=dict(col='#efe2c4',col2='#dcc79c',nscale=90,rough=.45,bump=.15,bscale=500), bone_in=dict(col='#e6cfae',col2='#cfa98a',nscale=40,rough=.4,bump=.2,bscale=260),
     gray=dict(col='#e3a097',col2='#cf7f7a',nscale=60,rough=.28,bump=.25,bscale=350,coat=.4), white=dict(col='#f1dccb',col2='#e8c5b2',nscale=80,rough=.3,bump=.15,coat=.3), cereb=dict(col='#d98f86',col2='#b9635f',nscale=220,ndist=2,rough=.3,bump=.6,bscale=500,coat=.3),
     liquid=dict(col='#dc8d86',col2='#c4676a',nscale=20,ndist=5,rough=.10,coat=1,bump=.35,bscale=55,contrast=(.25,.78)),
     resin=dict(col='#c4660a',col2='#a34a04',nscale=12,ndist=2.5,rough=.05,coat=1,emit=.22,emitcol='#e07a10',contrast=(.2,.8)),
     rod=dict(col='#7a4f2a',col2='#4e2f17',nscale=60,rough=.5,bump=.4,bscale=300), bronze=dict(col='#b0763a',col2='#7d4f24',nscale=60,rough=.28,metal=1,bump=.1),
     sand=dict(col='#c8a574',col2='#a98450',nscale=6,rough=.85,bump=.5,bscale=60,detail=8), slab=dict(col='#b79a72',col2='#8f7450',nscale=8,rough=.6,bump=.5,bscale=70,detail=8),
     linen=dict(col='#e9dfc8',col2='#d5c6a4',nscale=30,rough=.85,bump=.5,bscale=900), clay=dict(col='#a9583a',col2='#8b4128',nscale=20,rough=.7,bump=.3,bscale=200),
    )
    return mat(k,**D[k])
def obj(name,v,f,m,parent=None,smooth=True):
    me=bpy.data.meshes.new(name); v=np.asarray(v,np.float32)
    if isinstance(f,np.ndarray):
        me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); n=len(f); me.loops.add(n*3); me.loops.foreach_set('vertex_index',f.astype(np.int32).ravel()); me.polygons.add(n); me.polygons.foreach_set('loop_start',np.arange(0,3*n,3,dtype=np.int32)); me.update(calc_edges=True); me.validate()
    else: me.from_pydata(v.tolist(),[],f); me.update()
    if smooth: me.shade_smooth()
    o=bpy.data.objects.new(name,me); S.collection.objects.link(o); me.materials.append(m if not isinstance(m,str) else M(m)); o.parent=parent; return o
def empty(name='e'): o=bpy.data.objects.new(name,None); S.collection.objects.link(o); return o
def section(parent=None,skip=()):
    d=pickle.load(open(R+'data/section.pkl','rb')); O={}
    for n,(v,f,m) in d['parts'].items():
        if n=='cavity' or any(n.startswith(s) for s in skip): continue
        o=obj(n,v,f,m,parent); O[n]=o
        if n.startswith(('brain_','deep_','concha_','crib_')) : 
            o.data.set_sharp_from_angle(angle=math.radians(50))
    return O,d
def camera(lens=60):
    c=bpy.data.cameras.new('cam'); o=bpy.data.objects.new('cam',c); S.collection.objects.link(o); S.camera=o; c.lens=lens; c.clip_start=.005; c.sensor_fit='VERTICAL'; c.sensor_height=36; return o
def look(cam,loc,tgt,roll=0,up='Z',lens=None):
    d=Vector(tgt)-Vector(loc); q=d.to_track_quat('-Z','Y'); cam.location=loc; cam.rotation_euler=(q.to_matrix()@Matrix.Rotation(math.radians(roll),3,'Z')).to_euler()
    if lens: cam.data.lens=lens
def area(loc,tgt,e,size=.5,col='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=srgb(col); o=bpy.data.objects.new('a',l); S.collection.objects.link(o)
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def point(loc,e,r=.02,col='#ffb060'):
    l=bpy.data.lights.new('p','POINT'); l.energy=e; l.shadow_soft_size=r; l.color=srgb(col); o=bpy.data.objects.new('p',l); S.collection.objects.link(o); o.location=loc; return o
def world(top='#7fc4ea',bot='#d9f0fb',amb='#cfe4f2',strength=.7,mid=.45):
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; nt=w.node_tree; N=nt.nodes.new; L=nt.links.new; bg=nt.nodes['Background']; o=nt.nodes['World Output']
    bg.inputs[0].default_value=(*srgb(amb),1); bg.inputs[1].default_value=strength
    b2=N('ShaderNodeBackground'); tc=N('ShaderNodeTexCoord'); sx=N('ShaderNodeSeparateXYZ'); r=N('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(*srgb(bot),1); r.color_ramp.elements[1].color=(*srgb(top),1); r.color_ramp.elements[0].position=.05; r.color_ramp.elements[1].position=.95
    L(tc.outputs['Window'],sx.inputs[0]); L(sx.outputs['Y'],r.inputs[0]); L(r.outputs[0],b2.inputs[0]); lp=N('ShaderNodeLightPath'); mx=N('ShaderNodeMixShader'); L(lp.outputs['Is Camera Ray'],mx.inputs[0]); L(bg.outputs[0],mx.inputs[1]); L(b2.outputs[0],mx.inputs[2]); L(mx.outputs[0],o.inputs[0])
def setup(w=720,h=1280,spp=16,threads=1,bounces=3,exposure=0,look_='AgX - Medium High Contrast'):
    S.render.engine='CYCLES'; c=S.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.06; c.adaptive_min_samples=6; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    try: c.denoising_quality='BALANCED'; c.denoising_prefilter='FAST'
    except Exception as e: print(e)
    c.max_bounces=bounces; c.diffuse_bounces=2; c.glossy_bounces=2; c.transmission_bounces=bounces; c.transparent_max_bounces=12; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=3; c.seed=7
    r=S.render; r.resolution_x=w; r.resolution_y=h; r.resolution_percentage=100; r.threads_mode='FIXED'; r.threads=threads; r.use_persistent_data=True; r.image_settings.file_format='PNG'
    S.view_settings.view_transform='AgX'; S.view_settings.look=globals().get('LOOK') or look_; S.view_settings.exposure=exposure
def render(path): 
    S.render.filepath=path; t=time.time(); bpy.ops.render.render(write_still=True); return time.time()-t
