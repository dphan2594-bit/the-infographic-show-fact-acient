import sys; sys.path.insert(0,'.')
from shots import *
import lib,shots
from slicer import slice_x
def lookup(cam,loc,tgt,up,lens=None):
    f=np.asarray(tgt,float)-np.asarray(loc,float); f/=np.linalg.norm(f); r=np.cross(f,np.asarray(up,float)); r/=np.linalg.norm(r); u=np.cross(r,f); cam.matrix_world=Matrix(((r[0],u[0],-f[0],loc[0]),(r[1],u[1],-f[1],loc[1]),(r[2],u[2],-f[2],loc[2]),(0,0,0,1)))
    if lens: cam.data.lens=lens
def LP(name): return pickle.load(open(R+f'data/{name}.pkl','rb'))
class G:
    """tiny node-math helper"""
    def __init__(s,m): s.nt=m.node_tree; s.N=s.nt.nodes.new; s.L=s.nt.links.new; s.b=s.nt.nodes.get('Principled BSDF'); s.o=s.nt.nodes.get('Material Output')
    def m(s,op,a,b=None,c=None):
        q=s.N('ShaderNodeMath'); q.operation=op
        for i,x in enumerate((a,b,c)):
            if x is None: continue
            if isinstance(x,(int,float)): q.inputs[i].default_value=x
            else: s.L(x,q.inputs[i])
        return q.outputs[0]
    def add(s,*a):
        r=a[0]
        for x in a[1:]: r=s.m('ADD',r,x)
        return r
    def mul(s,*a):
        r=a[0]
        for x in a[1:]: r=s.m('MULTIPLY',r,x)
        return r
    def xyz(s,src='Object',attr=None):
        if attr: t=s.N('ShaderNodeAttribute'); t.attribute_name=attr; v=t.outputs['Vector']
        else: t=s.N('ShaderNodeTexCoord'); v=t.outputs[src]
        q=s.N('ShaderNodeSeparateXYZ'); s.L(v,q.inputs[0]); return v,q.outputs['X'],q.outputs['Y'],q.outputs['Z']
    def noise(s,v,sc,det=3,dist=0): n=s.N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=det; n.inputs['Distortion'].default_value=dist; s.L(v,n.inputs['Vector']); return n.outputs['Fac']
    def step(s,x,a,b,lo=0.,hi=1.): r=s.N('ShaderNodeMapRange'); r.interpolation_type='SMOOTHSTEP'; r.inputs[1].default_value=a; r.inputs[2].default_value=b; r.inputs[3].default_value=lo; r.inputs[4].default_value=hi; s.L(x,r.inputs[0]); return r.outputs[0]
    def mix(s,f,a,b):
        q=s.N('ShaderNodeMix'); q.data_type='RGBA'
        if isinstance(f,(int,float)): q.inputs[0].default_value=f
        else: s.L(f,q.inputs[0])
        for i,x in((6,a),(7,b)):
            if isinstance(x,str): q.inputs[i].default_value=(*srgb(x),1)
            else: s.L(x,q.inputs[i])
        return q.outputs[2]
    def val(s,name,v=0): q=s.N('ShaderNodeValue'); q.name=name; q.outputs[0].default_value=v; return q.outputs[0]
def wrapmat(ghost=False,dust=False,light='#dccba6',dark='#a8895a'):
    m=mat('wrap',light,rough=.88,spec=.2); g=G(m); v,x,y,z=g.xyz(); nl=g.noise(v,5,2); nf=g.noise(v,60,5)
    a=g.add(g.mul(z,34.),g.mul(x,10.),g.mul(y,-5.),g.mul(nl,.9)); b=g.add(g.mul(z,31.),g.mul(x,-15.),g.mul(y,7.),g.mul(nl,.8)); s1=g.m('FRACT',a); s2=g.m('FRACT',b); i1=g.m('FLOOR',a); i2=g.m('FLOOR',b)
    reg=g.step(g.noise(v,3.2,1),.38,.62,-.55,.55); h2=g.add(s2,reg); top=g.m('GREATER_THAN',h2,s1); h=g.m('MAXIMUM',s1,h2); idx=g.add(g.mul(i1,g.m('SUBTRACT',1.,top)),g.mul(g.add(i2,37.),top)); sv=g.add(g.mul(s1,g.m('SUBTRACT',1.,top)),g.mul(s2,top))
    w=g.N('ShaderNodeTexWhiteNoise'); w.noise_dimensions='1D'; g.L(idx,w.inputs['W']); c=g.mix(g.add(g.mul(w.outputs['Value'],.75),g.mul(nf,.25)),light,dark); edge=g.m('MULTIPLY',g.step(sv,0,.14,1,0),.85); edge2=g.mul(g.step(sv,.90,1.,0,1),.35); c=g.mix(g.m('MAXIMUM',edge,edge2),c,'#4d3719')
    # rust-red straps
    st=None
    for k in(-.62,-.38,-.14,.10,.34): q=g.step(g.m('ABSOLUTE',g.add(z,-k,g.mul(nl,.012))),.017,.0185,1,0); st=q if st is None else g.m('MAXIMUM',st,q)
    st=g.m('MAXIMUM',st,g.mul(g.step(g.m('ABSOLUTE',x),.017,.0185,1,0),g.m('LESS_THAN',y,-.02),g.m('LESS_THAN',z,.60))); sc=g.mix(nf,'#8d4427','#5f2a18'); c=g.mix(g.mul(st,.92),c,sc); c=g.mix(g.mul(g.step(g.noise(v,7,5),.52,.75),.45),c,'#7d623a')
    if dust: d=g.val('dust'); ge=g.N('ShaderNodeNewGeometry'); sx=g.N('ShaderNodeSeparateXYZ'); g.L(ge.outputs['Normal'],sx.inputs[0]); up=g.step(sx.outputs['Z'],.1,.8); c=g.mix(g.mul(up,g.step(g.add(g.noise(v,16,6),g.mul(d,.9)),.75,1.05),.85),c,'#c9b185')
    g.L(c,g.b.inputs['Base Color']); bp=g.N('ShaderNodeBump'); bp.inputs['Strength'].default_value=1; bp.inputs['Distance'].default_value=.0045; g.L(g.add(g.mul(h,.8),g.mul(st,.9),g.mul(nf,.12)),bp.inputs['Height']); weave=g.N('ShaderNodeBump'); weave.inputs['Strength'].default_value=.35; weave.inputs['Distance'].default_value=.0008; g.L(g.m('MULTIPLY',g.m('SINE',g.mul(z,1800.)),g.m('SINE',g.mul(x,1800.))),weave.inputs['Height']); g.L(bp.outputs[0],weave.inputs['Normal']); g.L(weave.outputs[0],g.b.inputs['Normal'])
    if ghost:
        gv=g.val('ghost'); mk=g.step(z,.63,.70); lw=g.N('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.4; f=g.step(lw.outputs['Facing'],.0,.95,.95,.30); t=g.N('ShaderNodeBsdfTransparent'); mx=g.N('ShaderNodeMixShader'); g.L(g.mul(gv,mk,f),mx.inputs[0]); g.L(g.b.outputs[0],mx.inputs[1]); g.L(t.outputs[0],mx.inputs[2]); g.L(mx.outputs[0],g.o.inputs[0])
    return m
def setv(m,n,v): m.node_tree.nodes[n].outputs[0].default_value=v
def xs(m,strength=None,base=None,op=None):
    for n in m.node_tree.nodes:
        if n.bl_idname=='ShaderNodeEmission' and strength is not None: n.inputs[1].default_value=strength
        if n.bl_idname=='ShaderNodeMath' and n.operation=='MULTIPLY_ADD':
            if op is not None: n.inputs[1].default_value=op
            if base is not None: n.inputs[2].default_value=base
def mergeparts(d,keys):
    V=[];F=[];o=0
    for k in keys: v,f=d[k][:2]; V.append(v); F.append(np.asarray(f)+o); o+=len(v)
    return np.concatenate(V),np.concatenate(F)
def beat(t,T=.86,t0=21.62):
    """0..1 contraction: atrial kick then ventricular squeeze"""
    u=((t-t0)%T)/T; v=math.exp(-((u-.20)/.075)**2)+.0; r=math.exp(-((u-.34)/.12)**2)*.55; a=math.exp(-((u-.06)/.05)**2); return max(v,r),a,u
STICK=(np.array([.022,.012,.905]),np.array([.040,.022,.832]))
def stick(m,r=.0021,parent=None):
    p=np.linspace(STICK[0],STICK[1],26); k=np.linspace(0,1,26); p[:,0]+=.0008*np.sin(k*9); p[:,1]+=.0006*np.cos(k*7); rad=r*(1+.10*np.sin(k*31)+.08*np.sin(k*77))*np.where(k<.06,.45+k*9,1); return tube('stick',p,rad,m,parent,14)
class XB:
    def navy(s,top='#0b2c55',bot='#02060f'): reset(); world(bot,top,'#6fa8e0',.25); s.c=camera(); s.c.data.dof.use_dof=False; s.r=supine_root(1.0)
def T32(): lib.S.cycles.transparent_max_bounces=40
class S8(XB):
    exp=.1; tb=40
    def build(s):
        s.navy(); d=LP('torso'); full=LP('full'); r=s.r
        V=morph({**MALE,**CLOSED}); sk=xray('xskin','#5fb0ff',1.0,.012,2.6,.42); o,mt,pv=person('body',V,DEAD_P(V),sk,1); o.matrix_world=r.matrix_world
        s.bn=xray('xbone','#9fd4ff',.85,.05,1.7,.60); s.bs=xray('xskull','#9fd4ff',.80,.04,1.9,.52)
        for k in('ribs','cart','spine','disc','gird','pelv','humR','humL'): obj('t_'+k,*d[k],s.bn,r)
        obj('skull',*mergeparts(full,[k for k in full if k[0]=='b']),s.bs,r); s.bm=xray('xbrain','#ff8a94',1.,.05,1.3,.55); s.brain=obj('brain',*mergeparts(full,[k for k in full if k[0]=='n']),s.bm,r)
        s.rm=xray('xres','#ff9a2a',1.3,.38,1.2,.5); obj('resin',*LP('resin'),s.rm,r)
        mv=mat('hv','#b5262a',col2='#8a1518',nscale=60,ndist=1.5,rough=.24,coat=.7,emit=.4,emitcol='#ff3a22',bump=.25,bscale=260); ma=mat('ha','#9c2c3a',col2='#7a1c2c',nscale=50,rough=.25,coat=.6,emit=.3,emitcol='#ff4030'); mc=mat('hc','#f0b23c',rough=.25,coat=.5,emit=.5,emitcol='#ff9a20'); mn=mat('hn','#5a4a9c',rough=.25,coat=.5,emit=.2,emitcol='#6a6aff'); mo=mat('ho','#c93b34',rough=.25,coat=.6,emit=.35,emitcol='#ff4030'); mp=mat('hp','#4f63b8',rough=.25,coat=.6,emit=.3,emitcol='#5a7aff'); s.hm=[mv,ma,mc,mo]
        s.h=[]
        for k,m in(('h_vent',mv),('h_atr',ma),('h_ca',mc),('h_cv',mn),('h_ao',mo),('h_pt',mp),('h_vc',mp)):
            v,f=d[k]; q=obj(k,v,f,m,r); s.h.append((k,q,np.array(v,float)))
        s.hc=np.array([.032,-.052,.500]); s.hw=np.array(r.matrix_world@Vector(s.hc.tolist())); area(s.hw+[.25,-.25,.55],s.hw,5.5,.25,'#fff0e0'); area(s.hw+[-.35,.2,.35],s.hw,3.2,.3,'#8fc0ff'); s.gl=xray('xwave','#ffb35a',1.2,0,5,.35); s.wv=[lathe('wv',[(math.sin(a)*1.,-math.cos(a)*1.) for a in np.linspace(0,math.pi,40)],s.gl.copy(),64,tuple(s.hw)) for _ in range(2)]
    def frame(s,t):
        b,a,u=beat(t); c=s.hc; ax=np.array([.62,-.45,-.64]); ax/=np.linalg.norm(ax)
        for k,q,v in s.h:
            r=v-c; L=r@ax; w=sm01(L,-.045,.02); at=1-sm01(L,-.05,-.005); lim=1-sm01(np.linalg.norm(r,axis=1),.055,.10); tw=np.radians(9)*b*w*sm01(L,-.02,.05); pr=r-L[:,None]*ax; cr=np.cross(ax,pr); pr2=pr*np.cos(tw)[:,None]+cr*np.sin(tw)[:,None]; sc=(1-.135*b*w-.10*a*at+.03*(1-b)*w)*lim+(1-lim); vv=c+pr2*sc[:,None]+(L*(1-.07*b*w*lim))[:,None]*ax; q.data.vertices.foreach_set('co',vv.astype('f4').ravel()); q.data.update()
        g=ease(t,22.2,23.2)*(1-.55*ease(t,24.9,25.6)); 
        for m,e in zip(s.hm,(.35,.25,.55,.3)): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=e*(1+1.9*b*g)
        T=.86
        for i,o in enumerate(s.wv):
            uu=(((t-21.62)/T+i)%2)/2; o.scale=[.05+.42*uu**.8]*3; xs(o.active_material,strength=1.3*g,op=.40*(1-uu)**1.6); o.hide_render=g<.02
        k=ease(t,24.9,25.7); xs(s.bn,strength=.85-.40*g+.1*k,op=.60-.22*g); f=.5+.5*math.sin(t*37); br=ease(t,25.05,25.45)*(1-ease(t,25.95,26.45)); xs(s.bm,strength=1.35*br*(1-.35*f*ease(t,25.7,25.95)),base=.06*br,op=.6*br); s.brain.hide_render=br<.01; xs(s.rm,strength=1.2,base=.36*(1-.75*br),op=.5*(1-.6*br)); s.brain.location=(0,-.0,0)
        # path: skull side -> chest from above -> skull
        p=ease(t,21.3,22.7); q=ease(t,22.3,25.0); L0,T0,U0=np.array([.80,.95,1.19]),np.array([0,.840,1.02]),np.array([0,0,1.]); L1,T1,U1=np.array([.46,.20,1.66]),s.hw+[-.01,.015,0],np.array([-.25,1.,.12]); L2,T2=np.array([.20,.12,1.56]),s.hw+[-.004,.01,0]
        L=lerpv(L1,L2,q); Tt=lerpv(T1,T2,q); arc=np.array([.12,0,.22])*math.sin(math.pi*p); L=lerpv(L0,L,p)+arc*(1-p); Tt=lerpv(T0,Tt,p); U=lerpv(U0,U1,ease(t,21.4,22.6)); ln=lerp(66,58,p)
        L3,T3,U3=np.array([.62,.72,1.36]),np.array([0,.838,1.0]),np.array([-.10,.35,1.]); L=lerpv(L,L3+np.array([-.05,.05,-.05])*ease(t,25.6,26.8),k)+np.array([.10,0,.10])*math.sin(math.pi*k); Tt=lerpv(Tt,T3,k); U=lerpv(U,U3,k); lookup(s.c,L,Tt,U,lerp(ln,66,k))
def sm01(x,a,b): u=np.clip((x-a)/(b-a),0,1); return u*u*(3-2*u)
def lerpv(a,b,u): return np.asarray(a,float)*(1-u)+np.asarray(b,float)*u
def gantry(y0,z0):
    """CT gantry: superellipse body lofted around the bore (axis = world Y)"""
    n=128; a=np.linspace(0,2*np.pi,n,endpoint=False); ca,sa=np.cos(a),np.sin(a); rho=.98/(np.abs(ca)**5+np.abs(sa)**5)**.2; rb=.37; D=.42
    P=[(0,.02),(0,-D+.13),(.035,-D+.05),(.10,-D+.015),(.22,-D),(.80,-D),(.93,-D+.02),(.985,-D+.07),(1,-D+.14),(1,D-.05),(.9,D),(0,D),(0,.02)]; V=[]
    for s_,y in P: r=rb+(rho-rb)*s_; V.append(np.c_[r*ca,np.full(n,y),r*sa])
    F=[[i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n] for i in range(len(P)-1) for j in range(n)]; w=mat('ctw','#eef2f5',rough=.22,coat=.5); o=obj('gan',np.concatenate(V),F,w); o.location=(0,y0,z0); o.data.set_sharp_from_angle(angle=math.radians(28))
    b=o.modifiers.new('s','SUBSURF'); b.levels=b.render_levels=1
    def ring(r,y,rad,m): th=np.linspace(0,2*np.pi,129); return tube('ring',np.c_[r*np.cos(th),np.full(129,y),r*np.sin(th)]+[0,y0,z0],np.full(129,rad),m,None,10)
    led=mat('led','#7fd8ff',emit=9,emitcol='#4fc4ff'); ring(rb+.075,-D+.012,.0055,led); ring(rb-.001,-D+.20,.004,led); dk=mat('ctd','#1d262e',rough=.35); th=np.linspace(0,2*np.pi,97); V=np.r_[np.c_[(rb-.003)*np.cos(th),np.full(97,-.02),(rb-.003)*np.sin(th)],np.c_[(rb-.003)*np.cos(th),np.full(97,.05),(rb-.003)*np.sin(th)]]; q=obj('win',V,[[i,i+1,97+i+1,97+i] for i in range(96)],dk); q.location=(0,y0,z0)
    # grey accent band + control panel
    for sx in(-1,1): boxo('pan',(sx*.66,y0-D-.008,z0+.14),(.16,.02,.24),dk,.01); boxo('scr',(sx*.66,y0-D-.019,z0+.17),(.125,.004,.13),mat('scr','#2f8fc8',emit=1.6,emitcol='#3aa8e8'),.003)
    boxo('base',(0,y0,.05),(1.9,.9,.10),mat('ctg','#b9c4cc',rough=.4),.02); return o
class S9:
    exp=.0
    def build(s):
        reset(); world('#dfe9f0','#f4f8fb','#e8f1f8',.55); s.c=camera(); s.c.data.dof.use_dof=True
        fl=mat('floor','#c4d0d8',col2='#b5c3cc',nscale=3,rough=.18,coat=.3); obj('fl',[(-5,-5,0),(5,-5,0),(5,5,0),(-5,5,0)],[[0,1,2,3]],fl); wl=mat('wl','#dce7ee',rough=.7); obj('bw',[(-5,2.9,0),(5,2.9,0),(5,2.9,4),(-5,2.9,4)],[[0,1,2,3]],wl); obj('lw',[(-2.6,-5,0),(-2.6,2.9,0),(-2.6,2.9,4),(-2.6,-5,4)],[[0,1,2,3]],wl); obj('rw',[(2.9,-5,0),(2.9,2.9,0),(2.9,2.9,4),(2.9,-5,4)],[[0,1,2,3]],wl)
        tr=mat('trim','#6fa9c9',rough=.5)
        boxo('t1',(0,2.88,.98),(10,.03,.10),tr,.004); boxo('t2',(-2.585,-1,.98),(.03,8,.10),tr,.004)
        # control-room window with monitors glowing behind
        boxo('wf',(-1.62,2.87,1.75),(1.5,.06,.95),mat('wfm','#8fa3b0',rough=.35),.01); boxo('wg',(-1.62,2.84,1.75),(1.38,.03,.83),mat('wgm','#123042',rough=.08,coat=1),.004)
        for i in range(3): boxo('mon',(-2.05+.43*i,2.82,1.66),(.34,.01,.22),mat('scr2','#8fd0f0',emit=1.8,emitcol='#7cc8f0'),.004)
        cp=mat('cpan','#ffffff',emit=5,emitcol='#f4faff')
        for x in(-1.2,0,1.2):
            for y in(-1.8,.2,2.0): boxo('lp',(x,y,3.35),(.55,1.1,.03),cp,.005)
        obj('ceil',[(-5,-5,3.4),(-5,5,3.4),(5,5,3.4),(5,-5,3.4)],[[0,1,2,3]],mat('ceil','#e4ecf1',rough=.8))
        s.y0=1.15; s.z0=1.16; gantry(s.y0,s.z0); s.t=empty('tb'); cw=mat('couch','#f3f5f6',rough=.3,coat=.3); pad=mat('padm','#4a6b80',rough=.6)
        x=np.linspace(-.235,.235,17); zc=.055*(x/.235)**2; Y=(-1.05,1.05); V=[(a,y,z) for y in Y for a,z in zip(x,zc)]; V+=[(a,y,z-.035-.02*(1-(a/.235)**2)) for y in Y for a,z in zip(x,zc)]; n=17; F=[[i,i+1,n+i+1,n+i] for i in range(n-1)]+[[2*n+i,3*n+i,3*n+i+1,2*n+i+1] for i in range(n-1)]+[[i,2*n+i,2*n+i+1,i+1] for i in range(n-1)]+[[n+i,n+i+1,3*n+i+1,3*n+i] for i in range(n-1)]+[[0,n,3*n,2*n],[n-1,3*n-1,4*n-1,2*n-1]]; o=obj('cb',V,F,cw,s.t,smooth=False); o.location=(0,0,-.005)
        boxo('pdm',(0,-.02,.012),(.36,1.98,.03),pad,.012,s.t); boxo('ped',(0,-1.35,.47),(.44,1.5,.86),cw,.06); boxo('ped2',(0,-1.35,.91),(.36,1.9,.06),mat('ctg2','#aebbc4',rough=.4),.02)
        s.m=obj('mum',*LP('mummy'),wrapmat(),s.t); s.m.matrix_local=Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,.158),(0,0,0,1)))
        area((1.6,-1.6,3.0),(0,-.2,1.05),38,1.2,'#fffaf2'); area((-1.9,-.8,2.6),(0,0,1.1),16,1.,'#cfe6ff'); s.bl=area((0,1.15,1.50),(0,.8,1.0),3.2,.3,'#8fdcff')
        lz=mat('las','#ff2a20',emit=14,emitcol='#ff2010'); s.lz=lz
    def frame(s,t):
        y=lerp(-.72,-.02,ease(t,26.3,30.9)); s.t.location=(0,y,.99); a=ease(t,26.7,30.3); b=ease(t,28.9,30.5); L=lerpv([.92,-1.55,1.98],[.50,-.42,1.62],a); T=lerpv([-.02,.42,1.06],[0,.85,1.14],a); L=lerpv(L,[.05,.30,1.45],b); T=lerpv(T,[0,1.25,1.17],b); look(s.c,L,T,lens=lerp(33,30,a)); hd=Vector((0,y+.80,1.15)); s.c.data.dof.focus_distance=max(.35,(hd-s.c.location).length); s.c.data.dof.aperture_fstop=3.5
class S10(XB):
    exp=.1; tb=40
    def build(s):
        s.navy('#0c3560','#02070f'); full=LP('full'); r=s.r; keys=[k for k in full if k[0]=='b']; s.sk=[(np.asarray(full[k][0],float),np.asarray(full[k][1])) for k in keys]; s.bn=xray('xbone','#9fd4ff',.9,.045,1.8,.52); obj('skull',*mergeparts(full,keys),s.bn,r)
        mv,mf=LP('mummy'); mv=np.asarray(mv,float); s.mm=(mv,mf); s.sh=xray('xshell','#d9b98a',.8,.008,3.2,.32); keep=(mv[mf][:,:,2].min(1)>.42); obj('shell',mv,mf[keep],s.sh,r); d=LP('torso'); s.b2=xray('xb2','#8ccaff',.7,.04,1.8,.42)
        for k in('ribs','spine','gird','cart','humR','humL'): obj('t_'+k,*d[k],s.b2,r)
        rv,rf=LP('resin'); s.rs=(np.asarray(rv,float),rf); s.rm=xray('xres','#6f9cc4',.7,.16,1.3,.35); obj('resin',rv,rf,s.rm,r)
        s.stm=s.wood(); s.st=stick(s.stm,.0027,r); s.hl=xray('xhl','#ff8a12',.8,0,1.0,.5); s.halo=stick(s.hl,.0056,r)
        s.cb=mat('ctbone','#ffffff',emit=1.5,emitcol='#eaf6ff'); s.cr=mat('ctres','#000000',emit=.42,emitcol='#8fb4d4',spec=0); s.cw=mat('ctwrap','#000000',emit=.28,emitcol='#d8bd92',spec=0); s.pl=xray('xplane','#4fc0ff',.8,.10,1,0); s.ln=mat('xline','#7fdcff',emit=4,emitcol='#58ccff')
        z=(.695,.955); y=(-.205,.085); s.pr=empty('pl'); s.pr.parent=r; obj('pq',[(0,y[0],z[0]),(0,y[1],z[0]),(0,y[1],z[1]),(0,y[0],z[1])],[[0,1,2,3]],s.pl,s.pr); C=[(0,y[0],z[0]),(0,y[1],z[0]),(0,y[1],z[1]),(0,y[0],z[1])]
        for i in range(4): p=np.linspace(C[i],C[(i+1)%4],3); tube('ed',p,np.full(3,.0009),s.ln,s.pr,8)
        s.sl=[]; s.w=np.array(r.matrix_world@Vector(((STICK[0]+STICK[1])/2).tolist())); s.pt=point(s.w,.0,.01,'#ff9a30'); area(s.w+[.18,.10,.22],s.w,.9,.08,'#fff0d8')
    def wood(s):
        m=mat('stick','#e8871c',col2='#8f420c',nscale=26,rough=.45,bump=.6,bscale=500,emit=1.,contrast=(.3,.7),detail=6); g=G(m); c=g.b.inputs['Base Color'].links[0].from_socket
        for n in m.node_tree.nodes:
            if n.bl_idname=='ShaderNodeTexNoise' and n.inputs['Scale'].default_value==26: mp=g.N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(14,14,1.6); q=n.inputs['Vector'].links[0].from_socket; g.L(q,mp.inputs[0]); g.L(mp.outputs[0],n.inputs['Vector'])
        g.L(c,g.b.inputs['Emission Color']); return m
    def cut(s,x,k):
        for o in s.sl: me=o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
        s.sl=[]
        if k<=0: return
        def cap(g,m,dx):
            for q in polys(g):
                q=q.simplify(.00015); 
                if q.is_empty or q.geom_type!='Polygon' or q.area<2e-7: continue
                try: v,f=trimesh.creation.triangulate_polygon(q,engine='earcut')
                except Exception: continue
                s.sl.append(obj('c',np.c_[np.full(len(v),x+dx),v],f,m,s.r,smooth=False))
        bone=unary_union([slice_x(v,f,x) for v,f in s.sk if v[:,0].min()<x<v[:,0].max()]); mv,mf=s.mm; keep=mv[mf][:,:,2].min(1)>.66; h=slice_x(mv,mf[keep],x); h=max(polys(h),key=lambda q:q.area) if polys(h) else None
        res=slice_x(*s.rs,x) if s.rs[0][:,0].min()<x<s.rs[0][:,0].max() else Polygon()
        cap(bone,s.cb,.0003); cap(res.difference(bone.buffer(.0004)),s.cr,.0002)
        if h is not None: h=Polygon(h.exterior); cap(h.difference(h.buffer(-.0045)),s.cw,.0001)
    def frame(s,t):
        k=ease(t,30.25,30.6)*(1-ease(t,32.55,32.95)); x=lerp(-.080,.066,ease(t,30.35,32.85)); s.pr.location=(x,0,0); s.cut(x,k if k>.45 else 0)
        for o in s.pr.children: o.hide_render=k<.03
        xs(s.pl,base=.10*k,strength=.8); s.ln.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=4*k
        for m,e in((s.cb,1.7),(s.cr,.62),(s.cw,.5)): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=e*k
        hit=31.62; h=ease(t,hit,hit+.12); fl=math.exp(-max(0,t-hit)*3.2)*h; pu=.5+.5*math.sin((t-hit)*5.5); s.st.hide_render=h<=0; s.halo.hide_render=h<=0; s.stm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=(.55+2.6*fl+.18*pu)*h; xs(s.hl,strength=.9+2*fl,op=(.22+.5*fl+.10*pu)*h*(1-.5*ease(t,33.5,35.5))); s.pt.data.energy=.05*h
        dim=ease(t,32.7,33.8); xs(s.bn,strength=.9-.36*dim-.25*(k>0)*ease(t,30.3,30.8)*(1-dim),op=.55-.12*dim); xs(s.rm,strength=.7,base=.16*(1-.3*dim))
        a=ease(t,30.1,31.6); b=ease(t,31.5,33.6); c=ease(t,33.2,35.9); L=lerpv([.34,.02,1.52],[.80,.62,1.42],a); T=lerpv([0,.70,1.03],[0,.832,1.045],a); L=lerpv(L,[.60,1.10,1.38],b); T=lerpv(T,[.012,.846,1.028],b); L=lerpv(L,[.345,.845,1.13],c); T=lerpv(T,s.w+[0,-.004,.004],c); lookup(s.c,L,T,(0,0,1),lerp(60,72,c))
class S12:
    exp=.5; tb=24
    def build(s):
        reset(); world('#0d0a08','#1a130c','#ffcf96',.05); s.fl=chamber(.55); 
        for l in [o for o in lib.S.collection.objects if o.type=='LIGHT' and o.data.type=='AREA']: l.data.energy*=.05
        for f,l in s.fl: f.hide_render=True; l.hide_render=True
        table(); s.c=camera(); s.c.data.dof.use_dof=True; r=supine_root(1.05); s.r=r; s.wm=wrapmat(True,True); s.m=obj('mum',*LP('mummy'),s.wm,r); full=LP('full'); keys=[k for k in full if k[0]=='b']; s.bn=xray('xbone','#8ccaff',.55,.03,1.9,.45); s.sk=obj('skull',*mergeparts(full,keys),s.bn,r); s.rm=xray('xres','#c98a3c',.4,.12,1.3,.3); s.rs=obj('resin',*LP('resin'),s.rm,r); s.stm=mat('stick','#ffb54a',emit=2.,emitcol='#ff9a26'); s.st=stick(s.stm,.0027,r); s.hl=xray('xhl','#ffa030',1.6,0,1.,.5); s.ho=stick(s.hl,.0075,r); s.w=np.array(r.matrix_world@Vector(((STICK[0]+STICK[1])/2).tolist())); s.pt=point(s.w,.12,.01,'#ff9a30')
        l=bpy.data.lights.new('sun','SPOT'); l.energy=520; l.spot_size=math.radians(24); l.spot_blend=.35; l.shadow_soft_size=.05; l.color=srgb('#ffdca6'); s.sun=bpy.data.objects.new('sun',l); lib.S.collection.objects.link(s.sun)
        area((-1.2,2.4,2.9),(0,.5,1.),9,1.2,'#6f9cff'); area((1.8,-1.4,2.2),(0,.2,1.),4,1.,'#ffb878')
        n=48; a=np.linspace(0,2*np.pi,n,endpoint=False); s.shm=xray('xshaft','#ffd9a0',.35,.0,1,0); s.shm.node_tree.nodes; V=[(.04*math.cos(q),.04*math.sin(q),0) for q in a]+[(.62*math.cos(q),.62*math.sin(q),-3.2) for q in a]; s.sf=obj('shaft',V,[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)],s.shaftmat())
        rng=np.random.default_rng(4); P=rng.uniform((-1.2,-.9,.95),(1.0,1.6,2.4),(260,3)); s.P=P; s.ph=rng.random((260,3)); dm=mat('dustm','#ffe2b0',emit=1.2,emitcol='#ffd9a0'); s.d=[]; 
        import itertools; ico=trimesh.creation.icosphere(1,.0016); s.iv,s.if_=ico.vertices,ico.faces; s.dm=dm; s.do=None
    def shaftmat(s):
        m=bpy.data.materials.new('shaft'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); N=nt.nodes.new; L=nt.links.new; o=N('ShaderNodeOutputMaterial'); lw=N('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5; p=N('ShaderNodeMath'); p.operation='SUBTRACT'; p.inputs[0].default_value=1; L(lw.outputs['Facing'],p.inputs[1]); q=N('ShaderNodeMath'); q.operation='POWER'; q.inputs[1].default_value=2.5; L(p.outputs[0],q.inputs[0]); tc=N('ShaderNodeTexCoord'); sx=N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'],sx.inputs[0]); mr=N('ShaderNodeMapRange'); mr.inputs[1].default_value=-3.; mr.inputs[2].default_value=-.2; mr.inputs[3].default_value=.02; mr.inputs[4].default_value=.15; L(sx.outputs['Z'],mr.inputs[0]); z=N('ShaderNodeMath'); z.operation='MULTIPLY'; L(q.outputs[0],z.inputs[0]); L(mr.outputs[0],z.inputs[1]); e=N('ShaderNodeEmission'); e.inputs[0].default_value=(*srgb('#ffd9a0'),1); e.inputs[1].default_value=1.; t=N('ShaderNodeBsdfTransparent'); mx=N('ShaderNodeMixShader'); L(z.outputs[0],mx.inputs[0]); L(t.outputs[0],mx.inputs[1]); L(e.outputs[0],mx.inputs[2]); L(mx.outputs[0],o.inputs[0]); return m
    def frame(s,t):
        g=1-.0*ease(t,37.,37.9); setv(s.wm,'ghost',1-.15*ease(t,36.2,37.4)); setv(s.wm,'dust',.62*ease(t,35.7,37.7)); xs(s.bn,strength=.55-.25*ease(t,35.8,37.2)); xs(s.hl,strength=1.2+1.8*ease(t,35.8,37.),op=.25+.4*ease(t,35.8,37.)); f=ease(t,35.6,37.9); 
        ph=(t-35.62)*1.25; ang=-1+2*(ph%1); fade=min(1,(1-abs(ang))*5); src=np.array([-.25,.35+ang*1.9,3.35]); tg=np.array([.02,.45-ang*.35,1.0]); s.sun.location=src; q=Vector((tg-src).tolist()).to_track_quat('-Z','Y'); s.sun.rotation_euler=q.to_euler(); s.sun.data.energy=520*fade; s.sf.matrix_world=Matrix.Translation(src.tolist())@q.to_matrix().to_4x4(); s.sf.hide_render=fade<.05
        if s.do: me=s.do.data; bpy.data.objects.remove(s.do); bpy.data.meshes.remove(me)
        P=s.P+np.c_[np.sin(t*1.7+s.ph[:,0]*6)*.05,np.cos(t*1.3+s.ph[:,1]*6)*.05,-((t-35)*.25+s.ph[:,2])%.4]; V=(P[:,None]+s.iv[None]*(.5+s.ph[:,:1,None])).reshape(-1,3); F=(s.if_[None]+(np.arange(len(P))*len(s.iv))[:,None,None]).reshape(-1,3); s.do=obj('dst',V,F,s.dm)
        s.stm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=2.2+.6*math.sin(t*5.5)
        a=eout(t,35.6,37.95); a=ease(t,35.5,38.1); L=lerpv(s.w+[.33,.0,.15],[1.36,-.20,1.98],a); T=lerpv(s.w+[-.01,-.004,.004],[-.02,.58,1.02],a); look(s.c,L,T,lens=lerp(72,40,a)); s.c.data.dof.focus_distance=(Vector((0,.8,1.1))-s.c.location).length; s.c.data.dof.aperture_fstop=lerp(8,3.5,a)
SH={'S8':(S8,21.30,26.70),'S9':(S9,26.55,30.35),'S10':(S10,30.15,35.75),'S12':(S12,35.55,37.95)}
_setup=lib.setup
def setup(*a,**k): _setup(*a,**k); lib.S.cycles.transparent_max_bounces=32
shots.setup=setup
if __name__=='__main__': main(SH)
