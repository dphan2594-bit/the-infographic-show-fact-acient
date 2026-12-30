# foley of the film: recorded sounds (vidIQ library, ids in audio/foley.txt) + synthesized lows -> audio/fx.wav ; python sound.py
import sys,json,subprocess; sys.path.insert(0,'../../nao-qua-mui/src'); import numpy as np, sfx
sfx.DUR=1210/24; sfx.N=int(sfx.SR*sfx.DUR); sfx.mix=np.zeros((sfx.N,2)); from sfx import *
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
# ---- beds, one per place
bed('birds',0,17.2,-40,lo=600); bed('waves',16.9,19.0,-35,hi=8000); bed('birds',19.0,20.3,-41,lo=600,a=3); bed('waves',20.3,22.6,-36,hi=8000); lay(18.35,lib('gull1'),-37,.4,.25)
bed('birds',22.6,28.1,-45,lo=500,hi=2500,a=6); bed('waves',28.1,29.4,-37,hi=8000); bed('waves',29.3,31.1,-41,lo=60,hi=1600,rate=.9); bed('waves',31.1,33.1,-35,hi=8000); bed('birds',33.1,35.5,-40,lo=600,a=5); bed('waves',33.1,44.5,-41,lo=60,hi=1600,rate=.9); bed('waves',44.4,47.65,-34,hi=8000,a=2); bed('waves',47.6,48.7,-40,lo=60,hi=1800); bed('birds',48.65,sfx.DUR,-39,lo=600)
# ---- joins (zoom, slide, flip each have their own air)
W_=lambda t,k,r,g,p=0: lay(t,lib(k,rate=r),g,p)
for t in(2.48,15.80,32.88): W_(t,'wh_powder',1.05,-25)
for t in(5.78,20.13,41.33): W_(t,'wh_cloth2',.95,-24)
lay(18.80,lib('page',.6,1.6,1.25),-25); W_(18.84,'wh_paper',1.1,-27); lay(22.42,lib('page',.6,1.6,1.1),-23); W_(30.84,'wh_powder',1.1,-26); W_(47.44,'wh_cloth2',1.1,-25); W_(48.52,'wh_powder',1.1,-25); hit(48.74,lib('slam',rate=1.1),-23,0,.08)
# ---- running feet and flapping coats
for k,rms,p in(('A01_salih',-24,.1),('A01_ke',-28,-.2),('A03_salih',-25,.2),('A03_ke',-26,-.2),('A05_salih',-28,-.1),('A05_ke',-26,.2)):
    for t in ST[k]:
        if t<17.05 or not k.startswith('A05'): step(t,rms,'dirt',p)
for t in ST['A01_salih']+ST['A01_ke']:
    if t<1.7: step(48.65+t,-29,'dirt')
for k,p in(('A07_salih',.1),('A07_ke',-.2)):
    for t in ST[k]: step(t,-26,'wood',p)
for t in ST['B03_salih'][::1]: step(t,-30,'wood',-.2)
for t in(33.35,33.80,34.25,34.72): step(t,-24,'wood',.35)
for a,b in((.1,2.5),(6.0,10.3)):
    for t in np.arange(a,b,.367): lay(t,lib('cloth1',.18,.55,1.2+R.uniform(-.1,.1),lo=500),-37,R.uniform(-.3,.3))
# ---- labels: one soft pop each
for t in(.42,1.48,3.34,12.26,13.62): hit(t+.06,lib('pop',0,.6,1.25,fo=.2),-33)
# A01 caught by the shoulder
hit(1.66,lib('slap',rate=.75,hi=5000),-21,-.1); lay(1.66,lib('cloth2',.2,.9,1.2,lo=250),-28); put(1.99,boom(1.1,48),-17); hit(2.02,lib('impact',0,1.2,1.1,hi=5000,fo=.6),-26,0,.1)
# A02 one strike, one radish, one shadow
lay(2.66,lib('wh_powder',rate=1.3),-29); hit(2.88,lib('dig1',0,.9),-19,.1); put(2.88,thud(.4,64),-18); hit(3.22,lib('pop',0,.6,1.0,fo=.2),-24,.2); lay(3.35,lib('cloth1',rate=1.1),-34); lay(4.60,lib('wh_metal2',rate=1.0),-24,.2,.2); put(4.98,boom(1.0,46),-17)
# A03
lay(8.10,lib('cloth1',rate=1.1),-33,-.2); lay(9.12,lib('wh_feather',rate=1.2),-29,-.3); lay(9.55,lib('wh_cloth2',rate=1.35),-27,.4)
# A04 the crane, the sultan
lay(10.42,lib('wh_cave',rate=.8),-25,0,.1); put(10.66,boom(1.4,50),-18); lay(12.95,lib('wh_cloth1',rate=1.1),-28,.1); lay(13.42,lib('cloth2',.2,1.0,1.1,lo=250),-31,-.2); lay(14.70,lib('cloth1',rate=1.2),-33); hit(14.96,lib('pop',0,.6,.9,fo=.2),-27); lay(14.92,lib('wh_cloth1',rate=1.2),-31)
# A05 over the wall, down to the boat
lay(16.55,lib('wh_cave',rate=.95),-23,0,.1); lay(17.45,lib('cloth2',.1,1.3,1.0,lo=200),-29,0,.1); lay(17.98,lib('twinkle',rate=1.0,lo=300),-28,0,.1); lay(18.05,lib('splash',rate=.7),-31,.1,.1); lay(18.2,lib('creak1',.4,1.2,.8,hi=3500),-36,.1,.1)
# A06 the shadow
put(19.10,thud(.5,58),-18); lay(19.08,lib('wh_metal2',rate=.9),-22,-.2,.2); put(19.48,boom(1.1,44),-15); lay(19.46,lib('gasp'),-29,.2)
# A07 first under the flag
lay(21.50,lib('cloth2',.2,.95,1.2,lo=250),-27); lay(21.60,lib('twinkle',rate=1.12,lo=300),-27,0,.1); hit(21.62,lib('dig2',rate=.9),-30,-.3); lay(21.0,lib('cloth2',.1,1.0,1.0,lo=200),-33,.2)
# B01 the history book
lay(22.92,lib('page',.6,1.5,1.2),-28); hit(24.48,lib('slam',lo=60,rate=1.0),-19,0,.08); put(24.48,thud(.4,62),-18); lay(25.10,lib('cloth1',rate=1.0),-31); lay(26.55,lib('cricket'),-34,.3,.15); lay(27.12,lib('page',.6,1.6,1.0),-22); lay(27.50,lib('wh_cave',rate=1.1),-24,0,.1)
# B02 the wall comes down
lay(28.82,lib('creak2',.05,.55,1.25),-27); hit(29.35,lib('slam',lo=40,rate=.62),-17,0,.14); put(29.35,boom(1.3,48),-15); lay(29.38,lib('wh_powder',.15,None,.7),-29)
for t in np.arange(29.95,30.9,.12): hit(t,lib('tap',.1,.26,.8),-36,-.1)
# B03 left door, boat
hit(31.02,lib('latch',2.8,3.3),-26,-.4); lay(31.04,lib('creak1',.45,1.1,1.3),-31,-.4); lay(31.14,lib('twinkle',rate=1.0,lo=300),-31,0,.1); lay(31.95,lib('splash',rate=.7),-30,-.3,.1); lay(31.55,lib('gull2',hi=8000),-38,-.5,.3)
# B04 right door, executioner
hit(33.10,lib('latch',2.8,3.3),-26,.4); lay(33.12,lib('creak1',.35,1.3,.8),-28,.4); put(33.24,thud(.5,56),-18); put(34.08,boom(1.3,44),-15); lay(33.62,lib('gasp',rate=1.05),-31,-.4)
# B05 both wait
lay(35.55,lib('cloth1'),-34,-.2); lay(36.62,lib('creak1',.45,.95,1.35),-35,.2); lay(37.05,lib('cloth1'),-35,.3)
t=39.62; g=.19
while t<40.9: hit(t,lib('tap',.1,.26,1.15),-25,0,.05); t+=g; g=max(.075,g*.88)
lay(39.6,lib('wh_feather',rate=.7),-29); lay(40.52,lp(liquid(1.0,240,16,.2),900)*env(int(1.0*SR),.1,.4),-24); lay(40.6,lib('boing2',rate=.6,hi=3000),-33)
# B06 the order
lay(41.88,lib('unroll',1.7,2.6,1.5,lo=300),-24,.1); hit(42.34,lib('fall1',rate=1.0,hi=3000),-25,.1); put(42.34,thud(.45,60),-18); lay(43.50,lib('wh_feather',rate=1.0),-29,-.1); lay(43.60,lib('twinkle',rate=1.0,lo=300),-28,0,.1)
# B07 rowing off
for t,r in((44.55,.7),(45.75,.6),(46.85,.65)): lay(t,lib('splash',rate=r,hi=7000),-29,.2,.1)
lay(44.9,lib('gull1'),-37,-.4,.3); lay(45.3,lib('creak1',.4,1.3,.75,hi=2800),-36,.1,.1); lay(46.45,lib('gull2'),-38,.5,.3); lay(46.2,lib('cloth1',rate=1.1),-35)
# C01, C02
lay(47.64,lib('cloth2',.2,.9,1.2),-30); hit(47.93,lib('pop',0,.6,.85,fo=.2),-27); hit(48.80,lib('pop',0,.6,1.1,fo=.2),-25,-.1); hit(49.65,lib('pop',0,.6,.9,fo=.2),-25,.1); hit(50.02,lib('bell',0,1.2,1.0,lo=300,fo=.4),-30,0,.1)
x=sfx.mix; x=np.stack([hp(x[:,c],30) for c in(0,1)],1); print('peak %.1f'%(20*np.log10(np.abs(x).max()))); x=np.tanh(x*1.0); n=int(.012*SR); x[-n:]*=np.linspace(1,0,n)[:,None]; wavfile.write('../audio/fx.wav',SR,(x*32767).clip(-32767,32767).astype('int16'))
