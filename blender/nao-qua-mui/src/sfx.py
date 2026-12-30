# procedural foley + ambience, all numpy; 48 kHz stereo -> audio/fx.wav
import numpy as np,os,sys; from scipy import signal as sg; from scipy.io import wavfile
SR=48000; DUR=37.95; N=int(SR*DUR); mix=np.zeros((N,2)); rng=np.random.default_rng(11)
T=lambda d:np.arange(int(d*SR))/SR
db=lambda x:10**(x/20)
def bp(x,a,b,o=2): return sg.sosfilt(sg.butter(o,[a,min(b,SR*.48)],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sg.sosfilt(sg.butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sg.sosfilt(sg.butter(o,f,'high',fs=SR,output='sos'),x)
def nz(d): return rng.standard_normal(int(d*SR))
def norm(x): return x/(np.abs(x).max()+1e-9)
def env(n,a,r,p=2.): e=np.ones(n); A=int(a*SR); R_=int(r*SR); e[:A]=np.linspace(0,1,A)**1.5; e[n-R_:]*=np.linspace(1,0,R_)**p; return e
def sweep(x,f0,f1,q=1.2,curve=None):
    """time-varying band-pass (state variable filter)"""
    n=len(x); k=np.linspace(0,1,n) if curve is None else curve; f=f0*(f1/f0)**k; g=np.tan(np.pi*np.minimum(f,SR*.45)/SR); R=1/q; y=np.empty(n); a=b=0.
    a1=1/(1+g*(g+R)); a2=g*a1; a3=g*a2
    for i in range(n): v3=x[i]-b; v1=a1[i]*a+a2[i]*v3; v2=b+a2[i]*a+a3[i]*v3; a=2*v1-a; b=2*v2-b; y[i]=v1
    return y
_ir=None
def rev(x,wet=.25,d=1.2):
    n=int(d*SR); ir=np.stack([lp(rng.standard_normal(n),5200)*np.exp(-np.arange(n)/SR*5.5/d) for _ in 'LR'],1); ir/=np.sqrt((ir**2).sum(0)); x=x if x.ndim==2 else np.stack([x,x],1); y=np.stack([sg.fftconvolve(x[:,c],ir[:,c]) for c in(0,1)],1); y[:len(x)]=y[:len(x)]*wet+x*(1-wet*.4); y[len(x):]*=wet; return y
def put(t,x,g=0,pan=0,wet=0,d=1.1):
    x=x if x.ndim==2 else np.stack([x*np.sqrt((1-pan)/2)*1.414,x*np.sqrt((1+pan)/2)*1.414],1)
    if wet: x=rev(x,wet,d)
    i=int(t*SR); j=max(0,-i); i=max(0,i); m=min(len(x)-j,N-i); 
    if m>0: mix[i:i+m]+=x[j:j+m]*db(g)
def whoosh(d=.6,lo=250,hi=2600,peak=.55): n=int(d*SR); u=np.linspace(0,1,n); c=np.where(u<peak,u/peak,(1-u)/(1-peak)); L=sweep(nz(d),lo,hi,1.1,c); R=sweep(nz(d),lo*1.1,hi*.9,1.1,c); e=c**2.2; return norm(np.stack([L*e*(1.2-u*.5),R*e*(.7+u*.5)],1))
def squelch(d=.28,f=420,wet=1.):
    """wet squish = chirped resonant noise grains + sucking tone"""
    n=int(d*SR); y=np.zeros(n)
    for _ in range(int(26*d/.28)):
        L=int(rng.uniform(.012,.045)*SR); p=int(rng.uniform(0,max(1,n-L))); f0=f*rng.uniform(.6,3.2); k=np.linspace(0,1,L); g=np.sin(2*np.pi*np.cumsum(f0*(1+rng.uniform(-.5,.9)*k))/SR)*np.sin(np.pi*k)**2*np.exp(-2.5*k); y[p:p+L]+=g*rng.uniform(.3,1)
    y=norm(y)+.55*norm(sweep(nz(d),f*.7,f*2.4,2.5,np.abs(np.sin(np.linspace(0,2.6*np.pi,n))))[:n]); return norm(y*env(n,.02,d*.5))
def crack():
    d=.5; n=int(d*SR); y=np.zeros(n)
    for t0,a in((0,1),(.012,.8),(.03,.55),(.052,.7),(.09,.35),(.13,.25),(.17,.18),(.24,.1)):
        L=int(.03*SR); p=int(t0*SR); k=np.arange(L)/SR; y[p:p+L]+=a*(bp(rng.standard_normal(L),900,7500)*np.exp(-k*190)*2+np.sin(2*np.pi*rng.uniform(600,1700)*k)*np.exp(-k*150)*.7)
    k=T(d); return norm(y)+.55*np.sin(2*np.pi*(70*k+18*(1-np.exp(-k*22))))*np.exp(-k*13)
def thud(d=.55,f=62): k=T(d); return norm(np.sin(2*np.pi*(f*k+4*(1-np.exp(-k*30))))*np.exp(-k*9)+.35*lp(nz(d),420)*np.exp(-k*26)+.12*bp(nz(d),700,2500)*np.exp(-k*45))
def boom(d=2.2,f=44): k=T(d); return norm(np.sin(2*np.pi*(f*k+7*(1-np.exp(-k*9))))*np.exp(-k*2.0)+.25*lp(nz(d),160)*np.exp(-k*3))
def liquid(d,f=700,rate=70,body=.6,low=False):
    """continuous pour: random bubble chirps on filtered noise"""
    n=int(d*SR); y=np.zeros(n+SR//4)
    for _ in range(int(rate*d)):
        L=int(rng.uniform(.015,.07)*SR); p=int(rng.uniform(0,n)); f0=f*np.exp(rng.normal(0,.45)); k=np.linspace(0,1,L); y[p:p+L]+=np.sin(2*np.pi*np.cumsum(f0*(1+.55*k**2))/SR)*np.sin(np.pi*k**.4)*np.exp(-3*k)*rng.uniform(.15,1)**2
    y=norm(y[:n]); h=bp(nz(d),f*.9,f*5)*(1+.35*np.interp(np.arange(n),np.arange(n//2400+2)*2400,rng.standard_normal(n//2400+2))); return norm(y+body*norm(h)*.45)
def heart(): 
    k=T(.32); lub=np.sin(2*np.pi*(52*k+2.2*(1-np.exp(-k*40))))*np.exp(-k*19)+.18*lp(nz(.32),240)*np.exp(-k*40); k2=T(.24); dub=np.sin(2*np.pi*(68*k2+1.6*(1-np.exp(-k2*50))))*np.exp(-k2*26)+.15*lp(nz(.24),320)*np.exp(-k2*50); y=np.zeros(int(.7*SR)); y[:len(lub)]+=lub; p=int(.27*SR); y[p:p+len(dub)]+=dub*.7; return norm(y)
def chime(fs,d=1.6,a=.004): k=T(d); return norm(sum(np.sin(2*np.pi*f*k+i)*np.exp(-k*(2.6+i*.9))/(1+i*.5) for i,f in enumerate(fs))*np.minimum(1,k/a))
def pad(t0,t1,fs,g,cut=900,det=.0025,fade=1.2):
    d=t1-t0; k=T(d); out=np.zeros((len(k),2))
    for f in fs:
        for c in(0,1):
            for q in(-1,0,1): ph=rng.uniform(0,6.28); w=f*(1+q*det*(1+.3*c)); out[:,c]+=sg.sawtooth(2*np.pi*w*k+ph+.6*np.sin(2*np.pi*.13*k+c+q),.5)/len(fs)
    out=np.stack([lp(out[:,c],cut,3) for c in(0,1)],1); out/=np.abs(out).max(); e=np.minimum(1,np.minimum(k/fade,(d-k)/fade)); e=np.sin(np.clip(e,0,1)*np.pi/2)[:,None]; put(t0,out*e*(1+.12*np.sin(2*np.pi*.21*k)[:,None]),g)
def fire(t0,t1,g):
    d=t1-t0; n=int(d*SR); y=lp(nz(d),380)*.5; 
    for _ in range(int(d*9)): L=int(rng.uniform(.002,.009)*SR); p=int(rng.uniform(0,n-L)); y[p:p+L]+=hp(rng.standard_normal(L+64),1500)[64:]*np.exp(-np.linspace(0,5,L))*rng.uniform(.2,1.4)
    put(t0,norm(y)*env(n,.15,.25),g,pan=-.3)
if __name__=='__main__':
    # ---- beds
    pad(0,13.6,(73.4,110,146.8,174.6),-29,700); pad(12.8,21.9,(65.4,98,146.8,196),-29.5,800); pad(20.9,27.2,(55,82.4,130.8,164.8,220),-26,900); pad(26.2,31.2,(98,146.8,220,293.7),-31,1500); pad(30.0,36.2,(61.7,92.5,123.5,146.8),-26.5,800); pad(35.2,37.95,(49,73.4,98,116.5),-24,700,fade=.9)
    fire(0,7.6,-31); fire(13.25,15.5,-31)
    # ---- 1 hook
    put(0,whoosh(.55,300,3000,.35),-19); put(.35,bp(nz(.95),700,3800)*env(int(.95*SR),.5,.25)*.35,-30,.2); put(1.18,squelch(.26,520),-15,.15,.12); put(1.70,whoosh(.75,500,5200,.6),-20); put(1.95,chime((880,1318.5,1760,2637)),-27,0,.45,2.); put(2.0,boom(1.2,50),-19)
    for i in range(3): put(1.98+.84*i,squelch(.18,300),-31,.1,.2)
    # ---- 2 insertion
    put(4.0,whoosh(.5,250,1800),-25)
    for t,f in((4.38,560),(5.38,500),(6.32,450),(7.10,400)): put(t,squelch(.36,f),-15.5,.1,.10); put(t,bp(nz(.4),1200,5200)*env(int(.4*SR),.1,.2)*norm(np.abs(lp(nz(.4),38)))*.8,-27,.1)
    put(7.32,whoosh(.45,300,2600),-22); r=sweep(nz(.75),200,1800,1.6)*np.linspace(0,1,int(.75*SR))**2.4; put(7.30,norm(r),-22)
    put(8.03,crack(),-8.5,0,.18,.9); put(8.05,boom(1.3,46),-14); put(8.12,squelch(.4,330),-18,0,.1)
    # ---- 3 stirring (1.35 Hz, two strokes per turn)
    t=10.0; i=0
    while t<13.15: put(t,squelch(.33,rng.uniform(260,400)*(1-.10*(t-10))),-15.5-1.5*(i%2),.25*(-1)**i,.10); t+=.5/1.35; i+=1
    put(10.9,liquid(2.4,330,55,.35)*env(int(2.4*SR),.8,.3),-23)
    # ---- 4 flip
    put(13.02,whoosh(.55,220,2400,.6),-17); put(13.7,lp(bp(nz(1.4),250,2600),2200)*env(int(1.4*SR),.5,.5)*(1+.6*np.sin(T(1.4)*23)),-27); put(14.95,whoosh(.4,120,700),-22); put(15.13,thud(),-10.5,0,.12); put(15.13,bp(nz(.25),900,3200)*np.exp(-T(.25)*22),-26)
    put(15.25,whoosh(.4,300,2200),-22); d=2.35; put(15.72,squelch(.3,300),-17,0,.1); put(15.80,liquid(d,620,85,.7)*env(int(d*SR),.10,.45),-16.5,.05,.12)
    # ---- 5 resin
    put(17.72,whoosh(.62,250,3200,.5),-16); put(18.45,whoosh(.45,200,1500),-25); d=2.35; put(19.30,liquid(d,300,60,.35)*env(int(d*SR),.12,.7),-16,.05,.14); put(19.33,lp(nz(d),220)*env(int(d*SR),.2,.8)*.5,-24); put(19.6,chime((523,784,1175),2.0),-33,0,.5,2.)
    # ---- 6 heart
    put(21.02,whoosh(.95,160,2300,.5),-15.5); put(21.35,boom(1.8,41),-15)
    k=0
    while 21.62+.12+.86*k<26.4: t=21.62+.12+.86*k; put(t,heart(),-9.5 if 22<t<24.9 else -15,0,.10,.8); k+=1
    put(24.72,whoosh(.85,220,3200,.6),-19); d=.55; g=norm(bp(nz(d),1500,8000)*(np.sin(2*np.pi*31*T(d))>.2)*env(int(d*SR),.05,.4)); put(25.92,g,-29); put(25.95,sweep(nz(.6),2600,240,3)*env(int(.6*SR),.03,.5)*2.5,-26)
    # ---- 7 CT
    put(26.38,whoosh(.55,400,5200,.5),-18); d=3.9; k=T(d); hum=.5*np.sin(2*np.pi*100*k)+.25*np.sin(2*np.pi*200*k+.4)+.18*np.sin(2*np.pi*400*k); whirr=bp(nz(d),380,1500)*(1+.55*np.sin(2*np.pi*2.6*k)); servo=sg.sawtooth(2*np.pi*(182*k),.5)*.10; put(26.5,norm(hum+.9*norm(whirr)+servo)*env(len(k),.25,.35),-26); 
    for t in(27.25,): put(t,chime((1568,),.18),-28); put(t+.16,chime((2093,),.25),-28)
    put(29.75,whoosh(.75,180,2800,.62),-17); d=2.5; k=T(d); sc=np.sin(2*np.pi*np.cumsum(320*(1+1.1*k/d))/SR)*(.6+.4*np.sin(2*np.pi*13*k)); put(30.35,norm(sc)*env(len(k),.15,.3),-34); put(30.35,norm(bp(nz(d),1800,6000)*(.5+.5*np.sin(2*np.pi*13*k)))*env(len(k),.2,.3),-33)
    put(31.60,chime((1174.7,1760,2349,3520),1.9),-18.5,0,.4,2.); put(31.60,boom(2.2,43),-11)
    # ---- 8 forgotten stick
    d=2.3; k=T(d); put(33.2,norm(sweep(nz(d),120,900,1.5))*(k/d)**2*env(len(k),.1,.12),-23); put(35.42,whoosh(.6,160,2400,.5),-17); put(35.62,boom(2.3,38),-10.5)
    d=2.5; k=T(d); put(35.45,norm(bp(nz(d),260,900)*(1+.5*np.sin(2*np.pi*.9*k)))*env(len(k),.4,.05),-24)
    for i in range(3): put(35.70+.8*i,whoosh(.8,140,900,.5),-20)
    x=mix; x=np.stack([hp(x[:,c],28) for c in(0,1)],1); print('peak',20*np.log10(np.abs(x).max())); x=np.tanh(x*1.0); x[-int(.03*SR):]*=np.linspace(1,0,int(.03*SR))[:,None]; wavfile.write('../audio/fx.wav',SR,(x*32767).clip(-32767,32767).astype('int16'))
