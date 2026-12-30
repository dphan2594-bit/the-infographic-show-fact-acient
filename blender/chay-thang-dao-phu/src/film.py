# every shot: act() is pure motion (used by the cloth simulation and the renderer), build()/frame() draw it
import sys,os,time
from acting import *
FPS=24
def wbox(x0,y0,z0,x1,y1,z1): return [x0*10,z0*10,-y1*10,x1*10,z1*10,-y0*10]
def wp(r,T,p):
    """point given in the character's own frame (x left, -y front, z up from soles) -> world"""
    q=w2m((p[0],p[1],p[2]+r.floor)); return m2w(T[:3,:3]@q+T[:3,3])
def wd(T,d): return Zm@(T[:3,:3]@w2d(d))
SHOTS={}
def shot(a,b,pre=0,post=0):
    """pre/post: extra frames rendered on each side for a dissolve"""
    def f(c): c.t0=a; c.t1=b; c.f0=round(a*FPS); c.f1=round(b*FPS); c.pre=pre; c.post=post; SHOTS[c.__name__]=c; return c
    return f
def lerp3(a,b,u): return np.asarray(a,float)*(1-u)+np.asarray(b,float)*u
def ev_(f,m,hp): return np.eye(3) if f is None else (f(m,hp) if callable(f) else f)
def mixP(A,B,u):
    """cross-fade of two poses"""
    if u<=0: return A
    if u>=1: return B
    return {b:(lambda m,hp,a=A.get(b),c=B.get(b): qslerp(ev_(a,m,hp),ev_(c,m,hp),u)) for b in set(A)|set(B)}
def mixT(A,B,u):
    if u<=0: return A
    if u>=1: return B
    T=np.eye(4); T[:3,:3]=qslerp(A[:3,:3],B[:3,:3],u); T[:3,3]=A[:3,3]*(1-u)+B[:3,3]*u; return T
def lerp(a,b,u): return a+(b-a)*u
def stand(r,x,y,deg,t=0,low=.02,spread=.15,z=0,seed=0,arms='LR'):
    """standing on both feet, arms hanging"""
    P={}; T=r.root(x,y,deg,z-low); T0=r.root(x,y,deg,z)
    for h,sg in(('L',1),('R',-1)): r.legik(P,h,wp(r,T0,(sg*spread,-.02,.085)),pole=wd(T0,(sg*.25,-1,0)),foot=wd(T0,(sg*.35,-1,0)))
    r.idle(P,t,seed,.8); r.relaxed(P,arms); return P,T
HI='#19d3c5'   # colour of the half-second highlight
def glow(names,k):
    """tints materials toward the highlight colour (k 0..1)"""
    from sets import MATS,srgb
    for n in names:
        if n in MATS: b=MATS[n].node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(*srgb(HI),1); b.inputs['Emission Strength'].default_value=.75*k
def pulse(t,a,d=.62): u=lin(t,a,a+d); return sin(pi*min(1,u*1.15))**.7 if 0<u<.87 else 0.
class Base:
    cast=(); look='noon'; cov=.5; seed=1; exp=0.; opts={}; az=None; el=None; res=(720,1280); simof=None
    def __init__(s): s.R={w:Rig(w.split('#')[0]) for w in s.cast}
    def frame(s,t): s.anim(t); return s.cam(t)
    def anim(s,t): pass
    def bone(s,w,t,b,p=None): 
        r=s.R[w]; P,T=s.act(w,t)[:2]; M=fk(r.sk,P,T); return m2w(pt(M,b,r.h[b] if p is None else p))
def hoe_on_shoulder(r,P,T,t,h='R'):
    sg=-1 if h=='R' else 1; G=wp(r,T,(sg*.24,-.30,1.20)); S_=wp(r,T,(sg*.27,.05,1.50)); d=S_-G; d/=np.linalg.norm(d); r.grip(P,h,G,d,roll=0,pole=wd(T,(sg*.6,.2,-1))); return G,d
def hem(r,P,T,t,ph=0):
    """both fists holding the coat up at the hips"""
    for h,sg in(('L',1),('R',-1)): r.grip(P,h,wp(r,T,(sg*.30,-.30,.86+.03*sin(t*17+ph))),wd(T,(sg*.2,-.9,.35)),0,pole=wd(T,(sg*1.,.5,-.3)))
def hemgrab(r): return [((sg*1.35,-2.6,1.9),.75,(lambda M,h=h:(pt(M,'finger3-2.'+h,r.h['finger3-2.'+h])+pt(M,'wrist.'+h,r.h['wrist.'+h]))/2)) for h,sg in(('L',1),('R',-1))]

# ================================================================== the story as people tell it (golden light)
class Race(Base):
    look='gold'; cov=.50; seed=2; cast=('salih','ke'); V=4.3
    def runS(s,t,y,x=0,ph=0,rate=.98,look=None,m=(0,0,0),fc=None,hold=True):
        r=s.R['salih']; P,T=runner(r,'run',t,x,y,180,ph,rate,lean=8); 
        if hold: hem(r,P,T,t)
        if look is not None: r.look(P,look,.95)
        else: r.look(P,(x,y+6,1.5),.8)
        P['jaw']=jawrot(m if m[0]>.1 else (.35+.2*sin(t*8),0,0)); return P,T,(fc or face(t,3,inner=.8,brow=.3,wide=.6,m=m if m[0]>.1 else (.4,.1,.2)))
    def runK(s,t,y,x=0,ph=.45,rate=1.,look=None,m=(0,0,0),fc=None):
        r=s.R['ke']; P,T=runner(r,'run',t,x,y,180,ph,rate,lean=5); s.hoe=hoe_on_shoulder(r,P,T,t); r.look(P,(x,y+6,1.55) if look is None else look,.9); P['jaw']=jawrot(m); return P,T,(fc or face(t,8,brow=.1,m=m))
    def optsfor(s,w): return dict(wind=lambda f:(5*sin(f*.3),0,18),drag=1.8,grab=hemgrab(s.R[w]) if w=='salih' else ())
    def put_hoe(s,w,t): s.act(w,t); G,d=s.hoe; s.hoeobj(G,d)
    def mkhoe(s):
        from sets import bx,empty,m_wood,mat,obj,MB,lathe_; e=empty('hoe'); lathe_('hp',[(0,-.55),(.017,-.55),(.019,0),(.017,.92),(0,.92)],m_wood('hoew','#a67642','#6e4a26',9),14,(0,0,0),e); st=mat('steel','#8f979d',col2='#5d646a',nscale=14,rough=.35,metal=.9); b=MB(); b.add([(-.085,.0,.86),(.085,.0,.86),(.115,-.27,.80),(-.115,-.27,.80),(-.085,.0,.875),(.085,.0,.875),(.115,-.275,.806),(-.115,-.275,.806)],[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]); o=bx_(b,'hh',[st]); o.parent=e; lathe_('hc',[(.0,.82),(.034,.82),(.036,.92),(0,.93)],st,14,(0,0,0),e); s.he=e
    def hoeobj(s,G,d,face_=(0,1,0)):
        from mathutils import Matrix,Vector
        d=np.asarray(d)/np.linalg.norm(d); f=np.asarray(face_,float); f=f-(f@d)*d; f/=np.linalg.norm(f); x=np.cross(-f,d); M=Matrix(((x[0],-f[0],d[0],G[0]),(x[1],-f[1],d[1],G[1]),(x[2],-f[2],d[2],G[2]),(0,0,0,1))); s.he.matrix_world=M
def bx_(b,n,m):
    from sets import put; return put(b.mesh(n,m,False),(0,0,0))

def hand_on(s,P,r,T,h,W,fdir,u,pole=(-.6,.3,-1)): r.armfwd(P,h,W,fdir,(0,.1,-1),pole=wd(T,pole),cv=20,u=u)
@shot(0,2.62)
class A01(Race):
    """he runs, the gardener catches him by the shoulder"""
    az=148; el=36; D0=.58
    def y(s,t): return -4.+s.V*t
    def gap(s,t): return s.D0+1.75*(1-ease(t,.25,1.62))
    def kx(s,t): return .44-.06*ease(t,.4,1.5)
    def act(s,w,t):
        y=s.y(t); xs=-.24+.03*sin(t*2)
        if w=='salih':
            u=ease(t,1.60,1.86); lk=lerp3((-.05,y+3.0,1.55),(.30,y-.12,1.50),u); m=(.62*ease(t,1.72,1.95)+.12,0,.25)
            P,T,e=s.runS(t,y,x=xs,look=lk,fc=face(t,3,inner=.9,brow=.35+.5*u,wide=.7+.3*u,m=m,blink_=t<1.5)); P['jaw']=jawrot(m); r=s.R[w]; o=P.get('head'); return P,T,e
        r=s.R['ke']; yk=y-s.gap(t); P,T,e=s.runK(t,yk,x=s.kx(t),look=lerp3((-.1,y+3,1.5),(-.1,y+3.2,1.5),0),fc=face(t,8,brow=.15+.45*ease(t,1.75,2.0),smile=.65*ease(t,1.75,2.05)))
        u=ease(t,1.22,1.64)
        if u>0:
            sh=s.shoulder(t); W=sh+np.array([.10,-.10,.125+.16*(1-u)]); r.armfwd(P,'L',W,wd(T,(.55,-1,-.10)),(0,.1,-1),pole=wd(T,(.8,.2,-.7)),cv=20,th=(6,8,8),u=u)
        return P,T,e
    def shoulder(s,t):
        r=s.R['salih']; P,T=s.act('salih',t)[:2]; M=fk(r.sk,P,T); return m2w(pt(M,'upperarm01.R',r.h['upperarm01.R']))
    def build(s):
        from places import garden,palace; garden('gold',near=(-9,20),dens=.9,beyond=False,gate=False,wall=False); palace(-13.5); s.mkhoe()
    def anim(s,t): s.put_hoe('ke',t); glow(('hoew','steel'),pulse(t,.48))
    def cam(s,t): y=s.y(t); return (mono(t,[(0,-.30),(1.0,-.22),(1.7,-.10),(2.62,-.09)]),y+mono(t,[(0,3.35),(.9,3.10),(1.66,2.36),(1.95,2.26),(2.62,2.22)]),mono(t,[(0,1.05),(1.0,1.22),(1.7,1.50),(2.62,1.50)])),(mono(t,[(0,.06),(1.0,.06),(1.7,.02),(2.62,.02)]),y-.6,mono(t,[(0,1.12),(1.0,1.18),(1.7,1.30),(2.62,1.30)])),mono(t,[(0,3),(1.7,-1.5),(2.62,-1.5)]),33
@shot(2.62,5.95)
class A02(Race):
    """at work in the bed; then his shadow on the wall shows the other job"""
    cast=('ke',); C=(1.15,18.); az=-43; el=11; WY=19.75
    def hoeat(s,r,T,t):
        # hoe: raised, strike, rest upright in right hand
        up=(wp(r,T,(-.14,-.42,1.42)),np.array([.15,-.45,1.])); dn=(wp(r,T,(-.10,-.55,.93)),np.array([.05,-.86,-.55])); rs=(wp(r,T,(-.46,-.30,1.10)),np.array([-.06,-.02,1.]))
        u=1-ease(t,.0,.26)**1.5; G=lerp3(dn[0],up[0],u); d=lerp3(dn[1],up[1],u); v=ease(t,.48,.95); G=lerp3(G,rs[0],v); d=lerp3(d,rs[1],v); return G,wd(T,d/np.linalg.norm(d))
    def act(s,w,t):
        r=s.R['ke']; P={}; tu=ease(t,.66,1.06); dg=62-70*tu; T=r.root(*s.C,dg); hp_=.05*bump(t,.66,1.06); ln=key(t,[(0,4),(.26,34),(.55,42),(.88,14),(1.10,2),(3.4,2.5)]); r.spine(P,ln,0,-10*ease(t,.8,1.1)); pel=key(t,[(0,.91),(.26,.84),(.6,.72),(.98,.90),(3.4,.905)]); T[1,3]-=(r.hipz-pel)*10
        for h,sg in(('L',1),('R',-1)): r.legik(P,h,wp(r,r.root(*s.C,dg),(sg*.17,-.18*sg*(1-.8*tu),.085+hp_*(1 if sg>0 else .5))),pole=wd(T,(sg*.3,-1,0)),foot=wd(T,(sg*.3,-1,0)))
        G,d=s.hoeat(r,T,t); up2=ease(t,1.98,2.32); G=lerp3(G,wp(r,T,(-.50,-.26,1.46)),up2); s.hoe=(G,d); r.grip(P,'R',G,d,roll=0,pole=wd(T,(-.9,.2,-.8)))
        hd=ease(t,.36,.55); up=ease(t,.68,1.0); g0=G-d*.38*(1-hd); grd=wp(r,T,(.18,-.62,.30)); shw=lerp3(wp(r,T,(.22,-.40,1.28+.015*sin(t*4))),wp(r,T,(.20,-.36,.98)),ease(t,1.95,2.3)); L=lerp3(lerp3(G+d*.34,grd,hd),shw,up); s.rad=L
        r.grip(P,'L',L,lerp3(wd(T,(.1,-.5,.8)),wd(T,(-.10,-.15,1.)),up),roll=0,pole=wd(T,(.9,.2,-.8)))
        lens=(-.3,14.2,1.55); a=ease(t,2.18,2.45); r.look(P,lerp3(lerp3((s.C[0]+.7,s.C[1],.2),lens,ease(t,.58,.92)),(-1.2,14.6,1.75),a),.85,tilt=5*ease(t,1.0,1.3)-9*a,eyes=lerp3(lens,(s.C[0]+2.2,s.WY,1.5),bump(t,2.45,3.1)) if t>1 else None); e=face(t,9,brow=.6*ease(t,.9,1.2)+.35*a,smile=.75*ease(t,.9,1.4)*(1-.55*a),outer=.3+.4*a,squint=.25*a); return P,T,e
    def hoeobj(s,G,d,face_=(1,0,0)): Race.hoeobj(s,G,d,(1.,.3,0))
    opts={'ke':dict(wind=lambda f:(5*sin(f*.2),0,3))}
    def build(s):
        from places import garden,put,radish; from props import gwall,sword,kids; garden('gold',near=(6,17.0),dens=1.,beyond=False,gate=False,wall=False,sides=(1,)); gwall(s.WY,-3.2,9.0,3.1); s.mkhoe(); s.ro=put(radish(True,5),(0,0,0),0,1.5); s.sw=sword(1.18,.15); s.swk=kids(s.sw); s.hok=kids(s.he)
        for o in s.swk: o.visible_camera=False; o.visible_glossy=False; o.visible_diffuse=False
    def anim(s,t):
        from props import matrix; s.put_hoe('ke',t); up=ease(t,.5,.98); s.ro.location=tuple(s.rad+np.array([0,0,-.01])) if t>.46 else (0,0,-9); s.ro.rotation_euler=(.12*sin(t*6)*(1-up)+.1,.12,t*1.2 if t<1 else 1.2)
        q=back(t,2.04,2.36,2.2); on=t>2.04
        for o in s.hok: o.visible_shadow=not on
        k=max(.01,q); M=matrix(s.hoe[0],(-.16,.0,1.),(.65,.76,0))
        from mathutils import Matrix
        s.sw.matrix_world=M@Matrix.Diagonal((k,k,k,1))
        for o in s.swk: o.hide_render=not on
        glow(('radm','radleaf'),pulse(t,.98,.6)*.5)
    def cam(s,t): k=.02*exp(-abs(t-.27)*14); return mono(t,[(0,(-.75,15.15,1.10+k)),(.95,(-.36,15.62,1.46)),(1.75,(-.30,15.60,1.47)),(2.30,(1.78,13.62,1.56)),(3.33,(1.80,13.56,1.56))]),mono(t,[(0,(.85,18.,1.02)),(.95,(1.05,18.,1.30)),(1.75,(1.06,18.,1.30)),(2.30,(1.72,19.,1.44)),(3.33,(1.73,19.,1.44))]),mono(t,[(0,-2.5),(.95,1),(2.3,0),(3.33,0)]),mono(t,[(0,35),(.95,36),(3.33,36)])
@shot(5.95,10.40,0,3)
class A03(Race):
    """both on the run: question and answer"""
    az=146; el=36
    def y(s,t): return 1.5+s.V*t
    def ys(s,t): q=max(0,t-3.62); return s.y(t)+3.1*q*q*(q<9)
    def act(s,w,t):
        y=s.y(t); g=s.t0+t
        if w=='ke':
            r=s.R['ke']; yk=y-1.30+1.10*ease(t,1.25,1.72); m=talk(g,[2]); lens=(-.15,y+2.2,1.55); P,T,e=s.runK(t,yk,x=.52,look=lerp3(lens,(-.25,s.ys(t)+.35,1.55),bump(t,2.2,3.3)*.6),m=m,fc=face(t,8,brow=.2+.4*ease(t,1.7,1.95)-.35*ease(t,3.15,3.4),smile=.35+.35*ease(t,1.7,2.2),outer=.2,squint=.35*ease(t,3.15,3.4),m=m)); u=ease(t,2.20,2.52)*(1-ease(t,3.05,3.35)); s.ru=ease(t,2.20,2.52)
            q=lerp3(wp(r,T,(.20,-.24,1.02)),wp(r,T,(.26,-.40,1.44)),u); r.grip(P,'L',q,wd(T,(-.1,-.1,1.)),0,pole=wd(T,(.9,.2,-.8)),u=ease(t,1.75,2.1)); s.rad=q
            v=ease(t,3.20,3.46)
            if v>0: G,d=s.hoe; G2=wp(r,T,(-.30,-.36,1.42)); d2=wd(T,(-.12,-.06,1.)); G=lerp3(G,G2,v); d=lerp3(d,d2,v); d/=np.linalg.norm(d); s.hoe=(G,d); r.grip(P,'R',G,d,0,pole=wd(T,(-.9,.2,-.6)))
            return P,T,e
        m=talk(g,[1]); hr=ease(t,3.46,3.62); lk=lerp3(lerp3((-.2,y+2.4,1.5),(.60,y-1.0,1.70),ease(t,.0,.22)),(.62,y-.1,1.60),ease(t,1.3,1.6)); lk=lerp3(lk,(-.6,s.ys(t)+5,1.4),hr); return s.runS(t*1.+.0,s.ys(t),x=-.22-.62*ease(t,3.62,4.2),look=lk,m=m,rate=.98+.0*hr,fc=face(t,3,brow=.9*ease(t,.1,.3),inner=.3+.6*ease(t,3.3,3.5),wide=.45+.55*ease(t,3.3,3.5),outer=.4,m=m if t<2 else (.75*ease(t,3.35,3.55),0,.3),blink_=t<3))
    def build(s):
        from places import garden,palace,put,radish; garden('gold',near=(-7,25),dens=1.,beyond=False,gate=False,wall=False); palace(-13); s.mkhoe(); s.ro=put(radish(True,5),(0,0,-9),0,1.45)
    def anim(s,t):
        s.put_hoe('ke',t); s.ro.location=tuple(s.rad+[0,0,-.01]) if t>1.75 else (0,0,-9); s.ro.rotation_euler=(.1,.1,t*1.); glow(('hoew','steel'),max(pulse(t,.86),pulse(t,3.22)))
    def cam(s,t): y=s.y(t); return (mono(t,[(0,-.62),(1.1,-.56),(1.75,-.04),(3.2,.0),(3.7,.22),(4.45,.24)]),y+mono(t,[(0,2.62),(1.1,2.52),(1.75,2.42),(3.2,2.38),(3.75,2.62),(4.45,2.70)]),mono(t,[(0,1.5),(4.45,1.5)])),(mono(t,[(0,.10),(1.1,.08),(1.75,.20),(3.2,.24),(3.75,.62),(4.45,.62)]),y-.35,mono(t,[(0,1.36),(1.1,1.38),(1.75,1.38),(4.45,1.36)])),mono(t,[(0,2),(1.1,1.5),(1.75,-1.5),(4.45,-1.)]),36
@shot(10.40,15.95,3,0)
class A04(Base):
    """over the palace garden, down to the sultan: he throws the vizier out, then gives him one chance"""
    look='gold'; cov=.5; seed=2; cast=('mahmud','salih'); az=140; el=40; DY=-10.6; SP=(.62,-8.55)
    def act(s,w,t):
        r=s.R[w]
        if w=='mahmud':
            P,T=r.seat(0,s.DY,180,.60,4+1.*sin(t*1.7),spread=.17,feet=.46); k=back(t,2.72,3.0,1.6); n=ease(t,3.85,4.1); o=back(t,4.32,4.62,1.8)
            r.armfwd(P,'L',np.array([-.21,s.DY+.36,.865]),(.2,1,-.12),(0,-.1,-1),pole=(-1.,-.4,-.4),cv=22)
            lap=np.array([.21,s.DY+.36,.865]); out=wp(r,T,(-.60,-.30,1.32)); one=wp(r,T,(-.25,-.44,1.37))
            # point aside, then a single raised finger
            a=lerp3(lap,out,k*(1-n)); a=lerp3(a,one,o); fd=lerp3(lerp3((-.2,1,-.12),wd(T,(-1.,-.35,.10)),k*(1-n)),wd(T,(.05,-.15,1)),o); pd=lerp3(lerp3((0,-.1,-1),wd(T,(0,-.1,-1)),k*(1-n)),wd(T,(.15,-1,.1)),o); f=max(k*(1-n),o); r.armfwd(P,'R',a,fd,pd,pole=(.9,-.3,-.7),cv=(18-12*f,18+48*f,20+50*f,22+50*f),th=(10+16*f,10+28*f,10+28*f))
            r.look(P,lerp3(lerp3((s.SP[0],s.SP[1],1.62),(s.SP[0]-.2,s.SP[1],1.6),k),(.05,-6.8,1.6),o),.85,nod=6*bump(t,2.7,3.05)-3*o,tilt=5*o); return P,T,face(t,4,brow=-.55*k*(1-n)+.75*o,squint=.25*k*(1-n),sad=.35*k*(1-n),smile=.55*o,outer=.5*o,m=(.35*bump(t,2.74,3.1),0,0))
        u=ease(t,3.02,3.42); dg=178*u; P,T=stand(r,*s.SP,dg,t,seed=3); up=ease(t,3.3,3.55)*(1-.4*ease(t,4.,4.4))
        for h,sg in(('L',1),('R',-1)): r.armfwd(P,h,lerp3(wp(r,T,(sg*.20,-.27,1.02)),wp(r,T,(sg*.30,-.34,1.20)),up),lerp3(wd(T,(-sg*.9,-.4,-.1)),wd(T,(sg*.35,-.6,.7)),up),lerp3(wd(T,(0,1,0)),wd(T,(0,-.55,.7)),up),pole=wd(T,(sg*.8,.4,-1)),cv=18)
        r.look(P,lerp3((0,s.DY,1.55),(.35,-5.6,1.58),u),.85,tilt=-5*up); return P,T,face(t,3,inner=.9*up,brow=.6*up,wide=.8*up,sad=.45*up,m=(.4*up,0,.1))
    def optsfor(s,w): return dict(boxes=[wbox(-1.25,s.DY-.75,0,1.25,s.DY+.30,.60),wbox(-1.5,s.DY-1.,0,1.5,s.DY+.62,.20)],ground=0.) if w=='mahmud' else dict(ground=0.)
    def build(s):
        from places import garden,palace,rug,trellis; from props import divan; garden('gold',near=(-9,30),dens=.8,beyond=False,gate=False,wall=False); palace(-13.5); divan(0,s.DY-.04,math_r(180)); rug(0,-8.3,3.0,4.4,z=.05); s.fl=None
        from sets import area; area((-1.6,-6.,3.),(.2,-10,1.2),110,1.6,'#fff0d8')
    def anim(s,t): glow(('gold_s',),.6*pulse(t,1.85,.55))
    def cam(s,t): return mono(t,[(0,(5.6,12.,12.5)),(.75,(3.6,7.,10.2)),(1.95,(-.64,-5.80,1.86)),(2.75,(-.64,-5.75,1.84)),(3.25,(-.10,-6.02,1.66)),(4.15,(-.04,-6.02,1.64)),(4.62,(-.36,-8.75,1.52)),(5.55,(-.34,-8.80,1.52))]),mono(t,[(0,(.6,-14.,6.2)),(.75,(.3,-13.,5.)),(1.95,(.22,-10.4,1.42)),(2.75,(.24,-10.4,1.40)),(3.25,(.52,-8.55,1.42)),(4.15,(.54,-8.55,1.42)),(4.62,(.03,-10.6,1.32)),(5.55,(.03,-10.6,1.32))]),mono(t,[(0,-4),(1.95,1.5),(2.75,1.5),(3.25,-1),(4.62,1.),(5.55,1)]),mono(t,[(0,30),(1.95,34),(4.15,35),(4.62,36),(5.55,36)])
@shot(15.95,18.98)
class A05(Race):
    """behind the runners, over the wall, down to the boat"""
    def y(s,t): return 32.4+s.V*t
    def act(s,w,t): return s.runS(t,s.y(t),x=-.30) if w=='salih' else s.runK(t,s.y(t)-1.35,x=.42)
    def build(s):
        from places import garden,rowboat,cushion,pierflag; garden('gold',near=(24,41),dens=.9,gate=False,pend=54.2); s.b=rowboat(); c=cushion('cu2','#b3202a',.36); c.parent=s.b; c.location=(0,0.,.27); c.rotation_euler=(0,0,.3); s.fl=pierflag(51.3,['ĐÍCH'],w=2.2,h=.80); s.mkhoe()
    def anim(s,t):
        s.put_hoe('ke',min(t,1.6)); off=t>1.45
        if off:
            for q in s.OB.values(): 
                for o in q: o.hide_render=True
        s.he.hide_render=off
        from props import kids
        for o in kids(s.he): o.hide_render=off
        s.b.location=(.10,56.9,-.93+.03*sin(t*2.2)); s.b.rotation_euler=(.02*sin(t*1.7),.035*sin(t*2.1),-.05); glow(('boatred','boatw','cush_#b3202a'),.7*pulse(t,2.05,.6))
    def cam(s,t): return mono(t,[(0,(.10,28.9,1.75)),(.55,(.10,31.0,2.25)),(1.05,(.10,38.6,5.6)),(1.55,(.02,44.6,4.7)),(2.05,(-.15,46.9,2.75)),(3.03,(-.16,47.1,2.68))]),mono(t,[(0,(.02,34,1.25)),(.55,(.02,37.5,1.55)),(1.05,(0,47.5,2.7)),(1.55,(.0,52.5,1.9)),(2.05,(.02,54.,1.55)),(3.03,(.02,54.,1.53))]),mono(t,[(0,-2.5),(1.05,2),(2.05,0),(3.03,0)]),mono(t,[(0,33),(1.05,30),(2.05,33),(3.03,33)])
@shot(18.98,20.30)
class A06(Base):
    """lose: only a shadow on the wall"""
    look='gold'; cov=.5; seed=2; cast=('salih','ke'); az=-25; el=52; WY=19.75
    def act(s,w,t):
        r=s.R[w]
        if w=='ke':
            P,T=stand(r,.55,16.9,170,t,seed=2,spread=.2); u=back(t,.18,.52,1.2); r.spine(P,-4*u); G=lerp3(wp(r,T,(-.44,-.30,1.15)),wp(r,T,(-.42,-.06,1.86)),u); d=lerp3(wd(T,(-.3,-.5,.7)),wd(T,(.35,.10,.95)),u); d/=np.linalg.norm(d); s.sg=(G,d); r.grip(P,'R',G,d,0,pole=wd(T,(-1,.3,.2))); return P,T,face(t)
        P,T=stand(r,1.72,19.36,-14,t,seed=1,spread=.17,low=.02+.13*ease(t,.42,.72)); u=ease(t,.30,.58); r.spine(P,-6+10*u,-9*u); q=.012*sin(t*46)*ease(t,.7,.9)
        for h,sg in(('L',1),('R',-1)): r.armfwd(P,h,lerp3(wp(r,T,(sg*.42,.10,1.02)),wp(r,T,(sg*.22-.10,-.34,1.50+q)),u),lerp3(wd(T,(sg*.5,-.2,-1)),wd(T,(-sg*.25,-.35,1)),u),lerp3(wd(T,(0,1,0)),wd(T,(0,-1,.1)),u),pole=wd(T,(sg*.9,.2,-.8)),cv=10,th=(2,4,4))
        r.look(P,lerp3((.6,16,1.6),(.35,19.0,2.35),ease(t,.2,.45)),.85,tilt=8*u); return P,T,face(t,3,inner=1.,brow=.6,wide=1.,sad=.5,m=(.55*u,0,.35),blink_=False)
    def optsfor(s,w): return dict(ground=0.)
    def build(s):
        from places import garden; from props import gwall,sword,kids; from sets import E_,point; garden('gold',near=(6,17.4),dens=1.,beyond=False,gate=False,wall=False,sides=()); gwall(s.WY,-6.,9.,3.6); s.sw=sword(1.25,.15); s.swk=kids(s.sw)
        for o in s.swk: o.visible_camera=False
        s.spot=(-.35,12.2,.75); point(s.spot,3000,.05,'#ffd9a0')
    def anim(s,t):
        from props import matrix; s.act('ke',t); s.sw.matrix_world=matrix(*s.sg,(0,1,0)); from sets import E_; E_.sun.data.energy=2.3
        for o in s.OB['ke']: o.visible_camera=False
    def cam(s,t): return mono(t,[(0,(.75,14.2,1.45)),(.55,(.95,14.95,1.56)),(1.32,(.96,15.0,1.56))]),mono(t,[(0,(1.0,19.4,1.66)),(.55,(1.16,19.4,1.74)),(1.32,(1.16,19.4,1.74))]),mono(t,[(0,3),(.55,-1),(1.32,-1)]),34
@shot(20.30,22.60)
class A07(Race):
    """first under the flag"""
    az=-150; el=38
    def st(s,t): return .92,1.34
    def act(s,w,t):
        r=s.R[w]; a,b=(.92,1.34) if w=='salih' else (.80,1.35); y0=46.9 if w=='salih' else 45.0; x=.10 if w=='salih' else -.72; tr=min(t,b); 
        yr=y0+s.V*min(t,a)+s.V*(.5*(tr-a)-.5*(tr-a)**2/(b-a)*.6 if t>a else 0); u=ease(t,a,b)
        if w=='salih':
            P1,T1,_=s.runS(min(t,b),yr,x=x,look=(0,yr+4,1.6)); P2,T2=stand(r,x,yr,180,t,seed=2,spread=.19); up=back(t,1.22,1.52,1.6)
            r.spine(P2,-7*up)
            for h,sg in(('L',1),('R',-1)): r.armfwd(P2,h,lerp3(wp(r,T2,(sg*.40,-.20,1.05)),wp(r,T2,(sg*.44,-.10,1.96+.03*sin(t*9))),up),lerp3(wd(T2,(sg*.3,-.8,-.3)),wd(T2,(sg*.25,-.1,1)),up),wd(T2,(0,-1,.1)),pole=wd(T2,(sg*1.,.2,-.2)),cv=(62*up+12,)*4,th=(10+20*up,30*up,30*up))
            r.look(P2,(-.1,yr+3.6,1.9),.85,nod=-6*up); m=(.75*up,0,.5*up); P=mixP(P1,P2,u); P['jaw']=jawrot(m if u>.5 else (.35,0,0)); return P,mixT(T1,T2,u),face(t,3,inner=.5*(1-up),brow=.3+.5*up,wide=.5*(1-.6*up),smile=.95*up,m=m)
        P1,T1,_=s.runK(min(t,b),yr,x=x); h1=s.hoe; P2,T2=stand(r,x,yr,180,t,seed=5,spread=.2,low=.05); r.spine(P2,30+3*sin(t*7)); G=wp(r,T2,(-.34,-.52,.98)); d=wd(T2,(0,.05,1)); r.grip(P2,'R',G,d,0,pole=wd(T2,(-1,.2,-.6))); r.armfwd(P2,'L',wp(r,T2,(.17,-.30,.72)),wd(T2,(-.1,-.5,-1)),wd(T2,(0,1,0)),pole=wd(T2,(1,.3,.2)),cv=24); r.look(P2,(.0,yr+4,1.2),.8,tilt=6)
        G1,d1=h1; dd=lerp3(d1,d,u); s.hoe=(lerp3(G1,G,u),dd/np.linalg.norm(dd)); return mixP(P1,P2,u),mixT(T1,T2,u),face(t,8,brow=.5*u,inner=.6*u,sad=.5*u,m=(.3*u+.15*sin(t*7)*u,.2*u,0))
    def optsfor(s,w): return dict(wind=lambda f:(3*sin(f*.3),0,16 if f<24 else -10 if f<32 else 2),drag=1.8,grab=(),ground=0.)
    def build(s):
        from places import garden,pierflag; garden('gold',near=(30,41),dens=.9,gate=False,pend=54.2); s.mkhoe(); s.fl=pierflag(49.4,['ĐÍCH'],w=2.2,h=.72); s.fl.rotation_euler=(0,0,math_r(180))
        from sets import area; area((1.8,56,3.2),(0,51,1.3),150,1.8,'#fff0d8')
    def anim(s,t): s.put_hoe('ke',t)
    def cam(s,t): return mono(t,[(0,(-.95,56.0,1.30)),(1.0,(-.62,55.6,1.42)),(1.5,(-.34,54.62,1.52)),(2.3,(-.33,54.58,1.52))]),mono(t,[(0,(.05,49.,1.75)),(1.0,(.04,51.,1.72)),(1.5,(-.02,51.7,1.66)),(2.3,(-.02,51.7,1.66))]),mono(t,[(0,-3),(1.5,1),(2.3,1)]),31
# ================================================================== what the history books say (clear daylight)
class Lib(Base):
    look='room'; cov=.5; seed=4; cast=('salih',); az=-28; el=40
@shot(22.60,28.10,0,3)
class B01(Lib):
    """the open book: no race in it. then the page with the house by the sea"""
    TZ=.86; BY=-.02
    def act(s,w,t):
        r=s.R[w]; q=ease(t,2.48,2.82)*(1-ease(t,4.22,4.50)); P,T=stand(r,.0,.50,0,t,seed=1,spread=.17,low=.02+.05*(1-q),z=.17); r.spine(P,17-14*q)
        r.armfwd(P,'L',(.545,.155,s.TZ+.40),(-.30,-1,.12),(-1,.25,0),pole=(1,.3,-.7),cv=30,th=(14,14,14))
        a=ease(t,2.45,2.80); b=ease(t,4.28,4.56); out=ease(t,5.0,5.3); hold=(-.545,.155,s.TZ+.40); sh=wp(r,T,(-.46,-.28,1.36)); pg=lerp3((.30,-.09,s.TZ+.735),(-.30,-.10,s.TZ+.745),ease(t,4.62,4.98)); pg=pg+[0,-.05*bump(t,4.62,4.98),.03*bump(t,4.62,4.98)]
        W=lerp3(lerp3(lerp3(hold,sh,a),pg,b),(-.56,.10,s.TZ+.42),out); fd=lerp3(lerp3((.30,-1,.12),(-.65,-.45,.45),a),(-.1,-.55,-.8),b); pd=lerp3(lerp3((1,.25,0),(.0,-.15,1),a),(.2,1,-.4),b)
        W=W+np.array([0,0,.10*bump(t,4.24,4.60)]); r.armfwd(P,'R',W,fd,pd,pole=lerp3((-1,.4,-.5),(-1,.35,.5),b*(1-out)),cv=30-14*a,th=(14-2*a,14,14))
        # reading: along the lines on his right, then over to the empty page
        sc=key(t,[(0,-.40),(.35,-.12),(.42,-.40),(.80,-.12),(.90,-.38),(1.25,-.10),(1.55,.18),(1.85,.42),(1.95,.18),(2.4,.40)]); pgl=(sc,-.25,s.TZ+.30); lens=(.02,-2.2,1.72); sk=bump(t,1.6,2.4)*sin(t*16)*.6
        r.look(P,lerp3(pgl,lens,q),.8,tilt=9*ease(t,2.95,3.2)*(1-b),nod=2); e=face(t,3,brow=.35+.6*q+.3*ease(t,1.45,1.7)*(1-q),inner=.45*q,outer=.35*q,squint=.30*(1-q)*(1-ease(t,1.45,1.7)),sad=.35*q,wide=.3*q+.45*ease(t,1.5,1.75)*(1-q),m=(0,.25*ease(t,2.7,2.9)*(1-b),0)); return P,T,e
    def optsfor(s,w): return dict(ground=.17)
    def build(s):
        from props import library,bigbook,pagepng,bx,m_wood; from sets import textpng,decal; library(1.75); tw=m_wood('tablew','#a5693c','#74452a',1.6); bx('tab',(0,-.05,s.TZ-.035),(2.3,.95,.07),tw,.015); bx('tabf',(0,-.05,s.TZ-.13),(2.1,.80,.12),tw,.01); bx('tabp',(0,-.40,.38),(2.06,.05,.76),m_wood('tablep','#8a5631','#5f381d',1.4),.01); [bx('leg',(sx*1.0,-.05+sy*.36,.38),(.09,.09,.76),tw,.01) for sx in(-1,1) for sy in(-1,1)]
        pl=DP+'work/plate.jpg'; s.bk=bigbook(0,s.BY,s.TZ+.012,pagepng('pgL','text'),pagepng('pgR','race'),pagepng('pgL2','text'),pagepng('pgR2','plate:'+pl if os.path.exists(pl) else 'text'))
    def anim(s,t): s.bk.turn(ease(t,4.62,5.02))
    def plate(s,q):
        """point of the picture on the right-hand page in world space, q=(u 0..1, v 0..1 from the top)"""
        from math import radians; X=(0.120+.760*q[0])*s_W; Z=s_H*(1-(290+980*q[1])/1404); a=radians(-9); y=-.016; return np.array([X,s.BY+y*cos(a)-Z*sin(a)*1.,s.TZ+.012+Z*cos(a)+y*sin(a)])
    def cam(s,t):
        c=s.plate((.5,.5)); return mono(t,[(0,(.42,-2.30,1.62)),(.55,(-.06,-1.62,1.50)),(1.28,(-.04,-1.60,1.50)),(1.62,(.26,-1.42,1.46)),(2.40,(.26,-1.40,1.46)),(2.86,(.02,-1.80,1.66)),(4.35,(.0,-1.77,1.65)),(4.72,(.06,-1.60,1.45)),(5.02,(c[0]-.02,-1.05,c[2]+.14)),(5.62,(c[0],c[1]-.326,c[2]+.052))]),mono(t,[(0,(0,.1,1.30)),(.55,(-.05,0,1.34)),(1.28,(-.05,0,1.34)),(1.62,(.17,0,1.34)),(2.40,(.17,0,1.34)),(2.86,(-.04,.3,1.53)),(4.35,(-.04,.3,1.53)),(4.72,(.04,0,1.30)),(5.02,(c[0],c[1],c[2])),(5.62,(c[0],c[1],c[2]))]),mono(t,[(0,-2),(.55,1.),(2.4,1.),(2.86,-1.5),(4.35,-1.5),(5.02,0),(5.62,0)]),mono(t,[(0,34),(5.62,36)])
s_W,s_H=.47,.66
SX,SY=-.35,2.52; KX,KY=.52,2.52; SH=.45
class Room(Base):
    look='room'; cov=.52; seed=4; cast=('salih','ke'); az=-24; el=30
    def sitS(s,t,lean=3,x=SX,side=0): r=s.R['salih']; P,T=r.seat(x,SY,0,SH,lean+.8*sin(t*2.6),spread=.18,feet=.46); return r,P,T
    def sitK(s,t,lean=3,x=KX): r=s.R['ke']; P,T=r.seat(x,KY,0,SH,lean+.7*sin(t*2.1+1),spread=.15,feet=.46); return r,P,T
    def lap(s,r,P,T,hs='LR',dz=0): 
        for h in hs: sg=1 if h=='L' else -1; c=wp(r,T,(0,0,0)); r.armfwd(P,h,np.array([c[0]+sg*.17,SY-.30,SH+.225+dz]),(-sg*.25,-1,-.12),(0,.1,-1),pole=(sg*1.,.5,-.4),cv=22)
    def optsfor(s,w): return dict(boxes=[wbox(-.80,SY-.12,0.,1.0,3.1,SH)],ground=0.)
    def rset(s,**k):
        from room import room; return room(s,**k)
    def mkhoe(s): Race.mkhoe(s)
    def hoeobj(s,G,d,face_=(0,1,0)): Race.hoeobj(s,G,d,face_)
@shot(28.10,31.00,3,0)
class B02(Room):
    """the waiting room by the sea opens; he sits and waits"""
    cast=('salih',)
    def act(s,w,t):
        r,P,T=s.sitS(t,7); s.lap(r,P,T); k=ease(t,1.35,1.6)
        # knee bounce
        q=.035*abs(sin(t*13))*ease(t,1.5,1.8); r.legik(P,'R',(SX-.18,SY-.46,.085+q),pole=(-.18,-1,.55),foot=(-.22,-1,-.25*(q>0)))
        r.look(P,lerp3((SX+.1,-2,1.0),(SX+.5,-3,1.55),ease(t,1.45,1.7)),.8); return P,T,face(t,3,inner=.9,brow=.35,wide=.35,sad=.5)
    def build(s): s.rset(front=True,signs=True); s.crowd()
    def crowd(s):
        from places import put,cypress,bush,palace_side
        for x,y,q in((-4.6,3.4,.62),(5.2,3.0,.70),(-6.6,1.5,.5)): put(cypress(1,6.8),(x,y,0),x,q)
    def anim(s,t): s.wall(t,.86,1.24); s.cand(1.,t); glow(('dc_phongcho',),0); glow(('signf',),1.1*pulse(t,.62))
    def cam(s,t): k=.03*exp(-abs(t-1.24)*12); return mono(t,[(-.2,(2.1,-8.4,2.45)),(0,(2.05,-8.2,2.4)),(.72,(.95,-5.9,1.75)),(1.15,(.60,-5.0,1.62)),(1.85,(.10,-.95,1.40)),(2.9,(.08,-.86,1.39))])+[0,0,k],mono(t,[(-.2,(.0,1.2,1.55)),(0,(0,1.2,1.55)),(.72,(0,1.2,1.62)),(1.15,(0,1.3,1.55)),(1.85,(-.20,2.5,1.14)),(2.9,(-.20,2.5,1.14))]),mono(t,[(0,-2),(1.15,1),(1.85,-1),(2.9,-1)]),mono(t,[(0,33),(1.85,33),(2.9,33)])
@shot(31.00,33.04)
class B03(Room):
    """pardoned: out by the left door, to the boat"""
    cast=('salih',); az=-20; el=34
    def act(s,w,t):
        r=s.R[w]; v=1.30; y=2.45+v*max(0,t-.12); P,T=runner(r,'walk',max(0,t-.12),-1.2,y,180,.1,1.05,z=0.,lean=2); r.look(P,(-1.2,12,1.4) if t<1.1 else (.4,y+1.5,1.5),.8); return P,T,face(t,3,smile=.5)
    def optsfor(s,w): return dict(ground=0.,wind=lambda f:(4*sin(f*.2),0,4))
    def build(s): s.rset(boat=True,tbl=False,fill=1.25); from sets import area; area((-1.2,1.9,2.4),(-1.2,4.,1.),55,1.,'#fff4e4')
    def anim(s,t): s.doorL(ease(t,-.08,.26)); s.boat.location=(-2.72,6.9,-.52+.03*sin(t*2.4)); s.boat.rotation_euler=(.02*sin(t*1.9),.03*sin(t*1.5),.12); glow(('boatred','boatw','cush_#b3202a'),.8*pulse(t,1.02,.6))
    def cam(s,t): return mono(t,[(0,(-.50,.10,1.52)),(.9,(-.72,1.62,1.74)),(2.04,(-.74,1.72,1.76))]),mono(t,[(0,(-1.10,3.0,1.32)),(.9,(-1.34,6.,.98)),(2.04,(-1.36,6.,.96))]),mono(t,[(0,2),(.9,-1),(2.04,-1)]),30
@shot(33.04,35.45,0,3)
class B04(Room):
    """not pardoned: the right door"""
    az=170; el=24
    def act(s,w,t):
        g=s.t0+t
        if w=='salih':
            r,P,T=s.sitS(t,3); u=ease(t,.62,.95); r.spine(P,-7*u,14*u); s.lap(r,P,T,'R'); r.armfwd(P,'L',lerp3((SX+.17,SY-.30,SH+.225),wp(r,T,(.06,-.30,1.24)),u),lerp3((-.2,-1,-.1),(-.6,-.2,1),u),lerp3((0,0,-1),(0,1,.1),u),pole=(1,.2,-.8),cv=16); r.look(P,lerp3((0,-2,1.2),(1.2,3.6,1.6),ease(t,.30,.58)),.95); return P,T,face(t,3,inner=1.,brow=.7,wide=1.*ease(t,.3,.6),sad=.6,m=(.45*u,0,.2),blink_=False)
        r=s.R[w]; y=5.35-1.26*min(t,1.72); u=ease(t,1.60,1.95); P1,T1=runner(r,'walk',min(t,1.95),1.2,y,0,.0,1.02,z=0.,lean=2); P2,T2=stand(r,1.2,y,0,t,seed=4,spread=.17); s.h1=hoe_on_shoulder(r,P1,T1,t); s.h2=hoe_on_shoulder(r,P2,T2,t); r.relaxed(P1,'L'); 
        for P in(P1,P2): r.look(P,(SX,SY,1.3),.7*ease(t,1.2,1.7),eyes=(SX,SY,1.3)) if t>1.2 else r.look(P,(1.1,0,1.5),.6)
        dd=lerp3(s.h1[1],s.h2[1],u); s.hoe=(lerp3(s.h1[0],s.h2[0],u),dd/np.linalg.norm(dd)); return mixP(P1,P2,u),mixT(T1,T2,u),face(t,8,brow=-.35,squint=.3)
    def optsfor(s,w): return Room.optsfor(s,w) if w=='salih' else dict(ground=0.)
    def build(s): s.rset(out=True,fill=.95); s.mkhoe()
    def anim(s,t): s.act('ke',t); s.hoeobj(*s.hoe); s.doorR(ease(t,.02,.42)); s.cand(1.,t); glow(('hoew','steel'),pulse(t,1.05))
    def cam(s,t): return mono(t,[(0,(-.55,-.35,1.52)),(.5,(-.28,-.10,1.42)),(1.3,(-.24,-.02,1.40)),(1.9,(-.34,.05,1.36)),(2.41,(-.34,.06,1.36))]),mono(t,[(0,(-.05,2.6,1.30)),(.5,(.40,2.9,1.24)),(1.3,(.36,2.9,1.22)),(1.9,(.28,2.8,1.24)),(2.41,(.28,2.8,1.24))]),mono(t,[(0,-3),(.5,1.5),(2.41,1.)]),mono(t,[(0,31),(.5,30),(1.9,28.5),(2.41,28.5)])
@shot(35.45,41.50,3,0)
class B05(Room):
    """both wait. hours go by"""
    SH0=3.72; SH1=5.05
    def hoeK(s,t): return np.array([KX+.37,KY-.46,.95]),np.array([0.02,.0,1.])
    def act(s,w,t):
        g=s.t0+t; f=lin(t,s.SH0,s.SH1); jt=.6*sin(t*31)*(0<f<1)
        if w=='salih':
            r,P,T=s.sitS(t,4+3*ease(t,.12,.4)*(1-ease(t,1.3,1.6))); m=talk(g,[7]); P['jaw']=jawrot(m); hu=ease(t,5.05,5.3); q=.03*abs(sin(t*13)); r.legik(P,'R',(SX-.18,SY-.46,.085+q),pole=(-.18,-1,.55),foot=(-.22,-1,-.2)); s.lap(r,P,T); r.spine(P,2*jt+6*hu,5*ease(t,.1,.35)*(1-ease(t,1.5,1.8))+3*sin(f*17)*(0<f<1)); a=ease(t,.10,.32)*(1-ease(t,3.55,3.75)); L=lerp3((SX+.05,-2,1.25),(KX,KY-.22,1.36),a); L=lerp3(L,(SX+.02,-1.0,1.30),hu); r.look(P,L,.85,tilt=-5*bump(t,2.6,3.4)); return P,T,face(t,3,brow=.55,inner=.6+.4*hu,wide=.25+.5*ease(t,1.75,1.95)*(1-ease(t,2.4,2.7))+.45*hu,sad=.4+.4*hu,squint=0,m=(m[0],m[1]+.4*bump(t,5.5,5.9),m[2]))
        z=ease(t,4.02,4.3); r,P,T=s.sitK(t,3+17*z); m=talk(g,[8]); P['jaw']=jawrot(m if z<.1 else (.25*z,0,0)); s.lap(r,P,T,'R'); G,d=s.hoeK(t); s.hoe=(G,d); r.grip(P,'L',G,d,0,pole=(1,.3,-.7)); a=ease(t,1.15,1.42)*(1-ease(t,1.95,2.2)); L=lerp3((KX+.05,-2,1.35),(SX,SY-.3,1.34),a); r.spine(P,jt,-6*z,0); r.look(P,lerp3(L,(KX-.25,1.6,.4),z),.75,nod=8*bump(t,1.45,1.75)+14*z,tilt=16*z); return P,T,face(t,8,brow=.30*(1-z)+.25*bump(t,2.3,2.9),outer=.2,smile=.10,m=m,squint=2*z)
    def build(s): s.rset(); s.mkhoe()
    def anim(s,t):
        from shoot import sunat
        s.act('ke',t); s.hoeobj(*s.hoe,(0,1,0)); f=ease(t,s.SH0,s.SH1); s.cand(1-.93*f,t); sunat(-24+74*f,30-6*sin(pi*f)-6*f); s.sick('salih',.80*ease(t,5.08,5.5)); glow(('waxw',),.8*pulse(t,4.45,.6))
    def cam(s,t): return mono(t,[(-.2,(.12,-.62,1.40)),(.10,(.12,-.60,1.40)),(.42,(-.02,.48,1.36)),(1.02,(-.02,.50,1.36)),(1.42,(.30,.46,1.36)),(2.55,(.32,.50,1.36)),(3.02,(-.02,-.74,1.38)),(4.85,(-.08,-.84,1.40)),(5.28,(-.24,1.18,1.33)),(6.05,(-.24,1.22,1.33))]),mono(t,[(-.2,(.08,2.5,1.10)),(.10,(.08,2.5,1.10)),(.42,(SX+.12,2.5,1.22)),(1.02,(SX+.12,2.5,1.22)),(1.42,(KX-.06,2.5,1.21)),(2.55,(KX-.08,2.5,1.21)),(3.02,(-.05,2.5,1.06)),(4.85,(-.08,2.5,1.06)),(5.28,(SX+.01,2.5,1.24)),(6.05,(SX+.01,2.5,1.24))]),mono(t,[(0,1.),(.42,-1),(1.42,1.2),(2.55,1.),(3.02,0),(4.85,0),(5.28,-2),(6.05,-2)]),mono(t,[(0,31),(.42,35),(2.55,36),(3.02,27),(4.85,26.5),(5.28,38),(6.05,38)])
@shot(41.50,44.45,0,3)
class B06(Room):
    """the order: exile. he lives"""
    KP=(.60,1.55)
    def act(s,w,t):
        r=s.R[w]
        if w=='ke':
            P,T=stand(r,*s.KP,-7,t,seed=4,spread=.17); up=ease(t,.10,.42); dn=ease(t,2.02,2.35); top=lerp3(wp(r,T,(0,-.30,1.02)),wp(r,T,(0,-.42,1.47)),up); top=lerp3(top,wp(r,T,(.10,-.36,1.22)),dn); s.top=top; s.ax=wd(T,(1,0,0))
            for h,sg in(('L',1),('R',-1)): r.grip(P,h,top+s.ax*sg*.375,wd(T,(-sg*1.,0,.0)) if False else wd(T,(-1. if sg>0 else 1.,0,0)),roll=0,pole=wd(T,(sg*1.,.1,-.7)))
            r.look(P,lerp3((.3,-1.5,1.55),(SX,SY-.2,1.3),dn),.8,nod=-3); return P,T,face(t,8,brow=.5*up,smile=.45*dn+.1,outer=.2)
        v=ease(t,2.06,2.40); r,P,T=s.sitS(t,6*(1-v)-9*v); a=ease(t,.5,.85); q=.03*abs(sin(t*13))*(1-v); r.legik(P,'R',(SX-.18,SY-.46,.085+q),pole=(-.18,-1,.55),foot=(-.22,-1,-.2*(1-v)))
        for h,sg in(('L',1),('R',-1)): r.armfwd(P,h,lerp3((SX+sg*.17,SY-.30,SH+.225),wp(r,T,(sg*.10,-.27,1.18)),v),lerp3((-sg*.25,-1,-.12),wd(T,(-sg*1.,-.15,.35)),v),lerp3((0,.1,-1),wd(T,(0,1,0)),v),pole=(sg*1.,.3,-.6),cv=18)
        L=lerp3((SX,-2,1.2),(s.KP[0],s.KP[1]+.1,1.35),a); L=lerp3(L,(SX+.12,-1.4,1.62),v); r.look(P,L,.88,tilt=-6*v,nod=-6*v); return P,T,face(t,3,inner=1.-.8*v,brow=.5+.3*v,wide=.7*(1-v),sad=.5*(1-v),smile=.95*v,squint=.7*v,m=(.35*a*(1-v)+.28*v,0,.4*v))
    def optsfor(s,w): return Room.optsfor(s,w) if w=='salih' else dict(ground=0.)
    def build(s): from props import order; s.rset(); s.od=order()
    def anim(s,t):
        s.act('ke',t); s.od.e.location=tuple(s.top); s.od.e.rotation_euler=(0,0,np.arctan2(s.ax[1],s.ax[0])); s.od.set(ease(t,.42,.82),t); s.cand(.07,t); s.sick('salih',.80*(1-ease(t,2.02,2.5))); glow(('orderm',),.08*pulse(t,1.30,.62))
        from shoot import sunat; sunat(40,24)
    def cam(s,t): return mono(t,[(0,(.10,-1.35,1.42)),(.62,(.18,-.98,1.40)),(1.32,(.20,-.95,1.40)),(1.62,(.46,-.42,1.33)),(2.0,(.46,-.40,1.33)),(2.42,(-.30,.55,1.33)),(2.95,(-.31,.58,1.33))]),mono(t,[(0,(.14,2.,1.12)),(.62,(.20,2.,1.08)),(1.32,(.22,2.,1.07)),(1.62,(.57,1.6,.97)),(2.0,(.57,1.6,.97)),(2.42,(SX+.02,2.5,1.20)),(2.95,(SX+.02,2.5,1.20))]),mono(t,[(0,2),(.62,0),(1.62,-1),(2.0,-1),(2.42,1.5),(2.95,1.5)]),mono(t,[(0,31),(1.32,32),(1.62,34),(2.42,35),(2.95,35)])
@shot(44.45,47.60,3,0)
class B07(Room):
    """away in the boat; not one step was run"""
    az=165; el=38
    def by(s,t): return 9.2+.95*t
    def act(s,w,t):
        r=s.R[w]
        if w=='ke':
            P,T=stand(r,-1.25,6.2,180,t,seed=4,spread=.16); hoe=hoe_on_shoulder(r,P,T,t); s.hoe=hoe; q=.28*sin(t*9)*(1-ease(t,1.7,2.0)); r.armfwd(P,'L',wp(r,T,(.40+q*.5,-.12,1.78)),wd(T,(q,-.1,1)),wd(T,(0,-1,0)),pole=wd(T,(1,.2,-.4)),cv=6,th=(0,2,2)); r.look(P,(-1.2,s.by(t),.8),.7); return P,T,face(t,8,smile=.7,brow=.4)
        y=s.by(t); z=-.55+.02*sin(t*2.4); sh=z+.36; P,T=r.seat(-1.2,y-.05,180,sh,-9+1.5*sin(t*2),spread=.13,feet=.46); wg=ease(t,1.7,2.0)
        for h,sg in(('L',1),('R',-1)): r.legik(P,h,(-1.2-sg*.12,y+.86,sh+.12+(.02 if sg>0 else .0)),pole=(-sg*.12,.2,1),foot=(-sg*(.28+.16*sin(t*8+sg)*wg),.35,1.))
        for h,sg in(('L',1),('R',-1)): r.armfwd(P,h,wp(r,T,(sg*.13,.10,1.47)),wd(T,(-sg*1.,.45,.2)),wd(T,(0,-1,.4)),pole=wd(T,(sg*1.,-.05,.2)),cv=26)
        r.look(P,(-1.0,y+4,1.0),.75,tilt=5*sin(t*.9)); return P,T,face(t,3,smile=.9,squint=.75*ease(t,.6,1.)*(1-.5*ease(t,2.3,2.6)),brow=.3)
    def optsfor(s,w): return dict(ground=0.,wind=lambda f:(4*sin(f*.2),0,3)) if w=='ke' else dict(boxes=[wbox(-2.0,s.by(0)-9,-1.,-.4,s.by(0)+9.,-.27)],wind=lambda f:(0,0,-3))
    def build(s):
        from places import palace,put,cypress,tree; s.rset(boat=True,tbl=False); s.mkhoe(); palace(-17); q=cushion_('bk7','#d9a63a',.30); s.cu=q
        for x,y,k in((-6.5,1.,.7),(5.6,.5,.75),(-9.5,-2.,.9),(8.8,-2.,.9)): put(cypress(1,6.8),(x,y,0),x,k)
        for x,y in((-4.8,-3.),(4.,-4.)): put(tree(1),(x,y,0),x,1.4)
        from sets import area; area((.6,16.,3.),(-1.2,10,.4),160,2.,'#fff2dc')
    def anim(s,t): y=s.by(t); s.boat.location=(-1.2,y,-.55+.02*sin(t*2.4)); s.boat.rotation_euler=(.015*sin(t*1.9),.02*sin(t*1.5),0); s.cu.location=(-1.2,y-.42,.17); s.cu.rotation_euler=(1.25,0,0); s.act('ke',t); s.hoeobj(*s.hoe)
    def cam(s,t): y=s.by(t); a=mono(t,[(-.2,(.55,5.6,1.35)),(0,(.52,5.5,1.32)),(.85,(.10,3.75,.92)),(1.70,(.08,3.70,.90)),(2.12,(-.28,2.55,.50)),(3.15,(-.26,2.50,.50))]); b=mono(t,[(-.2,(.05,-2.2,.95)),(0,(.05,-2.1,.92)),(.85,(.0,-.2,.55)),(1.70,(0,-.2,.55)),(2.12,(.0,.5,.12)),(3.15,(0,.5,.12))]); return np.array([-1.2,y,0])+a,np.array([-1.2,y,0])+b,mono(t,[(0,-2.5),(.85,1),(1.7,1),(2.12,-1),(3.15,-1)]),mono(t,[(0,31),(.85,33),(3.15,34)])
def cushion_(n,c,s): from places import cushion; return cushion(n,c,s)
@shot(47.60,48.65)
class C01(Room):
    """both lean into the lens"""
    def act(s,w,t):
        r=s.R[w]; P={}
        if w=='ke':
            u=back(t,.0,.34,1.2); T=r.root(.13,1.50-.40*u,3,.12); r.spine(P,8+26*u,0,0); r.relaxed(P,'L'); r.armfwd(P,'R',(-.08,.42,1.27),(0,-1,.12),(.15,.1,-1),pole=(-.9,.2,-1),cv=(4,66,72,74),th=(26,40,40),u=ease(t,.02,.24)); lens=(.02,-.42,1.43); r.look(P,lens,1.,tilt=7*ease(t,.3,.55)); return P,T,face(t,8,brow=.85*ease(t,.2,.45),outer=.4,squint=.1,smile=.35)
        u=back(t,.10,.44,1.8); T=r.root(-1.22+.80*u,1.44,14,.12); r.spine(P,20,-7*u); r.relaxed(P); r.look(P,(.02,-.42,1.42),1.,tilt=-9*u); return P,T,face(t,3,brow=.9,inner=.3,wide=.6,smile=.25,blink_=False)
    def optsfor(s,w): return dict(ground=.12)
    def build(s): s.rset(tbl=False)
    def cam(s,t): return mono(t,[(0,(-.10,-.78,1.40)),(.42,(-.12,-.46,1.40)),(1.05,(-.12,-.45,1.40))]),(-.13,1.2,1.33),mono(t,[(0,-2),(.42,.5),(1.05,.5)]),29
@shot(48.65,50.42)
class C02(A01):
    """split screen, top: the race"""
    res=(720,640); simof='A01'
    def anim(s,t): s.put_hoe('ke',t)
    def cam(s,t): y=s.y(t); u=ease(t,0,1.77); return (-.16,y+2.95-.35*u,1.40),(.10,y-.9,1.16),1.5-2*u,29
@shot(48.65,50.42)
class C03(Room):
    """split screen, bottom: the wait"""
    res=(720,640)
    def act(s,w,t):
        if w=='salih': r,P,T=s.sitS(t,4); s.lap(r,P,T); q=.03*abs(sin(t*13)); r.legik(P,'R',(SX-.18,SY-.46,.085+q),pole=(-.18,-1,.55),foot=(-.22,-1,-.2)); r.look(P,(.2,-2,1.3),.8,tilt=4*sin(t*2)); return P,T,face(t,3,inner=.8,brow=.4,sad=.5)
        r,P,T=s.sitK(t,3); s.lap(r,P,T,'R'); G,d=np.array([KX+.37,KY-.46,.95]),np.array([0.02,.0,1.]); s.hoe=(G,d); r.grip(P,'L',G,d,0,pole=(1,.3,-.7)); r.look(P,(.1,-2,1.3),.8); return P,T,face(t,8,brow=.3)
    def build(s): s.rset(); s.mkhoe()
    def anim(s,t): s.act('ke',t); s.hoeobj(*s.hoe); s.cand(.6,t)
    def cam(s,t): u=ease(t,0,1.77); return (.10,.10+.22*u,1.34),(.08,2.5,.98),-1+2*u,32

def optsof(s,w):
    if hasattr(s,'optsfor'): return dict(s.optsfor(w))
    return dict(s.opts.get(w,{}))
def simulate(n,force=False):
    s=SHOTS[n]()
    if s.simof: return
    N=s.f1-s.f0+s.pre+s.post+1
    for w in s.cast:
        fp=DP+f'data/sim_{n}_{w}.npz'; r=s.R[w]; o=optsof(s,w); g=o.pop('ground',None); q=o.pop('rest',None); o['rest']=fk(r.sk,{},r.root(*q)) if q else None; S_=Sim(r.g,r.sk)
        def poses(f): P,T=s.act(w,(f-s.pre)/FPS)[:2]; return fk(r.sk,P,T)
        t=time.time(); X=S_.run(poses,out=N,ground=None if g is None else g*10,**o); np.savez_compressed(fp,X=X); print(n,w,X.shape,'%.1fs'%(time.time()-t),'nan' if not np.isfinite(X).all() else 'ok','span',np.round(X.min((0,1))/10,2),np.round(X.max((0,1))/10,2),flush=True)
if __name__=='__main__':
    for n in (sys.argv[1:] or SHOTS): simulate(n)
