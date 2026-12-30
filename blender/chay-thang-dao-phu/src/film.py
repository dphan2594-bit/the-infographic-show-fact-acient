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
def shot(a,b):
    def f(c): c.t0=a; c.t1=b; c.f0=round(a*FPS); c.f1=round(b*FPS); SHOTS[c.__name__]=c; return c
    return f
class Base:
    cast=(); look='noon'; cov=.5; seed=1; exp=0.; opts={}; az=None; el=None
    def __init__(s): s.R={w:Rig(w.split('#')[0]) for w in s.cast}
    def bone(s,w,t,b,p=None): 
        r=s.R[w]; P,T=s.act(w,t)[:2]; M=fk(r.sk,P,T); return m2w(pt(M,b,r.h[b] if p is None else p))
def hoe_on_shoulder(r,P,T,t,h='R'):
    sg=-1 if h=='R' else 1; G=wp(r,T,(sg*.24,-.30,1.20)); S_=wp(r,T,(sg*.27,.05,1.50)); d=S_-G; d/=np.linalg.norm(d); r.grip(P,h,G,d,roll=0,pole=wd(T,(sg*.6,.2,-1))); return G,d
def hem(r,P,T,t,ph=0):
    """both fists holding the coat up at the hips"""
    for h,sg in(('L',1),('R',-1)): r.grip(P,h,wp(r,T,(sg*.30,-.30,.86+.03*sin(t*17+ph))),wd(T,(sg*.2,-.9,.35)),0,pole=wd(T,(sg*1.,.5,-.3)))
def hemgrab(r): return [((sg*1.35,-2.6,1.9),.75,(lambda M,h=h:(pt(M,'finger3-2.'+h,r.h['finger3-2.'+h])+pt(M,'wrist.'+h,r.h['wrist.'+h]))/2)) for h,sg in(('L',1),('R',-1))]
# ------------------------------------------------------------------ 1755 terrace
BT=.685
class Jump:
    """man bouncing on the button. feet height above the cap and knee state over time"""
    @staticmethod
    def pose(r,t,feet,squat,arms,x=0,y=0,deg=0,lean=0,cap=0,wob=0,spread=.20):
        P={}; pel=BT-cap+feet+squat; T=r.root(x,y,deg,pel-r.hipz); f=wd(T,(0,-1,0)); l=wd(T,(1,0,0)); z=BT-cap+feet+.085; base=np.array([x,y,0.])
        for h,sg in(('L',1),('R',-1)): r.legik(P,h,base+l*sg*spread-f*.02+[0,0,z+(.05*sg*wob)],pole=tuple(f+l*sg*.55),foot=tuple(f+l*sg*.35-np.array([0,0,.25*min(1,feet*3)])))
        r.spine(P,lean); return P,T
class Osman(Base):
    cast=('osman',); look='plaza'; cov=.50; seed=1
    def set(s,cut=False,sg=True):
        from places import plaza,stand,sign
        from room import osmanset; s.btn,s.cap=plaza(); sg and osmanset(s)
@shot(0,3.42)
class S01(Osman):
    FE=[(0,1.18),(1.0,1.06),(1.95,.98),(2.24,.0),(2.34,.0),(2.42,.0),(2.86,.62),(3.28,.02),(3.42,0)]
    def cap_(s,t): return .12*key(t,[(2.24,0),(2.31,1),(2.42,-.10),(2.5,0),(3.27,0),(3.33,.6),(3.42,.45)])
    def feet(s,t):
        if t<1.95: return 1.18-.16*t/1.95+.03*sin(t*5)
        if t<2.24: u=(t-1.95)/.29; return 1.02*(1-u**2.0)
        if t<2.42: return 0.
        if t<3.28: u=(t-2.42)/.86; return .72*4*u*(1-u)
        return 0.
    def act(s,w,t):
        r=s.R[w]; sq=key(t,[(0,.60),(1.6,.56),(1.95,.60),(2.22,.84),(2.33,.50),(2.45,.86),(2.85,.62),(3.24,.86),(3.36,.62),(3.42,.60)]); P,T=Jump.pose(r,t,s.feet(t),sq,0,lean=key(t,[(0,4),(.8,6),(1.95,18),(2.24,4),(2.34,24),(2.6,-4),(3.2,6),(3.4,18)]),cap=s.cap_(t),wob=1 if t<1.95 else 0,deg=8*sin(t*1.3))
        for h,sg in(('L',1),('R',-1)):
            p=key(t,[(0,(.60,-.12,1.72)),(.5,(.70,-.05,1.56)),(1.0,(.60,-.15,1.74)),(1.5,(.70,-.05,1.58)),(1.95,(.55,-.12,1.86)),(2.24,(.46,-.25,1.75)),(2.36,(.52,-.35,1.02)),(2.75,(.66,-.05,1.78)),(3.2,(.62,-.15,1.55)),(3.42,(.60,-.25,1.20))]); r.armfwd(P,h,wp(r,T,(sg*p[0],p[1],p[2]+.03*sin(t*9+sg))),wd(T,(sg*.8,-.25,.55)),wd(T,(0,-.7,-.6)),pole=wd(T,(sg*.4,.5,-1)),cv=8,th=(0,4,4))
        r.look(P,lerp3((-.42,-2.4,3.1),(0,-1.6,.8),ease(t,.85,1.35)) if t<2.3 else (1.2,-4,1.7),.9)
        e=face(t,1,inner=.9,brow=.5,wide=1. if t<2.3 else .7,m=(.9 if t<2.25 else .35,.0,.25),blink_=t>2.5)
        return P,T,e
    opts={'osman':dict(drag=2.6,wind=lambda f:(4*sin(f*.3),(34 if f<54 else -4 if f<62 else 14 if f<70 else 22),6*sin(f*.23)))}
    def build(s): s.set(); s.sp=[(0,(-.42,-2.30,3.12)),(.55,(-.44,-2.75,3.08)),(1.35,(-.30,-4.10,2.80)),(1.9,(-.20,-4.36,2.68)),(2.24,(-.18,-4.30,2.65)),(3.42,(.02,-4.0,2.52))]
    def frame(s,t):
        s.cap.location=(0,0,-s.cap_(t)); k=.05*exp(-max(0,t-2.24)*7)*(t>2.24); c=mono(t,s.sp)+np.array([k*sin(t*90),0,k*cos(t*77)]); return c,(0,0,mono(t,[(0,2.82),(.55,2.66),(1.35,1.98),(1.9,1.86),(2.3,1.70),(3.42,1.80)])),mono(t,[(0,-3),(1.4,0),(3.42,1.)]),31
@shot(3.42,5.55)
class S02(Osman):
    def act(s,w,t):
        r=s.R[w]; g=s.t0+t; b=exp(-t*1.1); cp=.05*b*cos(t*15); P,T=Jump.pose(r,t,0,.80+.05*b*sin(t*15+1),0,lean=4+3*sin(t*7.5)*b,cap=.05+cp,x=.05*sin(t*6)*b,deg=14)
        m=talk(g,[1]); P['jaw']=jawrot(m); q=.09*sin(t*11)*ease(t,.1,.4)*(1-ease(t,1.7,2.1)); up=ease(t,.0,.3)
        r.armfwd(P,'R',lerp3(wp(r,T,(-.46,-.25,1.02)),wp(r,T,(-.36+q,-.46,1.30)),up),wd(T,(-.25+q*6,-.35,1)),wd(T,(.1,-1,-.2)),pole=wd(T,(-.9,.3,-1)),cv=12,th=(4,6,6))
        r.armfwd(P,'L',wp(r,T,(.52+.03*sin(t*8)*b,-.12,1.08+.05*sin(t*8+1)*b)),wd(T,(.6,-.6,-.2)),wd(T,(0,-.2,-1)),pole=wd(T,(.8,.6,-.6)),cv=14)
        r.look(P,(1.6,-3.2,1.75),.8,eyes=(1.9,-2.6,1.65) if t<1.25 else (.5,-4,2.1),tilt=-5*ease(t,1.2,1.6)); e=face(t,2,brow=.35+.45*bump(t,.2,.9),inner=.5,squint=.15+.3*ease(t,1.2,1.5),smile=.45*ease(t,1.2,1.7),m=m); return P,T,e
    opts={'osman':dict(wind=lambda f:(6*sin(f*.2),0,0))}
    def build(s): s.set(sg=False)
    def frame(s,t):
        b=exp(-t*1.1); s.cap.location=(0,0,-(.05+.05*b*cos(t*15))); u=t/2.13; return (.70-.22*u,-2.25+.22*u,2.14+.02*sin(t*2)),(-.02,0,2.13-.02*u),1.2-1.5*u,46
def lerp3(a,b,u): return np.asarray(a,float)*(1-u)+np.asarray(b,float)*u
@shot(5.55,7.5)
class S03(Base):
    cast=('cu',); look='plaza'; cov=.50; seed=3
    P0=(3.1,-.9); D=-62
    def act(s,w,t):
        r=s.R[w]; g=s.t0+t; P={}; T=r.root(*s.P0,s.D); r.idle(P,t,1,.7); r.relaxed(P); m=talk(g,[2]); P['jaw']=jawrot(m,.9); u=ease(t,.75,1.1)*(1-.3*ease(t,1.6,1.9))
        for h,sg in(('L',1),('R',-1)): r.armfwd(P,h,lerp3(wp(r,T,(sg*.24,-.16,.86)),wp(r,T,(sg*.36,-.30,1.16)),u),wd(T,(sg*.55,-.85,.25-.9*(1-u))),wd(T,(sg*.05,-.25*u,1) if u>.3 else (-sg*1.,0,.3)),pole=wd(T,(sg*.8,.5,-1)),cv=16)
        tb=wp(r,T,(.0,-.62,1.12)); lens=wp(r,T,(-.25,-1.6,1.72)); r.look(P,lerp3(tb,lens,ease(t,.55,.85)),.85,eyes=tb if t<.6 else lens,tilt=7*ease(t,.8,1.2),nod=-3); e=face(t,5,brow=.85*ease(t,.6,.95),inner=.75*ease(t,.6,1.),wide=.35*ease(t,.6,.9),sad=.35,m=m); return P,T,e
    def build(s):
        from places import plaza,stand; s.btn,s.cap=plaza(); r=s.R['cu']; T=r.root(*s.P0,s.D); q=wp(r,T,(.02,-.66,0)); stand((q[0],q[1],-.02),h=.86); s.T=T
    def frame(s,t): u=ease(t,0,2.); r=s.R['cu']; return wp(r,s.T,(-.42+.16*u,-1.95+.25*u,1.66)),wp(r,s.T,(.0,0,1.43+.03*u)),-1+1.5*u,40
# ------------------------------------------------------------------ the race "as told" (golden light)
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
@shot(7.5,9.3)
class S04(Race):
    cast=('salih',); az=142; el=34
    def y(s,t): return -5.6+s.V*t
    def act(s,w,t): return s.runS(t,s.y(t),x=-.32+.06*sin(t*2),look=(-.1,s.y(t)+3.2,1.35))
    def build(s):
        from places import garden,sign,palace; garden('gold',near=(-9,22),dens=.9,beyond=False); palace(-13.5); s.sg=sign('s4',['TỂ TƯỚNG SALIH','ISTANBUL, 1822'],(1.16,-.55,0),math_r(180+10),1.55,.76,.72,tilt=-2)
    def frame(s,t): u=t/1.8; return (-.10+.10*u,5.0+.45*u,1.28-.10*u),(.30-.18*u,0,1.24),2-3*u,31
@shot(9.3,11.25)
class S05(Race):
    def y(s,t): return 4.+s.V*t
    def act(s,w,t): return s.runS(t,s.y(t),x=.05) if w=='salih' else s.runK(t,s.y(t)-1.55+.18*t,x=.05)
    def build(s):
        from places import garden,palace_side; garden('gold',near=(0,30),dens=1.,beyond=False,gate=False); palace_side(-24.,13.); s.mkhoe()
    def frame(s,t): s.put_hoe('ke',t); u=t/1.95; y=s.y(t)-.72; return (5.6-.4*u,y+.10-.5*u,1.50-.2*u),(0,y+.05,1.32),1.5-2.*u,41
@shot(11.25,12.42)
class S06(Race):
    def y(s,t): return 26.4+s.V*t
    def act(s,w,t): return s.runS(t,s.y(t),x=.35) if w=='salih' else s.runK(t,s.y(t)-1.7,x=-.35)
    def build(s):
        from places import garden; garden('gold',near=(14,41),dens=1.,gate=False); s.mkhoe()
    def frame(s,t): s.put_hoe('ke',t); u=t/1.17; return (2.7-.9*u,s.y(t)-8.0+.9*u,5.3-.6*u),(-.05,s.y(t)+4.2,1.0),-3+3*u,29
@shot(12.42,13.8)
class S07(Race):
    az=145; el=33
    cast=('ke',)
    def y(s,t): return 12+s.V*t
    def act(s,w,t):
        g=s.t0+t; x=1.15-1.0*back(t,.02,.40); y=s.y(t); m=talk(g,[2]); nod=9*bump(t,.62,.95)+7*bump(t,1.0,1.3); lens=(-.10,y+1.75,1.50); r=s.R['ke']; P,T,e=s.runK(t,y,x=x,look=lens,m=m,fc=face(t,8,brow=.7*ease(t,.5,.8),smile=.75*ease(t,.4,.8),outer=.3,m=m,blink_=False)); r.look(P,lens,.45,nod=nod*.6); return P,T,e
    def build(s):
        from places import garden,palace; garden('gold',near=(2,20),dens=1.,beyond=False,gate=False); palace(-6); s.mkhoe()
    def frame(s,t): s.put_hoe('ke',t); y=s.y(t); return (-.10,y+1.62-.06*t,1.50),(.04,y,1.53),-2+2.5*t,42
@shot(13.8,15.25)
class S08(Race):
    az=145; el=33
    def y(s,t): return 14+s.V*t
    def act(s,w,t):
        y=s.y(t); g=s.t0+t
        if w=='ke': return s.runK(t,y-1.25,x=.62,look=(-.2,y+1.6,1.5),fc=face(t,8,smile=.4,brow=.2+.3*ease(t,.9,1.2)))
        m=talk(g,[3]); lk=lerp3((-.2,y+2.4,1.5),(.75,y-1.0,1.75),ease(t,.0,.25)*(1-ease(t,1.05,1.3))); return s.runS(t,y,x=-.18,look=lk,m=m,fc=face(t,3,brow=.9*ease(t,.1,.3),inner=.3,wide=.5,outer=.4,m=m))
    def build(s):
        from places import garden,palace; garden('gold',near=(2,24),dens=1.,beyond=False,gate=False); palace(-6); s.mkhoe()
    def frame(s,t): s.put_hoe('ke',t); y=s.y(t); u=t/1.45; return (-.62+.2*u,y+2.45-.25*u,1.52),(.16,y-.2,1.36),2-3*u,35
@shot(15.25,17.9)
class S09(Race):
    cast=('ke',); C=(1.15,18.)
    def hoeat(s,r,T,t):
        # hoe: raised, strike, rest upright in right hand
        up=(wp(r,T,(-.14,-.42,1.42)),np.array([.15,-.45,1.])); dn=(wp(r,T,(-.10,-.55,.93)),np.array([.05,-.86,-.55])); rs=(wp(r,T,(-.46,-.30,1.10)),np.array([-.06,-.02,1.]))
        u=1-ease(t,.0,.26)**1.5; G=lerp3(dn[0],up[0],u); d=lerp3(dn[1],up[1],u); v=ease(t,.48,.95); G=lerp3(G,rs[0],v); d=lerp3(d,rs[1],v); return G,wd(T,d/np.linalg.norm(d))
    def act(s,w,t):
        r=s.R['ke']; g=s.t0+t; P={}; tu=ease(t,.62,1.02); dg=62-66*tu; T=r.root(*s.C,dg); hp_=.05*bump(t,.62,1.02); ln=key(t,[(0,4),(.26,34),(.55,42),(.85,14),(1.05,2),(2.65,3)]); r.spine(P,ln,0,-10*ease(t,.8,1.1)); pel=key(t,[(0,.91),(.26,.84),(.6,.72),(.95,.90),(2.65,.91)]); T[1,3]-=(r.hipz-pel)*10
        for h,sg in(('L',1),('R',-1)): r.legik(P,h,wp(r,r.root(*s.C,dg),(sg*.17,-.18*sg*(1-.8*tu),.085+hp_*(1 if sg>0 else .5))),pole=wd(T,(sg*.3,-1,0)),foot=wd(T,(sg*.3,-1,0)))
        G,d=s.hoeat(r,T,t); s.hoe=(G,d); r.grip(P,'R',G,d,roll=0,pole=wd(T,(-.9,.2,-.8)))
        hd=ease(t,.36,.55); up=ease(t,.66,.98); g0=G-d*.38*(1-hd) if True else G; grd=wp(r,T,(.18,-.62,.30)); shw=wp(r,T,(.21,-.40,1.30+.02*sin(t*5))); L=lerp3(lerp3(G+d*.34,grd,hd),shw,up); s.rad=L
        r.grip(P,'L',L,lerp3(wd(T,(.1,-.5,.8)),wd(T,(-.10,-.15,1.)),up),roll=0,pole=wd(T,(.9,.2,-.8)))
        m=talk(g,[4]); P['jaw']=jawrot(m); lens=(-1.1,15.6,1.6); r.look(P,lerp3((s.C[0]+.7,s.C[1],.2),lens,ease(t,.55,.9)),.85,tilt=5*ease(t,1.0,1.3)-4*ease(t,1.9,2.2)); e=face(t,9,brow=.6*ease(t,.9,1.2),smile=.8*ease(t,.9,1.4),outer=.3,m=m); return P,T,e
    opts={'ke':dict(wind=lambda f:(5*sin(f*.2),0,3))}
    def build(s):
        from places import garden,sign,put,radish; from sets import empty; garden('gold',near=(8,34),dens=1.,beyond=False,gate=False); s.mkhoe(); s.sg=sign('s9',['SẾP ĐỘI LÀM VƯỜN','SẾP CỦA ĐAO PHỦ'],(.88,19.45,0),-.42,1.12,.54,1.06); s.ro=put(radish(True,5),(0,0,0),0,1.5)
    def frame(s,t):
        s.put_hoe('ke',t); 
        from mathutils import Euler
        up=ease(t,.5,.98); s.ro.location=tuple(s.rad+np.array([0,0,-.01])); s.ro.rotation_euler=(.12*sin(t*6)*(1-up)+.1,.12,t*1.2); u=ease(t,0,2.65); k=.02*exp(-abs(t-.27)*14); return (-.95+.62*u,15.05+.62*u,1.10+.42*u+k),(.80,18.,1.02+.20*u),-2+3*u,35
    def hoeobj(s,G,d,face_=(1,0,0)): Race.hoeobj(s,G,d,(1.,.3,0))
@shot(17.9,20.75)
class S10(Base):
    look='gold'; cov=.5; seed=2
    def build(s):
        from places import garden,rowboat,cushion,pierflag; garden('gold',near=(30,41),dens=.9,gate=False,pend=54.2); s.b=rowboat(); c=cushion('cu2','#b3202a',.36); c.parent=s.b; c.location=(0,0.,.27); c.rotation_euler=(0,0,.3); s.fl=pierflag(51.3,['ĐÍCH'],w=2.2,h=.80)
    def frame(s,t):
        g=ease(t,1.15,3.7)*7.5; s.b.location=(.15+.03*g,57.8+g,-.93+.03*sin(t*2.2)); s.b.rotation_euler=(.02*sin(t*1.7),.035*sin(t*2.1),-.03*ease(t,1.3,2.6)); c=mono(t,[(0,(.15,33.8,3.3)),(.5,(.12,39.6,5.9)),(1.0,(.05,43.7,5.3)),(1.6,(-.10,46.0,3.6)),(2.85,(-.22,47.3,2.35))]); g_=mono(t,[(0,(0,45,3.3)),(.5,(0,48.5,2.9)),(1.0,(.0,51.5,2.4)),(1.6,(.05,53.6,1.3)),(2.85,(.12,57.5,1.05))]); return c,g_,mono(t,[(0,-3),(1.2,2),(2.85,-1)]),mono(t,[(0,27),(1.1,31),(2.85,35)])
# ------------------------------------------------------------------ the waiting room (history light)
SX,SY=-.36,2.52; KX,KY=.62,2.46; SH=.45; BK=.42
class Room(Base):
    look='room'; cov=.52; seed=4; cast=('salih','ke')
    def sitS(s,t,lean=3,x=SX,**k): r=s.R['salih']; P,T=r.seat(x,SY,0,SH,lean+1.2*sin(t*3.2),spread=.20,feet=.46); return r,P,T
    def sitK(s,t,lean=3,**k): r=s.R['ke']; P,T=r.seat(KX,KY,0,BK,lean+.8*sin(t*2.1+1),spread=.10,feet=.46); return r,P,T
    def lap(s,r,P,T,t,seat,hs='LR',x=0):
        for h in hs: sg=1 if h=='L' else -1; c=wp(r,T,(0,0,0)); r.armfwd(P,h,np.array([c[0]+sg*.17,SY-.30,seat+.225]),(-sg*.25,-1,-.12),(0,.1,-1),pole=(sg*1.,.5,-.4),cv=22)
    def optsfor(s,w): return dict(boxes=[wbox(-1.05,SY-.30,0.,.30,3.1,SH)] if w=='salih' else [wbox(KX-.30,KY-.24,0.,KX+.30,KY+.30,BK)],ground=0.)
    def rset(s,**k):
        from room import room; return room(s,**k)
@shot(20.75,23.05)
class S11(Room):
    cast=('salih',)
    def act(s,w,t):
        r,P,T=s.sitS(t,8+4*sin(t*9)*exp(-t*.5)); s.lap(r,P,T,t,SH); u=.8*(1-ease(t,1.6,2.2)); r.look(P,lerp3((-.2,-3,1.0),(.3,-4,1.5),ease(t,1.5,1.9)),.8); e=face(t,3,inner=.7,brow=.3,wide=.3,m=(.35*u+.2*sin(t*9)*u,.2,0)); P['jaw']=jawrot((.45*u,0,0)); return P,T,e
    def build(s): s.rset(front=True,signs=True)
    def frame(s,t):
        s.flip(t); s.wall(t,.80,1.20); u=ease(t,.0,2.3); k=.03*exp(-abs(t-1.2)*12); v=ease(t,1.15,2.3); return (.30-.38*u-.10*v,-5.0+.9*u+1.75*v,1.55-.18*u+k),(-.12*v,1.4,1.55-.24*u-.06*v),1-1.5*u,33+2*u
@shot(23.05,24.85)
class S12(Base):
    look='noon'; cov=.5; seed=5; az=148; el=46; cast=('ke#legs',); V=5.2
    def y(s,t): return -4.+s.V*t
    def act(s,w,t): r=s.R[w]; P,T=runner(r,'run',t,.12*sin(t*4),s.y(t),180,0,1.32,lean=0); return P,T,{}
    def build(s):
        from places import garden,palace; from room import scroll; garden('noon',near=(-9,26),dens=.9,beyond=False); palace(-13.5); s.sc=scroll()
    def frame(s,t): 
        y=s.y(t); s.sc.update(s,t); u=t/1.8; return mono(t,[(0,(-.85,3.4,.80)),(.9,(-.72,5.7,.95)),(1.8,(-.55,8.1,1.15))]),mono(t,[(0,(.05,-2.5,1.35)),(.9,(.02,1.2,1.30)),(1.8,(.0,5.2,1.35))]),3-5*u,28
@shot(24.85,28.0)
class S13(Room):
    def act(s,w,t):
        if w=='ke': r,P,T=s.sitK(t); s.lap(r,P,T,t,BK); r.look(P,(SX,SY-.2,1.3) if t>1.2 else (KX-.6,-1,1.2),.8); return P,T,face(t,8,brow=.1,smile=.1)
        r,P,T=s.sitS(t,5); r.spine(P,2*sin(t*2.6),5*sin(t*1.9)); s.lap(r,P,T,t,SH); k=ease(t,1.5,2.6); r.look(P,(SX+.15+.25*sin(t*1.9),-1.2,1.2),.8,eyes=(SX+.5*sin(t*1.3),-1,1.35),tilt=6*sin(t*1.9)); return P,T,face(t,3,inner=.8,brow=.1,squint=.35*k,sad=.7*k,wide=.2*(1-k),m=(.0,.35*k,0))
    def build(s): s.rset()
    def frame(s,t): s.sick('salih',.72*ease(t,1.75,2.75)); return mono(t,[(0,(1.15,-1.15,1.50)),(1.3,(.45,.25,1.36)),(2.2,(-.10,1.28,1.29)),(3.15,(-.22,1.42,1.28))]),mono(t,[(0,(-.1,3.,1.22)),(1.3,(-.25,2.5,1.24)),(3.15,(SX+.02,SY,1.27))]),mono(t,[(0,-2),(3.15,2.5)]),mono(t,[(0,30),(3.15,38)])
@shot(28.0,30.05)
class S14(Room):
    cast=('salih',)
    def act(s,w,t):
        r=s.R[w]; v=1.28; y=2.55+v*1.0*max(0,t-.18); P,T=runner(r,'walk',max(0,t-.18),-1.2,y,180,.1,1.05,z=0.,lean=2); r.relaxed(P) if False else None; r.look(P,(-1.2,12,1.4) if t<1.2 else (.4,y+1.5,1.5),.8); return P,T,face(t,3,smile=.5)
    def optsfor(s,w): return dict(ground=0.,wind=lambda f:(4*sin(f*.2),0,4))
    def build(s): s.rset(boat=True)
    def frame(s,t): s.doorL(ease(t,.0,.32)); s.bt(t); u=t/2.05; return mono(t,[(0,(-.55,.10,1.50)),(2.05,(-.85,1.65,1.62))]),mono(t,[(0,(-1.12,3.0,1.35)),(2.05,(-1.10,6.,1.15))]),1-2*u,30
@shot(30.05,32.1)
class S15(Room):
    cast=('ke',)
    def act(s,w,t):
        r=s.R[w]; P={}; T=r.root(1.2,3.62-.32*ease(t,.15,.6)+.25*ease(t,1.35,1.8),0,.10); r.spine(P,8+22*ease(t,.4,.85)*(1-.9*ease(t,1.25,1.6))); c=s.cush(t)
        for h,sg in(('L',1),('R',-1)):
            hl=ease(t,1.05,1.3); q=c+np.array([sg*.25,.02,-.02]); r.armfwd(P,h,lerp3(q+[sg*.03,.10,0],wp(r,T,(sg*.24,-.22,.95)),hl),(-sg*.35,-1,-.05),(-sg*.6,0,.8) if hl<.5 else (-sg*1.,0,0),pole=(sg*1.,.4,-.8),cv=22)
        r.look(P,(1.2,1.9,.7) if t<1.2 else (.9,0,1.5),.8); return P,T,face(t,8,sad=.3,brow=-.2,inner=.3)
    def cush(s,t): return lerp3((1.2,2.98,1.05),(1.2,2.33,.545),ease(t,.3,.98))
    def optsfor(s,w): return dict(ground=.1)
    def build(s): from places import cushion; s.rset(chair=True); s.cu=cushion('cu3','#b3202a',.25)
    def frame(s,t): s.doorL(1-ease(t,0.,.25)); s.doorR(ease(t,-.21,.15)); s.cu.location=tuple(s.cush(t)); u=t/2.05; return mono(t,[(0,(.10,.35,1.45)),(2.05,(.62,.62,1.34))]),mono(t,[(0,(1.0,2.9,1.15)),(2.05,(1.15,2.4,.98))]),-1.5+2.5*u,30
@shot(32.1,36.15)
class S16(Room):
    def act(s,w,t):
        g=s.t0+t; ku=ease(t,2.75,3.15)*(1-ease(t,3.28,3.62))
        if w=='salih':
            r,P,T=s.sitS(t,3+10*ku); m=talk(g,[5]); P['jaw']=jawrot(m); s.lap(r,P,T,t,SH,'R'); pr=ease(t,3.05,3.3)*(1-.0); lapL=np.array([SX+.17,SY-.30,SH+.225]); sh=s.bone('ke',t,'upperarm01.R')+np.array([.03,-.06,.172]) if t>2.7 else lapL; r.armfwd(P,'L',lerp3(lapL,sh,pr),lerp3((-.2,-1,-.1),(.9,-.25,.12),pr),(0,.05,-1),pole=(.2,.4,-1),cv=16)
            r.look(P,lerp3((SX,-2,1.2),(KX,KY-.3,1.36+.2*ku),ease(t,.35,.65)),.82); return P,T,face(t,3,brow=.5*ease(t,.4,.8)+.4*ku,inner=.3+.5*ku,squint=.2*(1-ku),wide=.6*ku,m=m,sad=.2)
        r,P,T=s.sitK(t,3+16*ku); T[1,3]+=2.6*ku; m=talk(g,[6]); P['jaw']=jawrot(m)
        for h,sg in(('L',1),('R',-1)): f=np.array([KX+sg*.10,KY-.46,.085]); r.legik(P,h,f,pole=(sg*.18,-1,.55),foot=(sg*.22,-1,0))
        s.lapk(r,P,T,t); r.look(P,lerp3((KX-.2,-2,1.25),(SX,SY-.35,1.32),ease(t,.55,.9)*(1-ease(t,2.55,2.8))),.8,eyes=(SX,SY-.3,1.3) if .6<t<2.6 else (KX,-2,1.35),nod=4*bump(t,1.4,1.8)); return P,T,face(t,8,brow=.35+.4*bump(t,1.5,2.3),smile=.35*ease(t,1.3,1.8),m=m)
    def lapk(s,r,P,T,t):
        for h,sg in(('L',1),('R',-1)): r.armfwd(P,h,wp(r,T,(sg*.17,-.27,.0))*[1,1,0]+[0,0,BK+.235+.05*(T[1,3]-(BK+.115-r.hipz-r.floor)*10)/10],(-sg*.25,-1,-.12),(0,.1,-1),pole=(sg*1.,.5,-.4),cv=22)
    def build(s): s.rset()
    def frame(s,t): s.doorL(1-ease(t,-.1,.14)); s.doorR(1-ease(t,-.05,.17)); k=.02*exp(-max(0,t-.14)*9); u=t/4.05; return mono(t,[(0,(.50,-.62,1.42)),(.35,(.48,-.45,1.41)),(.85,(.42,.55,1.36)),(1.55,(.36,.70,1.35)),(1.92,(-.02,.72,1.36)),(2.62,(.02,.82,1.35)),(3.05,(.02,-.20,1.36)),(4.05,(-.02,.02,1.34))])+[k*sin(t*80),0,k*cos(t*70)],mono(t,[(0,(.13,2.5,1.10)),(.35,(.10,2.5,1.12)),(.85,(SX+.06,2.5,1.23)),(1.55,(SX+.08,2.5,1.24)),(1.92,(KX-.03,2.45,1.19)),(2.62,(KX-.05,2.45,1.21)),(3.05,(.16,2.5,1.16)),(4.05,(.17,2.5,1.13))]),mono(t,[(0,1.5),(.85,-1),(1.55,-1.5),(1.92,1.5),(2.62,1.),(4.05,-1.5)]),mono(t,[(0,30),(.35,30),(.85,36),(2.62,37),(3.05,31),(4.05,30)])
@shot(36.15,38.35)
class S17(Room):
    def act(s,w,t):
        g=s.t0+t; r=s.R[w]; P={}
        if w=='ke':
            u=back(t,.0,.42,1.2); T=r.root(.13,1.55-.42*u,3,.12); r.spine(P,8+30*u,0,3*sin(t*2)); m=talk(g,[6]); P['jaw']=jawrot(m); r.relaxed(P,'L'); r.armfwd(P,'R',wp(r,T,(-.20,-.44-.1*u,1.30)),wd(T,(.35,-.4,.9)),wd(T,(.4,.7,.1)),pole=wd(T,(-.9,.2,-1)),cv=(8,60,68,70),th=(26,40,40)); lens=(.02,-.38,1.43); r.look(P,lens,1.,tilt=9*ease(t,.7,1.1)); return P,T,face(t,8,brow=.85*ease(t,.3,.7),outer=.4,squint=.15,m=m,smile=.15)
        u=back(t,.86,1.18,2.2); T=r.root(-.62+.0*u,1.62,14,.12); T=r.root(-1.42+.82*u,1.46,16,.12); r.spine(P,20,-10*u); r.relaxed(P); r.look(P,(.02,-.38,1.42),1.,tilt=-12*u); return P,T,face(t,3,brow=.9,inner=.4,wide=.9,m=(.0,.3,0),blink_=t>1.6)
    def optsfor(s,w): return dict(ground=.12)
    def build(s): s.rset()
    def frame(s,t): u=t/2.2; return (.02+.03*u,-.42+.16*u,1.43),(-.10,1.2,1.36),-2+3*u,27
@shot(38.35,39.75)
class S18(Base):
    look='room'; cast=('ke',)
    def act(s,w,t):
        r=s.R[w]; T=r.root(.42,.78,24,0.); P={}; r.spine(P,30); k=max(bump(t,.18,.42),bump(t,.46,.70)); tip=np.array([.13,.02,.98+.10*(1-k) if t<.75 else .98+.10+.1*ease(t,.75,1.)]); r.relaxed(P,'L'); f=np.array([-.55,-.62,-.55]); r.armfwd(P,'R',tip-f/np.linalg.norm(f)*.185,f,(-.5,.2,-.8),pole=(-.2,.6,.8),cv=(6,72,76,78),th=(30,45,45)); r.look(P,(0,0,.95),.9); return P,T,face(t,8,brow=.5)
    def build(s): from room import booktable; s.bk=booktable(); 
    def frame(s,t): s.bk(t); u=t/1.4; return mono(t,[(0,(-.44,-.94,1.88)),(1.4,(-.26,-.74,1.66))]),mono(t,[(0,(-.05,.05,.93)),(1.4,(-.03,.05,.93))]),-3+4*u,34
# ------------------------------------------------------------------ back to 1755, then the real button
@shot(39.75,42.75)
class S19(Osman):
    def feet(s,t): u=(t*1.62)%1.; return .52*4*u*(1-u) if u<.86 else .52*4*u*(1-u)*(1-u)/.14
    def cap_(s,t): u=(t*1.62)%1.; return .12*bump(u if u>.5 else u+1,.94,1.12)
    def act(s,w,t):
        r=s.R[w]; f=s.feet(t); P,T=Jump.pose(r,t,f,.66+.18*min(1,f*3),0,lean=14-10*min(1,f*2.5),cap=s.cap_(t),deg=6*sin(t*2)); 
        for h,sg in(('L',1),('R',-1)): r.armfwd(P,h,wp(r,T,(sg*(.52+.1*f),-.18,1.12+.75*f)),wd(T,(sg*.7,-.4,.4)),wd(T,(0,-.5,-.8)),pole=wd(T,(sg*.5,.5,-1)),cv=14)
        r.look(P,(0,-2.4,1.0),.8,nod=6); return P,T,face(t,1,inner=.9,brow=.2,sad=.3,squint=.25,m=(.55+.3*sin(t*10),.25,0),blink_=False)
    opts={'osman':dict(drag=2.2,wind=lambda f:(4*sin(f*.3),6*cos(f*.42),0))}
    def build(s): from room import underground; s.btn,s.cap=underground(s)
    def frame(s,t): c=s.cap_(t); s.cap.location=(0,0,-c); s.under(t,c); u=ease(t,.95,2.35); return lerp3((-.35,-6.1,2.35),(.12,-5.15,-1.28),u),lerp3((0,0,1.55),(.0,-1.6,-1.42),u),-1.5+3*t/3,lerp(35,37,u)
def lerp(a,b,u): return a+(b-a)*u
@shot(42.75,45.0)
class S20(Room):
    cast=('salih','ke','mahmud')
    def press(s,t): return ease(t,.18,.42)-.45*ease(t,.55,.75)+.45*ease(t,.95,1.2)-ease(t,1.75,2.05)*.8
    def act(s,w,t):
        k=s.press(t); 
        if w=='mahmud': # only the shoe shows
            r=s.R[w]; P={}; c=3.34-.10*k; T=r.root(.22,1.42,0,c-.07); r.spine(P,7,0,2*sin(t*2)); lf=max(0,1-k); r.legik(P,'L',(.12,1.18-.05*lf,c+.085+.17*lf),pole=(.1,-1,.3),foot=(.05,-1,-.45*lf)); r.legik(P,'R',(.50,1.60,c+.085),pole=(.2,-1,.2),foot=(-.2,-1,0))
            for h,sg in(('L',1),('R',-1)): r.armfwd(P,h,wp(r,T,(sg*.42,-.16,1.02+.03*sin(t*5+sg))),wd(T,(sg*.7,-.5,-.1)),wd(T,(0,0,-1)),pole=wd(T,(sg*.7,.6,-.6)),cv=14)
            r.look(P,(.12,.7,3.3),.75); return P,T,face(t,4,brow=.4)
        if w=='ke': r,P,T=s.sitK(t); s.lap(r,P,T,t,BK); r.look(P,(-1.2,2.9,1.2),.8); return P,T,face(t,8,brow=.3+.3*k)
        up=ease(t,1.0,1.35)*(1-ease(t,1.72,2.05)); r,P,T=s.sitS(t,4+20*up); T[1,3]+=2.6*up
        for h,sg in(('L',1),('R',-1)): r.legik(P,h,(SX+sg*.2,SY-.46,.085),pole=(sg*.18,-1,.55),foot=(sg*.22,-1,0))
        for h,sg in(('L',1),('R',-1)): r.armfwd(P,h,(SX+sg*.17,SY-.32,SH+.225+.03*up),(-sg*.25,-1,-.12),(0,.1,-1),pole=(sg*1.,.5,-.4),cv=22)
        r.look(P,(-1.2,2.7,1.25) if t>.9 else (SX,-2,1.3),.85); return P,T,face(t,3,brow=.8*up+.2,wide=.6*up,inner=.4,smile=.3*up)
    def optsfor(s,w): return dict(ground=3.24) if w=='mahmud' else Room.optsfor(s,w)
    def build(s): s.rset(roof=True,gears=True)
    def frame(s,t): k=s.press(t); s.machine(k); s.doorL(.33*max(0,k)*ease(t,.9,1.1)); return mono(t,[(0,(.65,-5.1,4.6)),(.8,(.45,-5.0,4.0)),(1.45,(.05,-3.6,2.0)),(2.25,(-.12,-2.55,1.72))]),mono(t,[(0,(.05,1.5,3.35)),(.8,(0,1.5,2.75)),(1.45,(-.22,2.3,1.60)),(2.25,(-.30,2.4,1.46))]),mono(t,[(0,2),(2.25,-1.5)]),35
@shot(45.0,47.8)
class S21(Base):
    look='noon'; cov=.5; seed=6; az=148; el=46; cast=('ke','ke#legs'); V=4.4
    def y(s,t): return -2+s.V*t
    def sy(s,t): return s.y(t)-2.3+3.7*ease(t,.2,1.95)+max(0,t-1.95)*.6
    def act(s,w,t):
        r=s.R[w]
        if w!='ke': y=s.sy(t); P,T=runner(r,'run',t,-.80,y,180,.2,1.3,lean=0); return P,T,{}
        fa=lin(t,1.92,2.5); y=s.y(min(t,2.0))+(3.4*(t-2.0) if t>2 else 0); P,T0=runner(r,'run',min(t,2.0),.50,y,180,.45,1.,lean=6); T=T0; m=(.5*ease(t,1.95,2.1),0,0)
        if t>1.92: a=82*fa**1.7; T=r.root(.50,y,180,-.05*fa,pitch=a,piv=.25); Q,h,k=r.clip('run',2.0); P=r.rel(Q,T[:3,:3]); r.spine(P,-14*fa)
        G,d=hoe_on_shoulder(r,P,T,t); s.hoe=(G,d)
        if t>1.92: u=ease(t,1.92,2.15); [r.armfwd(P,h,wp(r,T,(sg*.42,-.45,1.62)),wd(T,(sg*.3,-.5,1)),wd(T,(0,-1,0)),pole=wd(T,(sg*1.,.3,0)),cv=6,u=u) for h,sg in(('L',1),('R',-1))]
        r.look(P,(-.7,s.y(t)+3.,1.5) if t<.9 else ((-.80,s.sy(t),1.4)),.9); P['jaw']=jawrot((max(m[0],.25*ease(t,.9,1.2)),0,0)); return P,T,face(t,8,brow=.9*ease(t,.8,1.1),inner=.6*ease(t,1.8,2.),wide=.8*ease(t,.9,1.2),m=(max(m[0],.3*ease(t,.9,1.2)),0,.2))
    def optsfor(s,w): return dict(wind=lambda f:(5*sin(f*.3),0,18),drag=1.8,ground=0.)
    def build(s):
        from places import garden,palace,put,pumpkin; from room import scroll; garden('noon',near=(-6,30),dens=.9,beyond=False,gate=False); palace(-12); s.sc=scroll(); Race.mkhoe(s); s.pk=put(pumpkin(0),(.42,s.y(2.0)+.35,0),0,1.35)
    def frame(s,t):
        s.act('ke',t); G,d=s.hoe; q=max(0,t-2.0); Race.hoeobj(s,G+np.array([.15*q,2.2*q,1.0*q-4.9*q*q*.5]),d+np.array([0,1.2*q,0])*1.0); s.sc.update(s,t); y=s.y(min(t,2.05)); s.pk.location=(.42+.3*q,s.y(2.0)+.35+3.4*eout(q,0,.8)*.8,.0+max(0,1.1*q-3.2*q*q)); k=ease(t,1.95,2.45); return (mono(t,[(0,.10),(1.9,.30),(2.8,.62)]),y+3.75+.55*k,1.35-.10*t-.35*k),(mono(t,[(0,-.05),(1.5,-.16),(2.3,.36),(2.8,.45)]),y+.9*k,1.15-.75*k),mono(t,[(0,2),(2.8,-3)]),27
# ------------------------------------------------------------------ 1822: the bill, then the loop
@shot(47.8,50.0)
class S22(Base):
    cast=('mahmud',); look='plaza'; cov=.5; seed=1
    def act(s,w,t):
        r=s.R[w]; g=s.t0+t; P,T=r.seat(0,-1.36,0,.64,7,spread=.17,feet=.42); m=talk(g,[7]); P['jaw']=jawrot(m); 
        for h,sg in(('L',1),('R',-1)): r.legik(P,h,(sg*.17,-1.70,.34+.085),pole=(sg*.30,-1,.9),foot=(sg*.25,-1,0))
        u=back(t,.72,1.05,1.4); r.armfwd(P,'R',lerp3((-.18,-1.66,.90),(-.26,-2.04,1.20+.02*sin(t*6)),u),lerp3((.25,-1,-.12),(.12,-1,.10),u),lerp3((0,.1,-1),(0,.0,1.),u),pole=(-1,.3,-.7),cv=10,th=(0,5,5)); r.armfwd(P,'L',(.20,-1.66,.90),(-.25,-1,-.12),(0,.1,-1),pole=(1.,.5,-.4),cv=22)
        r.look(P,(.35,-5,1.45),.9,tilt=6*ease(t,.8,1.1),nod=5*bump(t,.0,.45)); return P,T,face(t,4,brow=.75*ease(t,.75,1.),outer=.4,smile=.35,squint=.1,m=m)
    def optsfor(s,w): return dict(boxes=[wbox(-.9,-1.50,0,.9,1.2,.64),wbox(-1.4,-1.84,0,1.4,1.2,.35)],ground=0.,rest=(0,-2.45))
    def build(s):
        from places import plaza,sign; s.btn,s.cap=plaza(); sign('s22',['VUA NĂM 1822'],(1.62,-2.0,0),-.28,1.12,.40,.62)
    def frame(s,t): return mono(t,[(0,(.72,-4.75,1.30)),(.6,(.60,-4.45,1.34)),(1.15,(.40,-3.62,1.44)),(2.2,(.30,-3.45,1.45))]),mono(t,[(0,(.05,-1.4,1.06)),(.6,(.05,-1.4,1.08)),(1.15,(.0,-1.5,1.22)),(2.2,(-.01,-1.5,1.24))]),mono(t,[(0,1.5),(2.2,-1.5)]),36
@shot(50.0,52.05)
class S23(Room):
    def act(s,w,t):
        g=s.t0+t; m=talk(g,[8])
        if w=='salih': r,P,T=s.sitS(t); s.lap(r,P,T,t,SH); r.look(P,(KX,KY-.2,.35) if t>1.25 else (KX,KY-.2,1.3),.85); return P,T,face(t,3,brow=.8*ease(t,1.2,1.5))
        r,P,T=s.sitK(t,3); P['jaw']=jawrot(m); s.lap(r,P,T,t,BK); q=ease(t,.95,1.35)
        for h,sg in(('L',1),('R',-1)): r.legik(P,h,(KX+sg*(.10+.36*q),KY-.46+.10*q,.085),pole=(sg*(.18+.75*q),-1,.55),foot=(sg*(.22+.6*q),-1,0));
        a=key(t,[(0,(KX,-2,1.3)),(.35,(KX+1.4,-1.2,1.3)),(.75,(KX-1.3,-1.2,1.25)),(1.05,(KX,-2,1.35)),(2.05,(KX,-2,1.35))]); r.look(P,(KX+.1*sin(t*3),-2,1.3),.6,eyes=a); return P,T,face(t,8,brow=.6,inner=.6,smile=.55*ease(t,.9,1.2),m=m,blink_=t<.2)
    def optsfor(s,w):
        o=Room.optsfor(s,w)
        if w=='ke': o['grab']=[((0,-3.9,1.9),1.15,lambda M: w2m(np.array([KX,KY-.44,.50])*(1-s.hq)+np.array([KX,KY-.30,.71])*s.hq))]
        return o
    def build(s): s.rset(spine=True)
    def frame(s,t): u=ease(t,.95,1.45); return lerp3((KX-.05,.62,1.38),(KX+.10,.80,.62),u),lerp3((KX,KY,1.22),(KX+.02,KY,.33),u),-1+2*t/2,36
@shot(52.05,54.8)
class S24(Osman):
    cast=('mahmud',)
    def feet(s,t): 
        if t<1.72: return 0.
        u=(t-1.72)/1.03; return 1.18*eout(u,0,.62)
    def act(s,w,t):
        r=s.R[w]; f=s.feet(t); lift=ease(t,.12,.5)*(1-ease(t,1.25,1.55)); sq=key(t,[(0,.86),(1.45,.86),(1.70,.60),(1.86,.86),(2.35,.60),(2.75,.60)]); P,T=Jump.pose(r,t,f,sq,0,lean=key(t,[(0,2),(.5,6),(1.5,4),(1.70,24),(1.9,-2),(2.75,4)]),deg=8*sin(0)*ease(t,2,2.7),wob=ease(t,2.2,2.7))
        if lift>0: r.legik(P,'R',(-.16,-.30-.10*sin(t*3)*lift,BT+.085+.40*lift),pole=(-.3,-1,.3),foot=(-.15,-1,-.35*lift+.12*sin(t*9)*lift))
        for h,sg in(('L',1),('R',-1)):
            p=key(t,[(0,(.30,-.22,.95)),(.5,(.52,-.12,1.12)),(1.3,(.50,-.12,1.10)),(1.7,(.45,.15,.95)),(2.0,(.55,-.15,1.80)),(2.75,(.60,-.12,1.72))]); r.armfwd(P,h,wp(r,T,(sg*p[0],p[1],p[2]+.03*sin(t*9+sg)*ease(t,2,2.7))),wd(T,(sg*.8,-.35,.45)),wd(T,(0,-.5,-.75)),pole=wd(T,(sg*.4,.5,-1)),cv=10,th=(2,4,4))
        r.look(P,(0,-1.0,.7) if .3<t<1.0 else ((.2,-5,2.2) if t<1.7 else lerp3((0,-1.6,.8),(-.42,-2.4,3.1),ease(t,1.95,2.3))),.88,tilt=5*bump(t,1.0,1.6)); return P,T,face(t,4,brow=.4+.5*bump(t,.9,1.6),outer=.5*bump(t,.9,1.6),smile=.7*ease(t,.3,.6)*(1-ease(t,1.7,1.9)),wide=.9*ease(t,1.9,2.2),inner=.6*ease(t,1.9,2.2),m=(.85*ease(t,1.95,2.3),0,.2))
    opts={'mahmud':dict(drag=2.4,wind=lambda f:(4*sin(f*.3),(0 if f<41 else 26 if f>52 else 4),0))}
    def build(s): s.set()
    def frame(s,t): s.cap.location=(0,0,-.06*bump(t,1.6,1.85)); c=mono(t,[(0,(1.05,-3.35,1.55)),(1.3,(.45,-3.55,1.75)),(1.95,(-.05,-3.75,2.45)),(2.75,(-.42,-2.30,3.12))]); return c,mono(t,[(0,(0,-.1,1.20)),(1.3,(0,-.1,1.42)),(1.95,(0,0,1.95)),(2.75,(0,0,2.82))]),mono(t,[(0,1.5),(2.75,-3)]),mono(t,[(0,36),(1.3,35),(2.75,31)])
def optsof(s,w):
    if hasattr(s,'optsfor'): return dict(s.optsfor(w))
    return dict(s.opts.get(w,{}))
def simulate(n,force=False):
    s=SHOTS[n](); N=s.f1-s.f0+1
    for w in s.cast:
        fp=DP+f'data/sim_{n}_{w}.npz'
        if w.endswith('#legs') : continue
        r=s.R[w]; o=optsof(s,w); lift=o.pop('lift',None); g=o.pop('ground',None); q=o.pop('rest',None); o['rest']=fk(r.sk,{},r.root(*q)) if q else None; S_=Sim(r.g,r.sk)
        def poses(f): s.hq=ease(f/FPS,.95,1.3); P,T=s.act(w,f/FPS)[:2]; return fk(r.sk,P,T)
        t=time.time(); X=S_.run(poses,out=N,ground=None if g is None else g*10,**o); np.savez_compressed(fp,X=X.astype('f2') if False else X); print(n,w,X.shape,'%.1fs'%(time.time()-t),'nan' if not np.isfinite(X).all() else 'ok','span',np.round(X.min((0,1))/10,2),np.round(X.max((0,1))/10,2))
if __name__=='__main__':
    for n in (sys.argv[1:] or SHOTS): simulate(n)
