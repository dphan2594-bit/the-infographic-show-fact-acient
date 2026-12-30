# foley of the film: recorded sounds (vidIQ library, ids in audio/foley.txt) + synthesized lows -> audio/fx.wav ; python sound.py
import sys,json,subprocess; sys.path.insert(0,'../../nao-qua-mui/src'); import numpy as np, sfx
sfx.DUR=1315/24; sfx.N=int(sfx.SR*sfx.DUR); sfx.mix=np.zeros((sfx.N,2)); from sfx import *
D='../audio/lib/'; ST=json.load(open('../data/steps.json')); R=np.random.default_rng(5)
def lib(name,a=0,b=None,rate=1.,lo=40,hi=16000,fi=.004,fo=.05):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{D}{name}.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float); x=x[int(a*SR):None if b is None else int(b*SR)]
    if rate!=1: n=int(len(x)/rate); x=np.interp(np.arange(n)*rate,np.arange(len(x)),x)
    x=lp(hp(x,lo),hi); return x*env(len(x),fi,min(fo,len(x)/SR/2))
def loud(x,w=.05):
    n=int(w*SR); c=np.cumsum(np.r_[0,x**2]); return np.sqrt((c[n:]-c[:-n]).max()/n) if len(x)>n else np.sqrt((x**2).mean())
def lv(x,rms,cap=-3): x=x*db(rms)/loud(x); p=np.abs(x).max(); return x*min(1,db(cap)/p)
def pk(x): 
    n=int(.01*SR); e=np.convolve(x**2,np.ones(n),'same'); i=int(e.argmax()); k=max(0,i-int(.12*SR)); j=np.where(e[k:i+1]>.25*e[i])[0]; return (k+j[0])/SR if len(j) else i/SR
def hit(t,x,rms,pan=0,wet=0,d=1.): put(t-pk(x),lv(x,rms),0,pan,wet,d)        # the loudest moment lands on t
def lay(t,x,rms,pan=0,wet=0,d=1.): put(t,lv(x,rms),0,pan,wet,d)               # starts at t
def bed(name,t0,t1,rms,lo=80,hi=9000,rate=1.,a=0,fade=.10,pan=0):
    x=lib(name,a,None,rate,lo,hi,.001,.001); n=int((t1-t0+fade)*SR); xf=int(.5*SR); y=np.zeros(n+2*len(x)); f=np.sqrt(np.linspace(0,1,xf)); w=np.ones(len(x)); w[:xf]=f; w[-xf:]=f[::-1]; p=0
    while p<n: y[p:p+len(x)]+=x*w; p+=len(x)-xf
    y=y[:n]; y=y*db(rms)/np.sqrt((y**2).mean()); put(t0-fade/2,y*env(n,fade,fade,1.),0,pan)
def step(t,rms,surf,pan=0):
    if surf=='dirt': a=[(.86,1.12),(1.71,1.98),(2.46,2.74),(3.06,3.34)][int(R.integers(4))]; x=lib('step1',*a,R.uniform(1.0,1.2),lo=70,hi=9000)
    elif surf=='wood': a=[(1.86,2.1),(3.17,3.42),(5.63,5.88),(8.24,8.5)][int(R.integers(4))]; x=lib('runboot',*a,R.uniform(.85,.98),lo=60,hi=6000)
    hit(t,x,rms+R.uniform(-1.5,1.5),pan,.05,.5)
    if surf=='dirt': put(t,thud(.18,70),rms-7)
# ---- beds, one per place; each changes on the cut
SEA=(('waves',),); bed('waves',0,7.5,-39,hi=7000); lay(.5,lib('gull1',hi=9000),-39,-.5,.3); lay(5.0,lib('gull2',hi=9000),-42,.5,.35)
bed('birds',7.5,17.95,-40,lo=600); bed('waves',17.9,20.75,-34,hi=8000); lay(18.7,lib('gull1'),-36,.4,.25)
for a,b in((20.75,23.05),(24.85,38.35),(42.95,45.0),(50.0,52.05)): bed('waves',a,b,-41,lo=60,hi=1500,rate=.9)
bed('birds',23.05,24.85,-39,lo=600,a=3); bed('waves',38.35,39.75,-47,hi=800); bed('waves',39.75,41.0,-40,hi=7000,fade=.3); bed('birds',45.0,47.8,-39,lo=600,a=5); bed('waves',47.8,50.,-39,hi=7000); lay(48.1,lib('gull2'),-41,-.4,.3); bed('waves',52.05,sfx.DUR,-39,hi=7000,a=2); bed('waves',42.6,43.6,-39,hi=7000,fade=.3)
# ---- S01 the jump
for i in range(4): lay(.03+.48*i,lib('cloth2',.2,.95,1.25+.1*i,lo=250),-30,.2*(-1)**i)
lay(1.72,lib('wh_cloth2',rate=1.25),-26); hit(2.25,lib('slam',lo=50,rate=.72),-17,0,.12); put(2.24,boom(1.5,46),-13); hit(2.27,lib('impact',0,1.2,1.1,hi=5000,fo=.6),-24,0,.1); lay(2.43,lib('boing2',rate=.8),-25); lay(2.5,lib('cloth2',.2,.95,1.4,lo=250),-33); hit(3.29,lib('slam',lo=50,rate=.85),-25,0,.08); put(3.28,thud(.5,58),-19)
# S02 the cap still rings; S03 heads up
lay(3.46,lib('boing2',rate=.62,hi=3500),-34); lay(3.55,lib('cloth1',rate=1.1),-35); lay(5.50,lib('wh_paper',rate=1.1),-31,.3); lay(6.28,lib('cloth1',rate=1.0),-33); 
# ---- the race
lay(7.36,lib('wh_powder',rate=.85),-24)
for k,rms,p in(('S04_salih',-24,0),('S05_salih',-25,.3),('S05_ke',-27,-.3),('S06_salih',-30,.1),('S06_ke',-31,-.1),('S07_ke',-25,0),('S08_salih',-25,-.2),('S08_ke',-29,.3)):
    for t in ST[k]: step(t,rms,'dirt',p)
for t in np.arange(7.6,15.1,.367): lay(t+.1,lib('cloth1',.18,.55,1.2+R.uniform(-.1,.1),lo=500),-38,R.uniform(-.3,.3))
lay(9.17,lib('wh_cloth2',rate=1.3),-28,.4); lay(11.12,lib('wh_cave',.35,1.6,1.3),-30); lay(12.40,lib('wh_feather',rate=1.15),-25,.6); lay(12.78,lib('boing1'),-33,.2); lay(13.72,lib('wh_paper',rate=1.2),-28,-.3)
# S09 one strike, one radish
lay(15.27,lib('wh_powder',rate=1.2),-27); hit(15.51,lib('dig1',0,.9),-19,.1); put(15.51,thud(.4,64),-18); hit(15.95,lib('dig2',rate=.8),-27,.2); hit(16.16,lib('pop',0,.6,1.0,fo=.2),-23,.2); lay(16.2,lib('cloth1',rate=1.1),-35)
# S10 over the wall, down to the water
lay(17.72,lib('wh_cave',rate=.95),-23,0,.1); lay(18.85,lib('cloth2',.1,1.3,1.0,lo=200),-29,0,.1); lay(19.25,lib('splash',rate=.75),-28,.1,.1); lay(19.6,lib('creak1',.4,1.8,.8,hi=3500),-35,.1,.1); lay(20.15,lib('splash',rate=.6,hi=5000),-33,0,.1)
# S11 sign turns over, wall falls away
lay(20.84,lib('creak2',.05,.55,1.25),-27); hit(21.22,lib('slam',lo=80,rate=1.15),-25,0,.06); lay(21.52,lib('creak1',.45,1.2,.9),-26); hit(21.95,lib('slam',lo=40,rate=.62),-16,0,.14); put(21.95,boom(1.4,48),-14); lay(21.97,lib('wh_powder',.15,None,.7),-28)
# S12 the order runs
lay(22.93,lib('wh_paper',rate=.9),-24); lay(23.07,lib('unroll',1.7,3.4,1.25,lo=300),-31); lay(23.1,lib('crun',rate=1.02,hi=9000),-29,0,.05)
for t in ST['S12_ke#legs']: step(t,-27,'dirt')
# S13 seasick
for t,r,p in((24.95,.72,-.3),(26.2,.66,.3),(27.35,.6,-.2)): lay(t,lib('creak1',.35,1.5,r,hi=2800),-36,p,.12)
lay(26.55,lib('splash',rate=.5,hi=2500),-37,.3,.2); lay(26.75,np.concatenate([lib('fall1',0,.3,.6,hi=600)]),-34) ; lay(26.7,lp(liquid(1.0,240,16,.2),900)*env(int(1.0*SR),.1,.4),-27)
# S14 left door: the boat
hit(28.04,lib('latch',2.8,3.3),-26,-.4); lay(28.04,lib('creak1',.45,1.1,1.3),-30,-.4)
for t in ST['S14_salih']: step(t,-30,'wood',-.3)
lay(29.2,lib('splash',rate=.7),-32,-.2,.1); lay(28.9,lib('gull2',hi=8000),-38,-.5,.3)
# S15 right door: the cushion
hit(30.27,lib('slam',rate=.9),-22,-.5,.1); lay(30.1,lib('creak2',.05,.8,1.0),-29,.4); lay(30.45,lib('cloth2',.2,.9,1.1),-31,.3); hit(31.03,lib('fall1',rate=.8,hi=2500),-23,.2); put(31.03,thud(.35,70),-25); lay(31.25,lib('cloth1'),-33,.2)
# S16 both doors shut; the hand that keeps him seated
hit(32.24,lib('slam',rate=.95),-22,-.6,.1); hit(32.28,lib('slam',rate=1.05),-22,.6,.1); lay(34.85,lib('creak1',.45,.95,1.35),-32,.3); lay(34.9,lib('cloth1'),-32,.3); hit(35.40,lib('slap',rate=.7,hi=3500),-25,.2); lay(35.42,lib('cloth1',rate=.9),-31,.2); hit(35.76,lib('fall1',rate=.9,hi=3000),-24,.3); put(35.76,thud(.35,74),-25)
# S17 to the lens
lay(36.02,lib('wh_cloth2',rate=1.2),-26); lay(36.92,lib('wh_feather',rate=1.2),-29,-.6); lay(37.22,lib('boing1',rate=.85),-34,-.5)
# S18 the book says nothing
lay(38.0,lib('page',.6,1.6,1.1),-25); hit(38.66,lib('tap',.1,.26,.8),-25); hit(38.94,lib('tap',.1,.26,.78),-26); lay(39.22,lib('cricket'),-33,.3,.15)
# S19 the button of the hasty sultan has no spring under it
for k in(1,2,3,4):
    t=39.75+k/1.62; g=0 if k<2 else -4; m=16000 if k<2 else 900; hit(t,lib('slam',rate=.8,lo=45,hi=m),-21+g,0,.1); put(t,thud(.5,56),-18+(3 if k>1 else 0)); lay(t+.03,lib('boing2',rate=.8+.05*k,hi=m),-31+g)
    if k>1: hit(t+.02,lib('clank',rate=.8,hi=5000),-31,0,.25,.8); lay(t+.05,lib('dig2',rate=.7),-34,R.uniform(-.4,.4),.1)
lay(40.62,lib('wh_cave',rate=.8,hi=2500),-23,0,.15); d=1.7; put(41.0,norm(lp(nz(d),130))*env(int(d*SR),.3,.4),-26)
# S20 the roof is the button
hit(43.13,lib('slam',lo=40,rate=.66),-17,0,.12); put(43.13,boom(1.2,50),-15); hit(43.2,lib('gear2',.2,1.2,1.0),-26,-.2,.1)
for t,r,g in((43.18,1.0,-27),(43.75,1.1,-31),(43.98,1.15,-27),(44.55,.85,-29)): lay(t,lib('gear3',rate=r),g,-.2,.12)
hit(43.95,lib('slam',lo=50,rate=.85),-22,0,.1); lay(43.95,lib('creak2',.05,.6,1.2),-29,-.5,.1); lay(43.5,lib('wh_cave',.3,1.5,1.1),-28); hit(44.72,lib('latch',2.8,3.3),-25,-.5,.1)
# S21 the relay he loses
lay(44.86,lib('wh_powder',rate=.9),-25); lay(45.1,lib('crun',rate=1.0,hi=9000),-31,-.3,.05); lay(46.2,lib('unroll',1.7,2.9,1.35,lo=300),-33,-.3)
for t in ST['S21_ke#legs']: step(t,-29,'dirt',-.35)
for t in(45.2,45.567,45.94,46.306,46.67,46.931): step(t,-26,'dirt',.25)
lay(46.62,lib('wh_cloth2',rate=1.35),-26,-.6); hit(46.99,lib('fall1',rate=1.2),-22,.2); hit(47.42,lib('fall2',.6,None,1.0),-18,.1); put(47.42,thud(.5,58),-15); hit(47.68,lib('clank',rate=.9),-29,.3,.1); lay(47.45,lib('wh_powder',.1,None,.75),-32)
# S22 the bill
lay(47.85,lib('cloth1'),-33); lay(48.50,lib('cloth2',.2,.8,1.3),-31,-.2)
# S23 the ledger he has been sitting on
lay(50.93,lib('cloth2',.2,.8,1.2),-28,.1); hit(51.30,lib('bell',0,1.2,1.0,lo=300,fo=.7),-33,0,.2); hit(51.28,lib('slam',rate=.8,hi=4000),-26)
# S24 the shoe over the button, and up again
lay(52.2,lib('cloth1',rate=.9),-34); lay(52.65,lib('creak1',.45,1.0,1.5,hi=5000),-36); lay(53.15,lib('cloth1',rate=1.1),-34); hit(53.70,lib('slam',rate=.95,lo=50),-24,0,.08); put(53.7,thud(.45,60),-20); lay(53.76,lib('boing2',rate=.85),-26); lay(53.8,lib('wh_cloth2',rate=1.1),-26)
for i in range(2): lay(54.1+.38*i,lib('cloth2',.2,.7,1.25,lo=250),-31,.2*(-1)**i)
x=sfx.mix; x=np.stack([hp(x[:,c],30) for c in(0,1)],1); print('peak %.1f'%(20*np.log10(np.abs(x).max()))); x=np.tanh(x*1.0); n=int(.012*SR); x[-n:]*=np.linspace(1,0,n)[:,None]; wavfile.write('../audio/fx.wav',SR,(x*32767).clip(-32767,32767).astype('int16'))
