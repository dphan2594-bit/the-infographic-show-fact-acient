import sys; sys.path.insert(0,'.')
from sect import *
import lib,json,trimesh
FPS=24
def shake(t,t0,a,d=.35): 
    if t<t0 or t>t0+d: return (0,0,0)
    k=a*(1-(t-t0)/d)**2; return (k*math.sin(t*95),k*math.sin(t*121+1),k*math.cos(t*107))
def ghostify(m,axis='rest',zmin=.715):
    """adds a 0..1 'ghost' control that turns the head glassy"""
    nt=m.node_tree; b=nt.nodes['Principled BSDF']; o=nt.nodes['Material Output']; N=nt.nodes.new; L=nt.links.new
    g=N('ShaderNodeValue'); g.name='ghost'; g.outputs[0].default_value=0
    at=N('ShaderNodeAttribute'); at.attribute_name='rest'; sx=N('ShaderNodeSeparateXYZ'); L(at.outputs['Vector'],sx.inputs[0]); mr=N('ShaderNodeMapRange'); mr.inputs[1].default_value=zmin-.02; mr.inputs[2].default_value=zmin+.03; L(sx.outputs['Z'],mr.inputs[0])
    lw=N('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; mr2=N('ShaderNodeMapRange'); mr2.inputs[1].default_value=0; mr2.inputs[2].default_value=.9; mr2.inputs[3].default_value=.93; mr2.inputs[4].default_value=.35; L(lw.outputs['Facing'],mr2.inputs[0])
    a=N('ShaderNodeMath'); a.operation='MULTIPLY'; L(g.outputs[0],a.inputs[0]); L(mr.outputs[0],a.inputs[1]); c=N('ShaderNodeMath'); c.operation='MULTIPLY'; L(a.outputs[0],c.inputs[0]); L(mr2.outputs[0],c.inputs[1])
    t=N('ShaderNodeBsdfTransparent'); mx=N('ShaderNodeMixShader'); L(c.outputs[0],mx.inputs[0]); L(b.outputs[0],mx.inputs[1]); L(t.outputs[0],mx.inputs[2]); L(mx.outputs[0],o.inputs[0]); return g.outputs[0]
def xray(name,col,strength=1.2,base=.04,power=2.2,op=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); N=nt.nodes.new; L=nt.links.new; o=N('ShaderNodeOutputMaterial'); lw=N('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5
    p=N('ShaderNodeMath'); p.operation='POWER'; p.inputs[1].default_value=power; L(lw.outputs['Facing'],p.inputs[0]); q=N('ShaderNodeMath'); q.operation='MULTIPLY_ADD'; q.inputs[1].default_value=op; q.inputs[2].default_value=base; L(p.outputs[0],q.inputs[0])
    e=N('ShaderNodeEmission'); e.inputs[0].default_value=(*srgb(col),1); e.inputs[1].default_value=strength; t=N('ShaderNodeBsdfTransparent'); mx=N('ShaderNodeMixShader'); L(q.outputs[0],mx.inputs[0]); L(t.outputs[0],mx.inputs[1]); L(e.outputs[0],mx.inputs[2]); L(mx.outputs[0],o.inputs[0]); return m
def loin(V,pv,m='linen',z0=-.20,z1=.125):
    r=zup(V); f=[q for q in part(['helper-tights']) if z0<np.mean([r[i][2] for i in q])<z1]; o=mesh_person('loin',V,pv,M(m),2,f); s=o.modifiers.new('t','SOLIDIFY'); s.thickness=.010; s.offset=1; return o
def deadbody(ghost=False,sub=2):
    V=morph({**MALE,**CLOSED}); m=skinmat('face_dead','sk_dead','#b8927a','#9d7a62',sss=.10,lip='#9a6455'); g=ghostify(m) if ghost else None; d,mt,pv=person('dead',V,DEAD_P(V),m,sub); lo=loin(V,pv); return d,lo,V,pv,g
RD=np.array([0,.770,-.637])  # rod direction in supine world
NW=w2((-.0085,-.1612,.7730))
def rodworld(tip,L=.36):
    o=lathe('rod',[(0,0),(.0010,.0008),(.0024,.010),(.0028,.02),(.0031,L-.01),(.0024,L),(0,L)],M('rod'),16); return o
def rodpose(o,tip,d=RD): o.matrix_world=Matrix.Translation(list(map(float,tip)))@Vector((-np.asarray(d)).tolist()).to_track_quat('Z','Y').to_matrix().to_4x4()
class Chamb:
    def base(s,ghost=False,emb=(-.50,.44,.819),light=1.,hr=True):
        reset(); world('#6b4a2c','#2a1a10','#ffe6c8',.42); s.fl=chamber(light); table(); hr and headrest(); s.dead,s.loin,s.V,s.pv,s.g=deadbody(ghost); s.e=Emb(emb,90); s.em=skinmat('face_emb','sk_emb','#94593a','#7b4730',sss=0); s.eo=None; s.c=camera(); s.c.data.dof.use_dof=True
        # neutral key so skin is not all orange
        area((1.5,.1,2.3),(0,.75,1.05),46,.7,'#fff3e4'); area((.6,1.9,2.2),(0,.75,1.1),16,.5,'#e8efff')
    def emb(s,P):
        if s.eo is None: s.eo=s.e.build(P,s.em,1); s.sk=s.e.skirt(); s.col=collar(s.e)
        else: pv,mt=pose(s.e.V,P); s.e.pv=pv; s.e.mt=mt; update_person(s.eo,s.e.V,pv); update_person(s.sk,s.e.V,pv,part(['helper-skirt']))
    def flick(s,t):
        for i,(o,l) in enumerate(s.fl): k=1+.13*math.sin(t*17+i*2)+.08*math.sin(t*29+i); l.data.energy=6*k; o.scale=(1,1,k)
    def focus(s,p,f=2.4): s.c.data.dof.focus_distance=(Vector(p)-s.c.location).length; s.c.data.dof.aperture_fstop=f
class S1(Chamb):
    def build(s):
        s.base(True); full=pickle.load(open(R+'data/full.pkl','rb')); s.bones=[];s.br=[]; bx=mat('boneg','#f2e6cc',rough=.4); gh=bx.node_tree; s.bm=xray('bx','#fff2d8',.9,.05,1.6,.35); s.bmat=mat('brg','#f08f8c',col2='#d9686b',nscale=60,rough=.3,coat=.4,emit=.35,emitcol='#ff5a55')
        for n,(v,f,k) in full.items(): o=obj(n,v,f,s.bmat if n[0]=='n' else s.bm); supine(o); (s.br if n[0]=='n' else s.bones).append(o)
        s.rod=rodworld(0); supine(s.dead); supine(s.loin)
    def frame(s,t):
        s.flick(t); g=ease(t,1.75,2.25); s.g.default_value=g
        for o in s.bones+s.br: o.hide_render=g<=0
        s.bmat.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.25+.55*g*(.5+.5*math.sin((t-1.9)*7.5))
        d=lerp(-.135,-.006,eout(t,0,1.55))+.022*ease(t,2.9,3.9); tip=NW+RD*d; rodpose(s.rod,tip)
        P={}; bend(P,18,34); s.e.grip(P,'R',tip-RD*.215,RD,-75,(-.3,-.7,-.5)); s.e.flat(P,'L',(-.150,.862,1.176),(1,.02,-.05),(0,-.05,-1),(-.5,.8,.1),9); s.emb(P)
        u=ease(t,0,1.9); w=ease(t,1.7,4.2); loc=lerp((1.35,.02,1.58),(.62,.50,1.36),u); tg=lerp((-.10,.58,1.17),(0,.745,1.12),u); loc=lerp(loc,(.80,.80,1.24),w); tg=lerp(tg,(0,.815,1.075),w); look(s.c,loc,tg,lens=lerp(50,64,u)); s.focus((0,.80,1.10),lerp(2.6,4,w))
class S2(Chamb):
    def build(s): s.base(False); s.rod=rodworld(0); supine(s.dead); supine(s.loin)
    def frame(s,t):
        s.flick(t); d=.012+.020*ease(t,4.35,4.75)+.020*ease(t,5.35,5.8)+.022*ease(t,6.3,6.8)+.012*ease(t,7.1,7.5); tip=NW+RD*d; rodpose(s.rod,tip); tw=2.2*math.sin(t*5)
        P={}; bend(P,19,36); s.e.grip(P,'R',tip-RD*(.215+.0*d),RD,-75+tw,(-.3,-.7,-.5)); s.e.flat(P,'L',(-.150,.862,1.176),(1,.02,-.05),(0,-.05,-1),(-.5,.8,.1),9); s.emb(P)
        u=ease(t,4.0,7.6); loc=lerp((.27,.50,1.30),(.52,.80,1.175),u); tg=lerp((-.01,.775,1.135),(0,.797,1.125),u); look(s.c,loc,tg,lens=lerp(56,72,u),roll=lerp(-5,0,u)); s.focus(NW.tolist(),3.2)
class SecBase:
    def base(s,brain=True,z=1.0,sl=True):
        reset(); world('#6fbbe6','#d5eefb','#d3e6f2',.75); s.r=supine_root(z); s.s=Sect(s.r,brain); s.c=camera()
        if sl: boxo('slab',(-.1,.1,z-.14),(1.1,2.2,.10),M('slab'),.015); boxo('hr',(-.05,.82,z-.0695),(.22,.17,.043),mat('wood','#6d4425',col2='#4a2b15',nscale=14,ndist=4,rough=.45),.008)
        s.c.data.dof.use_dof=False
class S34(SecBase):
    def build(s): s.base(); s.s.rod(); sectlights()
    def frame(s,t):
        T0=8.05; dep=lerp(.030,.0655,eout(t,7.35,7.95)); dep=dep-.004*ease(t,7.93,8.0) if t<8.0 else lerp(.0615,.100,eout(t,8.0,8.18)); dep+=.012*ease(t,8.4,9.8)
        k=ease(t,9.95,10.5); f=(t-9.95)*2*math.pi*1.35; ang=11*k*math.sin(f)+3*k*math.sin(f*2.3+1); dep+=k*(.020+.016*math.sin(f*.83+.6)); s.s.rodset(dep,ang); s.s.crack(t-T0,t)
        m=ease(t,10.1,12.7); lv=lerp(.046,-.090,ease(t,10.9,12.9)); on=t>10.9; s.s.mush(m,t,lv if on else None)
        if on: hz=np.array([0,-1.]); s.s.liquid(-lv,(1,0),t,amp=.0016,vort=(float(s.s.tip[1:]@hz),ease(t,12,13))); anim_noise(M('liquid'),t*.9)
        a=ease(t,7.35,8.0); b=ease(t,8.7,10.3); c=ease(t,10.3,13.4); loc=lerp((.52,.80,1.175),(.30,.835,1.170),a); tg=lerp((0,.797,1.125),(0,.822,1.112),a); loc=lerp(loc,(.80,.87,1.225),b); tg=lerp(tg,(0,.850,1.062),b); loc=lerp(loc,(.62,.99,1.20),c); tg=lerp(tg,(0,.853,1.060),c)
        q=shake(t,T0,.0022); tg=tuple(x+y for x,y in zip(tg,q)); look(s.c,loc,tg,lens=72)
class S5(Chamb):
    def clear(s,T,X,c): # keep the hand on top of the rolling body, never inside it
        if c<=0: return T
        X=np.array(X); q=s.vq@X[:3,:3].T+X[:3,3]; m=(abs(q[:,1]-T[1])<.07)&(abs(q[:,0]+.03)<.10); need=q[m,2].max()+.040; T=T.copy(); T[2]+=max(0,need-T[2])*c; return T
    def build(s):
        s.base(False,hr=False,emb=(-.56,.36,.819)); s.root=empty('b'); z=zup(s.pv); s.C=np.array([0,0,-.012])
        for o in(s.dead,s.loin): o.matrix_world=Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))
        s.m0=s.dead.matrix_world.copy(); h1=.112; Xe=Matrix.Translation((.06,0,TABLE+h1))@Matrix.Rotation(math.pi,4,'Y')@Matrix.Translation((0,0,-.012))@s.m0; q=z[np.unique(np.concatenate([np.array(f) for f in FBODY]))]; E=np.array(Xe)[:3,:3]@q.T; s.fin=E.T+np.array(Xe)[:3,3]; s.vq=np.array([v.co for v in s.dead.data.vertices])
    def frame(s,t):
        s.flick(t); u=ease(t,13.55,15.15); u=u+.012*math.sin(min(1,max(0,(t-15.1)/.3))*math.pi); A=math.pi*u; a,b=.235,.112; h=math.sqrt((a*math.sin(A))**2+(b*math.cos(A))**2); zc=TABLE+h; X=Matrix.Translation((.05*math.sin(A)*0+.06*u,0,zc))@Matrix.Rotation(A,4,'Y')@Matrix.Translation((0,0,-.012))@s.m0
        s.dead.matrix_world=X; s.loin.matrix_world=X; pt=lambda p:np.array(X@Vector(p))
        n=np.array([-math.cos(A),0,math.sin(A)]); k=ease(t,13.3,13.6); rel=ease(t,14.65,15.2); sh=pt((-.225,-.01,.52)); hp=pt((-.215,-.01,.05)); off=lambda p,q:p+n*.028+q
        P={}; bend(P,lerp(24,16,rel),30); fn=np.array([math.sin(A)*.9+.25,0,math.cos(A)*.9+.15]); r2=ease(t,14.7,15.25); ro=ease(t,14.58,14.92)
        for hnd,p,yy in(('L',sh,.0),('R',hp,.0)):
            T=off(p,np.zeros(3))+np.array([-.05,0,-.045*(1-k)-.05]); yy=.40 if hnd=='L' else .10; m=(abs(s.fin[:,1]-yy)<.07)&(abs(s.fin[:,0]+.03)<.10); T2=np.array([-.17,yy,s.fin[m,2].max()+.040+.05*math.sin(math.pi*r2)]); T=T*(1-r2)+T2*r2; T=s.clear(T,X,ease(t,14.58,14.80)); s.e.flat(P,hnd,T,fn*(1-ro)+np.array([1,.10,-.06])*ro,-n*(1-ro)+np.array([.05,0,-1])*ro,(-.3,.5 if hnd=='L' else -.5,-.6),lerp(14,7,ro))
        s.emb(P); w=ease(t,13.2,15.6); loc=lerp((1.55,.10,1.72),(1.15,.62,1.52),w); tg=lerp((-.05,.42,1.14),(0,.58,1.12),w); look(s.c,loc,tg,lens=46); s.focus((0,.6,1.05),3.2)
class S6(SecBase):
    def build(s):
        s.base(True,sl=False); up=np.array([.966,.259]); s.up=up; s.off=(.824,1.13); s.r.matrix_world=Matrix(((1,0,0,0),(0,up[1],-up[0],s.off[0]),(0,up[0],up[1],s.off[1]),(0,0,0,1)))
        for o in s.s.br.values(): o.hide_render=True
        s.s.rod(); s.s.rodo.hide_render=True; s.s.rodset(.1); s.s.crack(3.,0)
        for k,o in s.s.shards.items():
            if k.split('_')[1] in '34': o.hide_render=True
        boxo('slab',(-.05,1.12,1.058),(.9,1.8,.10),M('slab'),.015); s.nw=np.array(s.r.matrix_world@Vector((X0-.003,NOS[0]-.001,NOS[1]))); s.bz=.80; B=[(0,0),(.055,0),(.062,.006),(.095,.045),(.110,.085),(.114,.088),(.108,.090),(.100,.084),(.086,.046),(.05,.014),(0,.012)]
        lathe('bowl',B,M('clay'),64,(s.nw[0],s.nw[1],s.bz)); boxo('stand',(s.nw[0],s.nw[1],s.bz-.41),(.30,.30,.82),M('slab'),.012); s.st=None; s.bl=None; area((1.1,-.6,1.7),(0,.06,1.15),24,.6,'#fff6ea'); area((.9,.9,1.4),(0,.05,1.0),9,.8,'#dcebff'); area((-.6,-.4,1.8),(0,.05,1.1),9,.4)
    def frame(s,t):
        lv=lerp(.243,.074,ease(t,15.45,17.95)*.96+.04*ease(t,15.4,18)); s.s.liquid(lv,-s.up,t,amp=.0022); anim_noise(M('liquid'),t*.8)
        g=ein(t,15.42,15.85); fill=ease(t,15.8,18.1); bzl=s.bz+.018+.055*fill; loc=lambda p:np.array(s.r.matrix_world@Vector((X0-.002,p[0],p[1])))
        A=[loc(HOLE+np.array([.012,.006])),loc(HOLE),loc(HOLE-ND*.035),loc(NOS+np.array([.004,.006])),s.nw]; I=np.concatenate([np.linspace(a,b,9)[:-1] for a,b in zip(A[:-1],A[1:])]); e=lerp(s.nw[2],bzl-.002,g); D=np.linspace(s.nw,(s.nw[0],s.nw[1]-.004,e),46); pts=np.r_[I,D]; q=np.r_[np.zeros(len(I)),np.linspace(0,1,46)]; wob=np.sin(np.arange(len(pts))*.55-t*26)*.0009+np.sin(np.arange(len(pts))*.23-t*17)*.0011; thin=1-.35*ease(t,17.2,18.1)
        rad=(np.where(q>0,.0062-.0022*q**.5,.0056)+wob)*thin; pts[:,1]+=np.sin(q*9-t*8)*.0016*q; pts[:,0]+=np.cos(q*7-t*6)*.0012*q; s.st=tube('st',pts,rad,'liquid',None,16,s.st)
        n=60; a=np.linspace(0,2*np.pi,n,endpoint=False); rr=lerp(.052,.099,fill**.6); Rg=np.linspace(0,rr,16)[1:]; V=[(0,0,0)]+[(r*np.cos(x),r*np.sin(x),(.0028*np.sin(r*330-t*22)*np.exp(-r*30) if t>15.8 else 0)) for r in Rg for x in a]; F=[[0,1+j,1+(j+1)%n] for j in range(n)]+[[1+i*n+j,1+(i+1)*n+j,1+(i+1)*n+(j+1)%n,1+i*n+(j+1)%n] for i in range(14) for j in range(n)]
        if s.bl: me=s.bl.data; bpy.data.objects.remove(s.bl); bpy.data.meshes.remove(me)
        s.bl=obj('bl',V,F,'liquid'); s.bl.location=(s.nw[0],s.nw[1],bzl); s.bl.hide_render=t<15.8
        u=ease(t,15.4,16.6); w=ease(t,16.6,18.1); L=lerp((1.05,-.02,1.42),(1.30,.02,1.22),u); T=lerp((0,.045,1.22),(0,.052,1.085),u); L=lerp(L,(1.02,-.10,1.26),w); T=lerp(T,(0,.050,1.115),w); look(s.c,L,T,lens=62)
class S7(SecBase):
    def build(s):
        s.base(True); s.s.rod(); s.s.rodo.hide_render=True; s.s.rodset(.1); s.s.crack(3.,0)
        for o in s.s.br.values(): o.hide_render=True
        for k,o in s.s.shards.items():
            if k.split('_')[1] in '34': o.hide_render=True
        sectlights(); s.jr=empty('jr'); lathe('pj',[(0,-.10),(.030,-.10),(.050,-.075),(.055,-.045),(.045,-.012),(.026,.008),(.024,.020),(.033,.034),(.029,.034),(.020,.020),(.022,.006),(.040,-.015),(.048,-.045),(.044,-.072),(0,-.092)],M('clay'),48,parent=s.jr); s.st=None; s.st2=None; s.lp=point((-.03,.86,1.02),0,.03,'#ff9a30')
    def frame(s,t):
        arr=eout(t,18.45,19.0); tilt=ease(t,18.85,19.3); lip=np.array([X0-.002,.768,1.395]); s.jr.rotation_euler=(math.radians(lerp(-8,-118,tilt)),0,0); Rm=Matrix.Rotation(s.jr.rotation_euler[0],3,'X'); s.jr.location=Vector(lip.tolist())-Rm@Vector((0,.026,.034))+Vector((0,-.25*(1-arr),.22*(1-arr)))
        nose=np.array(s.r.matrix_world@Vector((X0-.002,NOS[0]-.002,NOS[1]+.0005))); lv=lerp(.040,-.040,ease(t,19.55,21.6)*.97); wl=lambda p:np.array(s.r.matrix_world@Vector((X0-.002,p[0],p[1])))
        if t>=19.55: s.s.liquid(-lv,(1,0),t,m='resin',amp=.0010); anim_noise(M('resin'),t*.4)
        g=ein(t,19.12,19.36); h=ein(t,19.36,19.62); 
        if g>0:
            D=np.linspace(lip,lerp(tuple(lip),tuple(nose),g),40); k=np.linspace(0,1,40); D[:,1]+=.012*np.sin(k*math.pi*.5)*0+np.sin(k*8-t*7)*.0009*k; s.st=tube('st',D,(.0052-.0018*k**.5)+np.sin(k*22-t*24)*.0003,'resin',None,16,s.st)
        if h>0:
            pl=HOLE+ND*.004; pool=np.array([lv,pl[1]+.030]); K=[NOS,NOS+ND*.030,HOLE,HOLE+ND*.006]; I=np.concatenate([np.linspace(a,b,10)[:-1] for a,b in zip(K[:-1],K[1:])]); w=np.linspace(0,1,34); p0=K[-1]; fall=np.stack([p0[0]+(lv+.003-p0[0])*w**1.0,p0[1]+.026*(1-(1-w)**2)],1); q=np.r_[I,fall]; n=max(3,int(len(q)*h)); q=np.array([wl(p) for p in q[:n]]); s.st2=tube('st2',q,np.full(n,.0038)+np.sin(np.arange(n)*.6-t*24)*.0003,'resin',None,16,s.st2)
        s.lp.data.energy=.55*ease(t,19.6,21)
        a=ease(t,17.95,18.95); b=ease(t,18.6,19.4); c=ease(t,19.5,21.6); L=lerp((.62,.88,1.12),(.50,.875,1.11),a); T=lerp((0,.862,1.055),(0,.862,1.05),a); L=lerp(L,(1.05,.84,1.24),b); T=lerp(T,(0,.822,1.165),b); L=lerp(L,(.80,.95,1.19),c); T=lerp(T,(0,.840,1.095),c); look(s.c,L,T,lens=66)
SH={'S1':(S1,0,4.17),'S2':(S2,4.04,7.55),'S34':(S34,7.35,13.35),'S5':(S5,13.30,15.45),'S6':(S6,15.42,18.02),'S7':(S7,17.98,21.55)}
def main(reg=SH):
    a=sys.argv; name=a[1]; cls,t0,t1=reg[name]; w,h,spp=map(int,a[2].split(',')); out=a[3]; os.makedirs(out,exist_ok=True); k,n=map(int,a[4].split('/')) ; step=int(a[5]) if len(a)>5 else 1
    s=cls(); s.build(); setup(w,h,spp,threads=1,exposure=getattr(s,'exp',.25)); f0=round(t0*FPS); f1=round(t1*FPS); fr=list(range(f0,f1,step))[k::n]
    for f in fr:
        p=f'{out}/{name}_{f:04d}.png'
        if os.path.exists(p) and os.path.getsize(p)>1000: continue
        t=f/FPS; b=time.time(); s.frame(t); b=time.time()-b; r=render(p+'.tmp.png'); os.replace(p+'.tmp.png',p); print('F',name,f,round(b,1),round(r,1),flush=True)
if __name__=='__main__': main()
