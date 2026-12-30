# cover art for the Short.  covers.py A|B|C w,h,spp out.png
import sys; from shots2 import *
import shots2,shots,chars
HOT=[]; which=sys.argv[1]; w,h,spp=map(int,sys.argv[2].split(',')); out=sys.argv[3]
def hot(root,rad=.0042,core='#ff7a10',halo='#ff5a00',k=1.7):
    a=stick(mat('hot','#ff7a10',emit=k,emitcol=core,rough=.6,spec=0),rad,root); b=stick(xray('hoth',halo,1.3,.10,1.4,.55),rad*2.1,root); HOT.extend((a,b)); return a,b
def A(): # x-ray head, the forgotten stick glowing
    s=S10(); s.build(); s.frame(31.63); s.st.hide_render=s.halo.hide_render=False
    for o in list(s.pr.children): o.hide_render=True
    s.cut(0,0); xs(s.bn,strength=1.05,op=.55); xs(s.rm,strength=.5,base=.07); xs(s.sh,strength=1.0,op=.42)
    s.st.hide_render=s.halo.hide_render=True; hot(s.r)
    head=np.array([0,.835,1.05]); s.c.data.shift_y=.14; lookup(s.c,head+np.array([.95,.22,.40]),head,(0,1,0),76); return s,.25
def B(): # cross-section: the stick goes in through the nose and nobody pulls it out
    s=S34(); s.build(); s.frame(9.0); s.s.rodset(.112,-3); HOT.append(s.s.rodo); s.c.data.shift_y=.12; look(s.c,(.86,.86,1.20),(0,.838,1.082),lens=74); return s,.25
def C(): # the embalmer looks for his stick
    s=S1(); s.build(); s.rod.hide_render=True; s.flick(1); s.g.default_value=1
    for o in s.br: o.hide_render=True
    [supine(o) for o in hot(None,.0060,k=2.2)]
    P={}; bend(P,6,20); P['head']=chars.local((.55,0,.83),12); s.e.flat(P,'R',(-.560,.150,1.655),(-.05,.93,.40),(0,.40,-.93),(-.1,-1,.2),26); s.e.flat(P,'L',(-.08,.70,1.40),(.9,.35,.25),(0,-.1,1.),(-.1,.9,-.6),14); s.emb(P)
    v=np.array([s.eo.matrix_world@q.co for q in s.eo.data.vertices]); print('EMB top',v[v[:,2].argmax()],'bbox',v.min(0),v.max(0))
    s.c.data.shift_y=.0; look(s.c,(1.62,.98,1.62),(-.20,.62,1.32),lens=52); xs(s.bm,strength=.62,op=.55); s.c.data.dof.use_dof=False; return s,.25
s,ex=dict(A=A,B=B,C=C)[which]()
if len(sys.argv)>4: # stick alone on black, for the glow added in cover.html
    keep=set(HOT[:1])
    for o in bpy.data.objects:
        if o.type in('MESH','LIGHT','CURVE') and o not in keep: o.hide_render=True
    for n in bpy.context.scene.world.node_tree.nodes:
        if n.type=='BACKGROUND': n.inputs[1].default_value=0
shots2.setup(w,h,spp,threads=int(__import__('os').environ.get('TH','4')),exposure=ex); bpy.context.scene.render.film_transparent=len(sys.argv)>4; bpy.context.scene.render.image_settings.color_mode='RGBA' if len(sys.argv)>4 else 'RGB'; print('t',shots.render(out) if hasattr(shots,'render') else lib.render(out))
