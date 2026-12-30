# python shoot.py SHOT[,SHOT] mode w h spp threads [step|frames a,b,c] -> fr/<mode>/<global frame>.jpg|png
import sys,os,time
import film; from film import *
from places import *
import people,cast
SL=dict(S01=.5,S19=.5,S24=.5,S22=.8,S23=.8,S14=2.); NM=['']
def actor(w):
    n=w.split('#')[0]
    if '#legs' not in w: people.SLIM=SL.get(NM[0],1.); return people.WHO[n]()
    people.SLIM=0.; old=cast.COV; cast.COV=[b for b in old if not b.startswith('upperleg')]; a=people.mk(n)[0]; cast.COV=old; people.shoes(a,'#8f1d22',1.2); people.leggings(a,'#f1e6cc'); import numpy as np
    k=np.zeros(len(a.F),'i4'); a.o.data.polygons.foreach_get('material_index',k); nm=[m.name for m in a.o.data.materials]; k[k==0]=nm.index('invis') if 'invis' in nm else 1; a.o.data.polygons.foreach_set('material_index',k); [setattr(x[2],'hide_render',True) for x in a.px]; a.legs=1; return a
def prep(n,w,h,spp,th):
    s=SHOTS[n](); reset(); setup(w,h,spp,th,exposure=s.exp); lib.S.cycles_curves.shape='RIBBONS'; c_=lib.S.cycles; c_.max_bounces=2; c_.diffuse_bounces=1; c_.glossy_bounces=1; c_.adaptive_min_samples=min(6,spp); s.cam=camera(35); s.name=n
    sky(s.look,s.cov,s.seed); sunat(s.az,s.el); s.A={}; s.build(); s.X={}; NM[0]=n
    for a in s.cast: 
        s.A[a]=actor(a); f=DP+f'data/sim_{n}_{a}.npz'; s.X[a]=np.load(f)['X'] if os.path.exists(f) and '#legs' not in a else None
    return s
def sunat(az,el):
    if az is None: return
    el,az=math.radians(el),math.radians(az); d=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el))); E_.sun.rotation_euler=d.to_track_quat('Z','Y').to_euler()
def frame(s,f):
    t=f/FPS
    for a in s.cast:
        P,T,e=s.act(a,t); X=s.X[a]; dress(s.A[a],P,None if X is None else X[min(f,len(X)-1)],T,e,(0,0,0))
    c,g,ro,ln=s.frame(t); look(s.cam,tuple(c),tuple(g),float(ro),lens=float(ln)); seatime(s.t0+t)
if __name__=='__main__':
    names,mode,w,h,spp,th=sys.argv[1].split(','),sys.argv[2],*map(int,sys.argv[3:7]); sel=sys.argv[7] if len(sys.argv)>7 else '1'; D=DP+f'fr/{mode}/'; os.makedirs(D,exist_ok=True)
    for n in names:
        t0=time.time(); s=prep(n,w,h,spp,th); N=s.f1-s.f0; fs=[int(x) for x in sel[1:].split(',')] if sel[0]=='f' else ([min(N-1,round(float(q)*(N-1))) for q in sel[1:].split(',')] if sel[0]=='u' else range(0,N,int(sel))); tb=time.time()-t0; tr=0;k=0
        for f in fs:
            p=D+f'{s.f0+f:05d}.png'
            if mode=='final' and os.path.exists(p): continue
            frame(s,f); tr+=render(p); k+=1
        print(n,'build %.1f render %.1f/f'%(tb,tr/max(1,k)),k,flush=True)
