# recorded foley (vidIQ library, audio/lib/*.wav, see foley.txt for the ids) + the synthesized beds of sfx.py -> audio/fx.wav
import subprocess; import sfx; from sfx import *
def lib(name,a=0,b=None,rate=1.,lo=30,hi=16000,fi=.004,fo=.05):
    """clip a..b s of a library sound; rate<1 plays slower and lower"""
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'../audio/lib/{name}.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float); x=x[int(a*SR):None if b is None else int(b*SR)]
    if rate!=1: n=int(len(x)/rate); x=np.interp(np.arange(n)*rate,np.arange(len(x)),x)
    x=lp(hp(x,lo),hi); return x*env(len(x),fi,min(fo,len(x)/SR/2))
def loud(x,w=.05):
    x=x if x.ndim==1 else x.mean(1); n=int(w*SR); c=np.cumsum(np.r_[0,x**2]); return np.sqrt((c[n:]-c[:-n]).max()/n) if len(x)>n else np.sqrt((x**2).mean())
def lv(x,rms,cap=-3): # max 50 ms level in dBFS, peak capped
    x=x*db(rms)/loud(x); p=np.abs(x).max(); return x*min(1,db(cap)/p)
def at(t,x,rms,peak=0,pan=0,wet=0,d=1.,cap=-3): put(t-peak,lv(x,rms,cap),0,pan,wet,d)
def loop(name,d,xf=.4,**k):
    x=lib(name,fi=.001,fo=.001,**k); n=int(xf*SR); y=np.zeros(int(d*SR)+2*len(x)); f=np.sqrt(np.linspace(0,1,n)); w=np.ones(len(x)); w[:n]=f; w[-n:]=f[::-1]; p=0
    while p<d*SR: y[p:p+len(x)]+=x*w; p+=len(x)-n
    return y[:int(d*SR)]
def synth_beds():
    pad(0,13.6,(73.4,110,146.8,174.6),-29,700); pad(12.8,21.9,(65.4,98,146.8,196),-29.5,800); pad(20.9,27.2,(55,82.4,130.8,164.8,220),-26,900); pad(26.2,31.2,(98,146.8,220,293.7),-31,1500); pad(30.0,36.2,(61.7,92.5,123.5,146.8),-26.5,800); pad(35.2,37.95,(49,73.4,98,116.5),-24,700,fade=.9)
SL=[(.07,.40),(.30,.62),(.52,.86),(.70,1.05)]
def slime(i,rate,hi=6500): a,b=SL[i%4]; return lib('slime',a,b,rate,lo=90,hi=hi,fi=.01,fo=.12)
if __name__=='__main__':
    synth_beds()
    f=loop('fire2',7.6,lo=120)*env(int(7.6*SR),.15,.3); at(0,f,-41,pan=-.3); f=loop('fire2',2.3,lo=120)*env(int(2.3*SR),.15,.25); at(13.25,f,-41,pan=-.3)
    # 1 hook
    at(.22,lib('wh_paper'),-30,.41); at(1.18,lib('squish1',rate=.9),-24,.01,.15,.12); at(2.12,lib('wh_powder'),-29,.41); at(1.95,lib('spark1'),-36,0,0,.35,1.6); put(1.95,chime((880,1318.5,1760,2637)),-31,0,.45,2.); put(2.0,boom(1.2,50),-20)
    for i in range(3): at(1.98+.84*i,slime(i,.7),-40,0,.1,.2)
    # 2 insertion
    at(4.25,lib('wh_feather'),-35,.34)
    for i,t in enumerate((4.38,5.38,6.32,7.10)): at(t,slime(i,(.95,.88,.82,.76)[i],5000),-25.5,0,.1,.10); at(t+.02,lib('cloth1',.18,.62,1.1,lo=700),-38,0,.1)
    at(7.58,lib('wh_cloth2'),-31,.71); at(8.03,lib('crack1',.0,.96,fi=.002),-17,.81,0,.16,.9,cap=-2); at(8.03,lib('crack2',.0,.5,.85),-23,.09,0,.12); put(8.03,crack(),-17,0,.18,.9); put(8.05,boom(1.3,46),-14); at(8.12,slime(1,.72),-26,0,0,.1)
    # 3 stirring, two strokes per turn
    t=10.0; i=0
    while t<13.15: at(t,slime(i,(.92,.84,.88,.80)[i%4]*(1-.05*(t-10)),2600),-26.5-1.5*(i%2),0,.25*(-1)**i,.10); t+=.5/1.35; i+=1
    n=int(2.5*SR); at(10.8,lib('gurg1',1.0,3.0,.8,lo=80,hi=2600)[:n]*env(n,.8,.35),-30)
    # 4 flip
    at(13.33,lib('wh_powder'),-26,.41); at(13.95,lib('cloth2',rate=1.15),-31,.43); at(14.55,lib('cloth1'),-31,.39); at(15.13,lib('body1'),-18,0,0,.10); at(15.14,lib('body2',1.0,1.26),-27,.05,0,.12); put(15.13,thud(),-15,0,.12)
    at(15.44,lib('wh_paper'),-29,.41); at(15.72,slime(2,.75),-26,0,0,.1); d=2.4; n=int(d*SR); at(15.80,lib('pour1',.05,2.6,.92,lo=90)[:n]*env(n,.08,.45),-26,0,.05,.12)
    # 5 resin
    at(18.02,lib('wh_cloth2'),-25,.71); d=2.5; n=int(d*SR); at(19.28,lib('gurg2',.0,2.2,.72,lo=70,hi=4000)[:n]*env(len(lib('gurg2',.0,2.2,.72)[:n]),.10,.7),-25,0,.05,.14); at(19.33,lib('pour1',.1,2.0,.7,hi=3500),-31,0,.05,.14); put(19.6,chime((523,784,1175),2.0),-34,0,.5,2.)
    # 6 heart
    at(21.42,lib('wh_cave',rate=1.2),-25,.92/1.2); put(21.35,boom(1.8,41),-15); hb=lib('hb2',.0,.62,lo=35,fo=.15); k=0
    while 21.62+.12+.86*k<26.4: t=21.62+.12+.86*k; g=0 if 22<t<24.9 else -5.5; at(t,hb,-17.5+g,0,0,.08,.8); put(t,heart(),-17+g,0,.10,.8); k+=1
    at(25.18,lib('wh_cloth2'),-28,.71); at(25.95,lib('pdown',0,.75,1.5,fo=.35),-37)
    # 7 CT (scanner hum has no library match: synthesized)
    at(26.62,lib('wh_paper',rate=1.1),-26,.37); d=3.9; k=T(d); hum=.5*np.sin(2*np.pi*100*k)+.25*np.sin(2*np.pi*200*k+.4)+.18*np.sin(2*np.pi*400*k); whirr=bp(nz(d),380,1500)*(1+.55*np.sin(2*np.pi*2.6*k)); servo=sg.sawtooth(2*np.pi*(182*k),.5)*.10; put(26.5,norm(hum+.9*norm(whirr)+servo)*env(len(k),.25,.35),-26)
    put(27.25,chime((1568,),.18),-28); put(27.41,chime((2093,),.25),-28); at(30.2,lib('wh_cloth2'),-26,.71)
    d=2.5; k=T(d); sc=np.sin(2*np.pi*np.cumsum(320*(1+1.1*k/d))/SR)*(.6+.4*np.sin(2*np.pi*13*k)); put(30.35,norm(sc)*env(len(k),.15,.3),-35); put(30.35,norm(bp(nz(d),1800,6000)*(.5+.5*np.sin(2*np.pi*13*k)))*env(len(k),.2,.3),-34)
    at(31.60,lib('airy',fo=.6),-24,.04,0,.2,1.6); at(31.60,lib('twinkle'),-34,0,0,.3,1.6); put(31.60,boom(2.2,43),-12)
    # 8 forgotten stick
    at(33.05,lib('riser',0,2.62),-30); at(35.70,lib('wh_cave',rate=1.3),-26,.92/1.3); at(35.62,lib('boomfall',fo=.6),-19); put(35.62,boom(2.3,38),-13)
    d=2.5; k=T(d); put(35.45,norm(bp(nz(d),260,900)*(1+.5*np.sin(2*np.pi*.9*k)))*env(len(k),.4,.05),-25)
    x=sfx.mix; x=np.stack([hp(x[:,c],28) for c in(0,1)],1); print('peak',20*np.log10(np.abs(x).max())); x=np.tanh(x); x[-int(.03*SR):]*=np.linspace(1,0,int(.03*SR))[:,None]; wavfile.write('../audio/fx.wav',SR,(x*32767).clip(-32767,32767).astype('int16'))
