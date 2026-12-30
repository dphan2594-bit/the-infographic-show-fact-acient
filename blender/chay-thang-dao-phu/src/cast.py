import sys; sys.path[:0]=['../../nao-qua-mui/src','.']
from lib import *
import lib
from body import *
TX=mhp.A+'textures/'
Z=np.array([[1,0,0],[0,0,-1],[0,1,0]],float)*.1       # MH dm -> metres z up, face -Y
def zu(v): return v@Z.T
def imgnode(nt,p,noncolor=False,ext='REPEAT'):
    n=nt.nodes.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(p,check_existing=True); n.extension=ext
    if noncolor: n.image.colorspace_settings.name='Non-Color'
    return n
def meshuv(name,V,F,FUV,uv,m,sub=0):
    me=bpy.data.meshes.new(name); F=np.asarray(F); n=len(F); me.vertices.add(len(V)); me.vertices.foreach_set('co',np.asarray(V,'f4').ravel()); me.loops.add(n*4); me.loops.foreach_set('vertex_index',F.astype('i4').ravel()); me.polygons.add(n); me.polygons.foreach_set('loop_start',np.arange(0,4*n,4,dtype='i4')); me.update(calc_edges=True)
    l=me.uv_layers.new(name='uv'); l.data.foreach_set('uv',uv[np.asarray(FUV).ravel()].astype('f4').ravel()); me.shade_smooth(); me.materials.append(m); o=bpy.data.objects.new(name,me); lib.S.collection.objects.link(o)
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    return o
def skin_mat(name,img,tint=(1,1,1),sss=.10,bright=1.,gamma=1.,sat=1.,shade=None):
    """shade: (r,g,b,strength) dark stubble under beard, uses vertex attribute 'beard'"""
    m=mat(name,'#aa7755',rough=.46,sss=sss,sssr=(1,.33,.17),sscale=.005,spec=.4); nt=m.node_tree; b=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new
    im=imgnode(nt,TX+img); hs=N('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=sat; hs.inputs['Value'].default_value=bright; L(im.outputs[0],hs.inputs['Color'])
    mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; L(hs.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(*tint,1); out=mx.outputs[2]
    if shade:
        at=N('ShaderNodeAttribute'); at.attribute_name='beard'; k=N('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=shade[3]; L(at.outputs['Fac'],k.inputs[0]); m2=N('ShaderNodeMix'); m2.data_type='RGBA'; L(k.outputs[0],m2.inputs[0]); L(out,m2.inputs[6]); m2.inputs[7].default_value=(*shade[:3],1); out=m2.outputs[2]
    # tint that the acting can drive (green faces)
    g=N('ShaderNodeMix'); g.data_type='RGBA'; g.name='sick'; g.inputs[0].default_value=0; g.blend_type='COLOR'; L(out,g.inputs[6]); g.inputs[7].default_value=(*srgb('#4fa39a'),1); L(g.outputs[2],b.inputs['Base Color'])
    tc=N('ShaderNodeTexCoord'); n2=N('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=700; L(tc.outputs['Object'],n2.inputs['Vector'])
    bw=N('ShaderNodeRGBToBW'); L(im.outputs[0],bw.inputs[0]); ad=N('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; L(n2.outputs['Fac'],ad.inputs[0]); ad.inputs[1].default_value=.12; L(bw.outputs[0],ad.inputs[2]); bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.0025; L(ad.outputs[0],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal']); return m
def alpha_mat(name,img,col=(1,1,1),rough=.6):
    m=mat(name,'#ffffff',rough=rough,spec=.2); nt=m.node_tree; b=nt.nodes['Principled BSDF']; im=imgnode(nt,TX+img); L=nt.links.new; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; L(im.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(*col,1); L(mx.outputs[2],b.inputs['Base Color']); L(im.outputs[1],b.inputs['Alpha']); return m
def eye_mat(name,img):
    m=mat(name,'#ffffff',rough=.12,coat=.6,spec=.5); nt=m.node_tree; b=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new; im=imgnode(nt,TX+img); hs=N('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value=1.35; hs.inputs['Saturation'].default_value=.85; L(im.outputs[0],hs.inputs['Color']); L(hs.outputs[0],b.inputs['Base Color']); out=[n for n in nt.nodes if n.bl_idname=='ShaderNodeOutputMaterial'][0]
    tr=N('ShaderNodeBsdfTransparent'); gl=N('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.04; fr=N('ShaderNodeFresnel'); fr.inputs[0].default_value=1.38; mc=N('ShaderNodeMixShader'); L(fr.outputs[0],mc.inputs[0]); L(tr.outputs[0],mc.inputs[1]); L(gl.outputs[0],mc.inputs[2]); gt=N('ShaderNodeMath'); gt.operation='GREATER_THAN'; gt.inputs[1].default_value=.9; L(im.outputs[1],gt.inputs[0]); mx=N('ShaderNodeMixShader'); L(gt.outputs[0],mx.inputs[0]); L(mc.outputs[0],mx.inputs[1]); L(b.outputs[0],mx.inputs[2]); L(mx.outputs[0],out.inputs[0]); return m
COV=['spine05','spine04','spine03','spine02','spine01','root','pelvis.L','pelvis.R','clavicle.L','clavicle.R','shoulder01.L','shoulder01.R','upperarm01.L','upperarm01.R','upperarm02.L','upperarm02.R','breast.L','breast.R']
class Actor:
    def __init__(s,name,morphs,skin='skin_middleage_caucasian_male.jpg',tint=(1,1,1),bright=1,sat=1,eyes='eyes_brown.png',brow=6,browcol=(1,1,1),sub=1,scale=1.0,shade=None):
        s.name=name; s.V0=morph(morphs); s.sk=Skel(s.V0); s.scale=scale; s.expr={}; s.objs=[]
        s.floor=s.V0[:13380,1].min()
        c=WM[:, [BI[b] for b in COV if b in BI]].sum(1); keep=np.array([c[q].mean()<.55 for q in FV]); s.F=FV[keep]; s.FU=FU[keep]; s.used=np.unique(s.F); mp=-np.ones(19158,int); mp[s.used]=np.arange(len(s.used)); s.WSu=WS[s.used]
        m=skin_mat(name+'_skin',skin,tint,bright=bright,sat=sat,shade=shade); s.m=m
        s.o=meshuv(name+'_body',zu(s.V0)[s.used],mp[s.F],s.FU,UV,m,sub); s.mp=mp
        s.px=[]
        for p,mm,sb in(('proxies/eyes_high-poly.pack',eye_mat(name+'_eye',eyes),0),(f'proxies/eyebrows_eyebrow{brow:03d}.pack',alpha_mat(name+'_brow',f'eyebrows_eyebrow{brow:03d}.png',browcol),0),('proxies/eyelashes_eyelashes01.pack',alpha_mat(name+'_lash','eyelashes_eyelashes01.png',(.2,.15,.12)),0),('proxies/teeth_teeth_base.pack',mat(name+'_teeth','#ffffff',rough=.35),0),('proxies/tongue_tongue01.pack',mat('tongue_m','#a8504a',rough=.4),0)):
            q=Proxy(p); 
            if 'teeth' in p and not mm.get('d'): 
                im=imgnode(mm.node_tree,TX+'teeth_teeth_base.png'); mm.node_tree.links.new(im.outputs[0],mm.node_tree.nodes['Principled BSDF'].inputs['Base Color']); mm['d']=1
            v=q.fit(s.V0); w=sp.csr_matrix(sum(sp.diags(q.w[:,i])@WS[q.r[:,i]] for i in range(3))); 
            if 'eyes' in p: # rigid eyeballs
                L=v[:,0]>0; wm=np.zeros((q.n,len(BN)),'f4'); wm[L,BI['eye.L']]=1; wm[~L,BI['eye.R']]=1; w=sp.csr_matrix(wm)
            o=meshuv(name+'_'+p[8:14],zu(v),q.F,q.FU,q.UV,mm,sb); s.px.append((q,w,o,'eyes' in p))
        s.objs+=[s.o]+[x[2] for x in s.px]
        s.root=np.eye(4)
    def express(s,**k): s.expr=k
    def setpose(s,P,root=None,expr=None):
        """P in MH space; root 4x4 in MH dm space"""
        v=s.V0
        if expr: 
            v=v.copy()
            for n,w in expr.items():
                if abs(w)<1e-3: continue
                for r,k in(('african',.35),('caucasian',.45),('asian',.2)): i,d=target(f'expression/units/{r}/{n}'); v[i]+=w*k*d
        s.v=v; s.M=fk(s.sk,P,root); A=skin(v[s.used],s.M,s.WSu); s.o.data.vertices.foreach_set('co',zu(A).astype('f4').ravel()); s.o.data.update()
        for q,w,o,rigid in s.px:
            x=q.fit(s.V0 if rigid else v); o.data.vertices.foreach_set('co',zu(skin(x,s.M,w)).astype('f4').ravel()); o.data.update()
    def headM(s): # 4x4 in metres mapping rest zu coords -> posed
        return zmat(s.M['head'])
ZI=np.linalg.inv(Z)
def zmat(M): T=np.eye(4); T[:3,:3]=Z@M[:3,:3]@ZI; T[:3,3]=Z@M[:3,3]; return Matrix(T.tolist())
