# motion authoring: pure functions of time, no bpy.  World metres (z up) <-> MH dm (y up)
import spec
from spec import *
from math import sin,cos,pi,exp
import json
Zm=np.array([[1,0,0],[0,0,-1],[0,1,0]],float); 
def w2m(p): return Zm.T@np.asarray(p,float)*10
def w2d(d): return Zm.T@np.asarray(d,float)
def m2w(p): return Zm@np.asarray(p,float)/10
def ease(t,a=0.,b=1.): u=min(1,max(0,(t-a)/(b-a))) if b!=a else float(t>=a); return u*u*(3-2*u)
def lin(t,a,b): return min(1,max(0,(t-a)/(b-a)))
def eout(t,a,b): u=lin(t,a,b); return 1-(1-u)**3
def back(t,a,b,o=1.7): u=lin(t,a,b)-1; return 1+u*u*((o+1)*u+o)
def bump(t,a,b): u=lin(t,a,b); return sin(pi*u)
def key(t,ks):
    """smooth keyframes [(t,v)...] v scalar or tuple"""
    if t<=ks[0][0]: return np.asarray(ks[0][1],float)
    for (a,x),(b,y) in zip(ks,ks[1:]):
        if t<=b: u=ease(t,a,b); return np.asarray(x,float)*(1-u)+np.asarray(y,float)*u
    return np.asarray(ks[-1][1],float)
def mono(t,ks):
    """monotone cubic through keys (no stops at each key) for camera paths"""
    from scipy.interpolate import PchipInterpolator as Pc
    x=[k[0] for k in ks]; y=np.array([np.atleast_1d(np.asarray(k[1],float)) for k in ks]); q=Pc(x,y,axis=0)(min(max(t,x[0]),x[-1])); return q if len(q)>1 else float(q[0])
SP=1.08
WORDS=[dict(w=o['w'],a=o['a']/SP,b=o['b']/SP,turn=o['turn'],who=o['who']) for o in json.load(open(DP+'data/words_raw.json'))]
VOW={'a':(1,0,.2),'ă':(1,0,.2),'â':(.6,.1,.1),'e':(.65,0,.6),'ê':(.5,0,.6),'i':(.3,0,.9),'y':(.3,0,.9),'o':(.8,.6,0),'ô':(.6,.8,0),'ơ':(.55,.1,.2),'u':(.3,1,0),'ư':(.35,.2,.5)}
import unicodedata
def _v(w):
    w=unicodedata.normalize('NFD',w.lower()); w=''.join(c for c in w if c not in '\u0300\u0301\u0303\u0309\u0323'); w=unicodedata.normalize('NFC',w); q=[VOW[c] for c in w if c in VOW]; return q or [(.3,0,.3)]
_env=None
def env(t):
    global _env
    if _env is None:
        from scipy.io import wavfile; sr,y=wavfile.read(DP+'audio/raw16.wav'); y=y/32768.; h=160; r=np.sqrt(np.convolve(y*y,np.ones(480)/480,'same')[::h]); r=np.clip((20*np.log10(r+1e-5)+42)/24,0,1); _env=(np.arange(len(r))*h/sr/SP,r)
    return float(np.interp(t,*_env))
def talk(t,turns):
    """(jaw, pucker, wide) 0..1 at global time t for the given turn numbers"""
    a=np.zeros(3)
    for o in WORDS:
        if o['turn'] in turns and o['a']-.06<t<o['b']+.06:
            q=_v(o['w']); u=(t-o['a'])/max(.05,o['b']-o['a']); k=np.clip(u*len(q)-.5,0,len(q)-1); i=int(k); j=min(i+1,len(q)-1); v=np.array(q[i])*(1-(k-i))+np.array(q[j])*(k-i); w=np.clip(min(u+.25,1.25-u)*4,0,1); a=np.maximum(a,v*w)
    return a*(.25+.75*env(t))
def mouth(m,s=1.): j,p,w=m; return {'mouth-open':.55*j*s,'mouth-pursing':.75*p*s,'mouth-retraction':.35*w*s,'mouth-part-later':.25*j*s}
def jawrot(m,s=1.): return local((1,0,0),13*m[0]*s)
def blink(t,seed=0,ev=3.1):
    k=0
    for i in range(-1,40):
        c=i*ev+((i*7919+seed*104729)%97)/97*1.6; k=max(k,1-min(1,abs(t-c)/.085))
    return k
def face(t,seed=0,brow=0,inner=0,squint=0,wide=0,smile=0,sad=0,m=(0,0,0),blink_=True,outer=0,puff=0):
    b=blink(t,seed) if blink_ else 0; e={}
    c=min(1,b+squint*.5); e['eye-left-closure']=e['eye-right-closure']=c; e['eye-left-opened-up']=e['eye-right-opened-up']=wide*(1-b)
    for s in('left','right'): 
        if brow>0: e[f'eyebrows-{s}-up']=brow
        else: e[f'eyebrows-{s}-down']=-brow
        e[f'eyebrows-{s}-inner-up']=inner; e[f'eyebrows-{s}-extern-up']=outer
    e['mouth-corner-puller']=smile; e['mouth-depression']=sad
    for k,v in mouth(m).items(): e[k]=e.get(k,0)+v
    return e
class Rig:
    """one character: skeleton + grips"""
    def __init__(s,who):
        s.who=who; s.v,s.sk,s.g=spec.get(who); s.h=s.sk.h; s.floor=(s.v[:13380,1].min()-.06)/10; s.leg=(s.h['upperleg01.L'][1]-s.v[:13380,1].min())/10; s.gr={}
        s.hipz=s.h['upperleg01.L'][1]/10-s.floor
        for h in 'LR':
            c=curl(s.v,h,72,(20,50,55,-55)); M=fk(s.sk,c); w=s.h['wrist.'+h]; q=[np.mean([pt(M,f'finger{f}-1.{h}',s.h[f'finger{f}-1.{h}']),pt(M,f'finger{f}-2.{h}',s.h[f'finger{f}-2.{h}']),pt(M,f'finger{f}-3.{h}',s.h[f'finger{f}-3.{h}']),pt(M,f'finger{f}-3.{h}',s.sk.t[f'finger{f}-3.{h}'])],0) for f in(2,3,4,5)]; s.gr[h]=(np.mean(q,0)-w,(q[0]-q[3])/np.linalg.norm(q[0]-q[3]),c)
    def root(s,x=0,y=0,deg=0,z=0,pitch=0,roll=0,piv=0.9):
        """feet at world (x,y,z), facing -y rotated by deg about z. pitch/roll (deg) about height piv"""
        T=np.eye(4); R=rot((0,1,0),deg)@rot((1,0,0),pitch)@rot((0,0,1),roll); p=np.array([0,(piv+s.floor)*10,0]); T[:3,:3]=R; T[:3,3]=w2m((x,y,z-s.floor))+p-R@p; return T
    def clip(s,name,t,blend=None): 
        c=CL(name); q,h,k=c.at(t); return clip_pose(s.sk,q,c.d),h,k
    # ---- P builders (fn(m,hp)->R left-multiplied)
    def hold(s,Q): return world_to_P(Q)
    def rel(s,Q,R): # world rotations turned by root rotation R(3x3)
        return {b:(lambda m,hp,X=X:R@X@m[:3,:3].T) for b,X in Q.items()}
    def arm(s,P,h,T,Rw=None,pole=(0,1,-1),u=1.):
        """wrist to world T (m); Rw world rotation (MH axes) or None keep"""
        v=s.h; T=w2m(T); pole=w2d(pole); l1=np.linalg.norm(v['lowerarm01.'+h]-v['upperarm01.'+h]); l2=np.linalg.norm(v['wrist.'+h]-v['lowerarm01.'+h]); old={b:P.get(b) for b in('upperarm01.'+h,'lowerarm01.'+h,'wrist.'+h)}
        def f1(m,hp): return align((m[:3,:3]@v['lowerarm01.'+h]+m[:3,3])-hp,ik(hp,T,l1,l2,pole)[0]-hp)
        def f2(m,hp): return align((m[:3,:3]@v['wrist.'+h]+m[:3,3])-hp,T-hp)
        def f3(m,hp): return Rw@m[:3,:3].T if Rw is not None else np.eye(3)
        for b,f in(('upperarm01.'+h,f1),('lowerarm01.'+h,f2),('wrist.'+h,f3)):
            if u>=1 or old[b] is None: P[b]=f if u>=1 else (lambda m,hp,f=f:qslerp(np.eye(3),f(m,hp),u))
            else: P[b]=lambda m,hp,f=f,o=old[b]: qslerp((o(m,hp) if callable(o) else o),f(m,hp),u)
    def armfwd(s,P,h,T,fdir,pdir,pole=(0,1,-1),cv=18,th=(12,10,10),u=1.):
        """hand with fingers along fdir, palm facing pdir (world)"""
        w,i,k,pn=palm(s.v,h); a=s.h['finger3-1.'+h]-w; a/=np.linalg.norm(a); b=pn-(pn@a)*a; b/=np.linalg.norm(b); A=np.stack([a,b,np.cross(a,b)],1); f=w2d(fdir); f=f/np.linalg.norm(f); n=w2d(pdir); n=n-(n@f)*f; n/=np.linalg.norm(n); B=np.stack([f,n,np.cross(f,n)],1); P.update(curl(s.v,h,cv,th)); s.arm(P,h,T,B@A.T,pole,u)
    def grip(s,P,h,G,d,roll=0,pole=(0,1,-1),u=1.):
        """fist round a rod: rod point G, rod direction d (pinky->index)"""
        c,g,cu=s.gr[h]; dd=w2d(d); dd=dd/np.linalg.norm(dd); Rw=rot(dd,roll)@align(g,dd); P.update(cu); s.arm(P,h,m2w(w2m(G)-Rw@c),Rw,pole,u)
    def legik(s,P,h,T,pole=(0,-1,.2),foot=None):
        """ankle to world T; foot = world direction of toes"""
        v=s.h; T=w2m(T); pole=w2d(pole); l1=np.linalg.norm(v['lowerleg01.'+h]-v['upperleg01.'+h]); l2=np.linalg.norm(v['foot.'+h]-v['lowerleg01.'+h])
        P['upperleg01.'+h]=lambda m,hp: align((m[:3,:3]@v['lowerleg01.'+h]+m[:3,3])-hp,ik(hp,T,l1,l2,pole)[0]-hp); P['lowerleg01.'+h]=lambda m,hp: align((m[:3,:3]@v['foot.'+h]+m[:3,3])-hp,T-hp)
        if foot is not None:
            f=w2d(foot); f=f/np.linalg.norm(f); up=np.array([0,1.,0]) if abs(f[1])<.95 else np.array([0,0,-1.]); x=np.cross(up,f); x/=np.linalg.norm(x); B=np.stack([x,np.cross(f,x),f],1); d=v['toe2-1.'+h]-v['foot.'+h]; d=np.array([d[0],0,d[2]]); d/=np.linalg.norm(d); x0=np.cross([0,1.,0],d); A=np.stack([x0,[0,1.,0],d],1); P['foot.'+h]=lambda m,hp:(B@A.T)@m[:3,:3].T
    def look(s,P,target,u=1.,eyes=None,lim=62,tilt=0,nod=0):
        T=w2m(target); E=w2m(eyes) if eyes is not None else T
        def hd(frac,m,hp):
            f=m[:3,:3]@np.array([0,0,1.]); hc=m[:3,:3]@(s.h['eye.L']*[0,1,1])+m[:3,3]; d=T-hc; d/=np.linalg.norm(d); R=align(f,d); a=np.degrees(np.arccos(np.clip((np.trace(R)-1)/2,-1,1))); k=frac*u*min(1,lim/max(a,1e-3)); return qslerp(np.eye(3),R,k)
        on=P.get('neck01'); oh=P.get('head')
        P['neck01']=lambda m,hp: hd(.38,m,hp)@(on(m,hp) if on else np.eye(3))
        P['head']=lambda m,hp: (lambda R0: rot((R0@m[:3,:3])@np.array([0,0,1.]),tilt)@rot((R0@m[:3,:3])@np.array([1.,0,0]),nod)@R0)(hd(1.,m,hp))
        for e in 'LR':
            def fe(m,hp,e=e):
                f=m[:3,:3]@np.array([0,0,1.]); d=E-hp; d/=np.linalg.norm(d); R=align(f,d); a=np.degrees(np.arccos(np.clip((np.trace(R)-1)/2,-1,1))); return qslerp(np.eye(3),R,min(1,26/max(a,1e-3)))
            P['eye.'+e]=fe
    def spine(s,P,fwd=0,side=0,twist=0):
        for b in('spine05','spine04','spine03','spine02','spine01'):
            o=P.get(b); P[b]=(lambda m,hp,o=o: rot(m[:3,:3]@np.array([0,1.,0]),twist/5)@rot(m[:3,:3]@np.array([0,0,1.]),side/5)@rot(m[:3,:3]@np.array([1.,0,0]),fwd/5)@(o(m,hp) if callable(o) else np.eye(3)))
    def idle(s,P,t,seed=0,k=1.): s.spine(P,1.2*k*sin(t*1.9+seed),1.4*k*sin(t*1.1+seed*2),1.5*k*sin(t*.8+seed*3))
    def relaxed(s,P,arms='LR'):
        for h in arms: sg=1 if h=='L' else -1; P['upperarm01.'+h]=aim_(s,'upperarm01.'+h,'lowerarm01.'+h,(.26*sg,-1,.05)); P['lowerarm01.'+h]=aim_(s,'lowerarm01.'+h,'wrist.'+h,(.06*sg,-1,.32)); P.update(curl(s.v,h,20,(8,8,8)))
    def seat(s,x,y,deg,seat,lean=0,spread=.17,feet=.44,t=0):
        """sit: hips over (x,y) at seat height; returns P,root. facing dir from deg"""
        P={}; z=seat+.115-(s.hipz); R=s.root(x,y,deg,z); f=np.array([sin(math_r(deg)),-cos(math_r(deg)),0]); r=np.array([cos(math_r(deg)),sin(math_r(deg)),0]); 
        for h,sg in(('L',1),('R',-1)): s.legik(P,h,np.array([x,y,0])+f*feet+r*sg*spread+[0,0,.085],pole=tuple(f*1.+np.array([0,0,.55])+r*sg*.18),foot=tuple(f+r*sg*.22))
        s.spine(P,lean); return P,R
def math_r(d): return d*pi/180
def aim_(s,b,tip,d): 
    d=np.asarray(d,float); return lambda m,hp: align((m[:3,:3]@s.h[tip]+m[:3,3])-hp,(ROOTR(m) if False else np.eye(3))@d) if False else align((m[:3,:3]@(s.h[tip]-s.h[b])),m[:3,:3]@_restto(s,b,tip,d))
def _restto(s,b,tip,d): return np.asarray(d,float)
_CL={}
def CL(n):
    if n not in _CL: _CL[n]=Clip(n)
    return _CL[n]
def runner(r,name,t,x,y,deg,phase=0,rate=1.,z=0,lean=6):
    """locomotion clip in place at (x,y): P, root"""
    c=CL(name); Q,h,k=r.clip(name,t*rate+phase*c.dur); T=r.root(x,y,deg,z+(h[1]-1.)*r.leg); P=r.rel(Q,T[:3,:3]); 
    for hh in 'LR': P.update(curl(r.v,hh,38,(14,16,16)))
    if lean: r.spine(P,lean)
    return P,T
def speed(r,name,rate=1.): c=CL(name); return c.travel[2]*r.leg/c.dur*rate
