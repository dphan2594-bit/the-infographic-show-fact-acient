import numpy as np, json, wave, sys
SR=48000; v=json.load(open(sys.argv[1])); DUR=v['total']+0.3; L=lambda i:v['lines'][i][0]
N=int(SR*DUR); out=np.zeros((N,2)); rng=np.random.default_rng(219)
def add(sig,t,vol=1.0,pan=0.0):
    i=int(t*SR); n=min(len(sig),N-i)
    if n<=0: return
    l=np.sqrt(0.5*(1-pan)); r=np.sqrt(0.5*(1+pan)); out[i:i+n,0]+=sig[:n]*vol*l; out[i:i+n,1]+=sig[:n]*vol*r
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/max(a,1e-4))*np.exp(-t/d)
def noise(sec): return rng.standard_normal(int(sec*SR))
def lp(x,a): y=np.zeros_like(x); s=0
def onepole(x,c):
    y=np.empty_like(x); s=0.0
    for i in range(len(x)): s+= c*(x[i]-s); y[i]=s
    return y
def lowpass(x,fc):
    # FFT brickwall-ish smooth lowpass
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X*=1/(1+(f/fc)**4); return np.fft.irfft(X,len(x))
def bandpass(x,f0,q=2):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X*=np.exp(-((f-f0)/(f0/q))**2); return np.fft.irfft(X,len(x))
def drum(f0=60,dec=0.35,sec=0.9,click=0.4):
    n=int(sec*SR); t=np.arange(n)/SR; f=f0*(1+1.5*np.exp(-t*30)); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t/dec)+click*lowpass(noise(sec),1500)*np.exp(-t/0.03)
def hooves(t0,t1,rate=7,vol=0.5,dist=1.0):
    t=t0
    while t<t1:
        for k in (0,0.07):
            s=lowpass(noise(0.12),900*dist)*env(int(0.12*SR),0.002,0.03); add(s,t+k,vol*(0.7+0.3*rng.random()),rng.uniform(-0.3,0.3))
        t+=1/rate*(0.85+0.3*rng.random())
def whoosh(t,sec=0.5,vol=0.5,up=True):
    n=int(sec*SR); x=noise(sec); tt=np.arange(n)/n; e=np.sin(np.pi*tt)**2
    y=lowpass(x,2500)*e; add(y,t,vol)
def creak(t,sec=1.2,vol=0.35):
    n=int(sec*SR); tt=np.arange(n)/SR; f=140+60*np.sin(tt*7)+30*np.sin(tt*23); ph=2*np.pi*np.cumsum(f)/SR
    y=np.sign(np.sin(ph))*0.3*(1+0.5*np.sin(tt*60)); y=bandpass(y,700,1.5)*np.minimum(1,tt*8)*np.minimum(1,(sec-tt)*6); add(y,t,vol)
def thud(t,vol=0.8): add(drum(55,0.18,0.5,0.8),t,vol)
def clang(t,vol=0.4):
    n=int(0.8*SR); tt=np.arange(n)/SR; y=sum(np.sin(2*np.pi*f*tt)*np.exp(-tt*k) for f,k in [(1200,6),(1870,8),(2650,10),(3400,12)]); add(y*0.3,t,vol)
def twang(t,vol=0.3,pan=0):
    n=int(0.25*SR); tt=np.arange(n)/SR; y=np.sin(2*np.pi*(220+180*np.exp(-tt*40))*tt)*np.exp(-tt*18)+0.4*lowpass(noise(0.25),3000)*np.exp(-tt*60); add(y,t,vol,pan)
def splash(t,vol=0.4):
    n=int(0.9*SR); tt=np.arange(n)/SR; y=bandpass(noise(0.9),1800,0.7)*np.exp(-tt*5)*np.minimum(1,tt*40); add(y,t,vol,rng.uniform(-0.5,0.5))
def tick(t,vol=0.18): n=int(0.05*SR); tt=np.arange(n)/SR; add(np.sin(2*np.pi*2200*tt)*np.exp(-tt*80),t,vol)
def guqin(t,f,vol=0.3):
    n=int(2.0*SR); tt=np.arange(n)/SR; y=sum(np.sin(2*np.pi*f*h*tt)*np.exp(-tt*(1.5+h))/h for h in (1,2,3,4)); y*=np.minimum(1,tt*300); add(y*0.5,t,vol,0.2)
def tear(t,vol=0.35): n=int(0.45*SR); tt=np.arange(n)/SR; y=bandpass(noise(0.45),3500,0.8)*(0.6+0.4*np.sign(np.sin(tt*180)))*np.sin(np.pi*tt/0.45); add(y,t,vol)
def crow(t,vol=0.15):
    for k in range(2):
        n=int(0.32*SR); tt=np.arange(n)/SR; f=520-120*tt/0.32; y=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*np.sin(np.pi*tt/0.32); add(bandpass(y,900,1.2),t+k*0.45,vol,-0.4)
def water_bed(t0,t1,vol=0.12):
    s=t1-t0; y=lowpass(noise(s),700); tt=np.arange(len(y))/SR; y*=0.6+0.4*np.sin(tt*1.7); y*=np.minimum(1,np.minimum(tt,s-tt)*3); add(y,t0,vol)
def wind_bed(t0,t1,vol=0.08):
    s=t1-t0; y=bandpass(noise(s),500,0.6); tt=np.arange(len(y))/SR; y*=0.5+0.5*np.sin(tt*0.9)**2; y*=np.minimum(1,np.minimum(tt,s-tt)*2); add(y,t0,vol)
def rumble(t0,t1,vol=0.25):
    s=t1-t0; y=lowpass(noise(s),120); tt=np.arange(len(y))/SR; y*=np.minimum(1,np.minimum(tt,s-tt)*2); add(y,t0,vol)
def breath(t,vol=0.12): n=int(0.9*SR); tt=np.arange(n)/SR; add(bandpass(noise(0.9),1200,0.6)*np.sin(np.pi*tt/0.9)**2,t,vol)


# ---------------- episode: Ai chém Hoa Hùng (cues from voice line starts)
def music_section(t0,t1,bpm,vol,dense=True,f=52):
    beat=60/bpm; t=t0; k=0
    while t<t1-0.05:
        add(drum(f,0.32,0.8,0.3),t,vol)
        if dense and k%2==1: add(drum(90,0.12,0.4,0.5),t+beat/2,vol*0.5)
        t+=beat; k+=1
def drone(t0,t1,f,vol):
    s=t1-t0; tt=np.arange(int(s*SR))/SR; y=(np.sin(2*np.pi*f*tt)+0.5*np.sin(2*np.pi*f*1.5*tt)+0.3*np.sin(2*np.pi*f*2*tt+np.sin(tt*0.5)))*(0.7+0.3*np.sin(tt*0.6))
    y=lowpass(y,800)*np.minimum(1,np.minimum(tt,s-tt)*1.5); add(y,t0,vol)
def brass(t,sec,f,vol=0.12):
    n=int(sec*SR); tt=np.arange(n)/SR; y=sum(np.sign(np.sin(2*np.pi*f*h*tt))/h for h in (1,1.5,2)); y=lowpass(y,1400)*np.minimum(1,tt/0.25)*np.minimum(1,(sec-tt)/0.4); add(y,t,vol)
def gong(t,vol=0.35):
    n=int(3.5*SR); tt=np.arange(n)/SR; y=sum(np.sin(2*np.pi*f*tt+0.4*np.sin(2*np.pi*3*tt))*np.exp(-tt*k) for f,k in [(110,0.9),(167,1.2),(231,1.6),(349,2.2),(523,3)]); add(y*0.3,t,vol)
def pop(t,vol=0.25):
    n=int(0.12*SR); tt=np.arange(n)/SR; y=np.sin(2*np.pi*(900+1400*tt/0.12)*tt)*np.exp(-tt*35); add(y,t,vol)
def steps(t0,t1,rate=4,vol=0.25):
    t=t0
    while t<t1: add(lowpass(noise(0.08),600)*env(int(0.08*SR),0.002,0.02),t,vol*(0.7+0.3*rng.random())); t+=1/rate
def rustle(t,sec=0.7,vol=0.25): n=int(sec*SR); tt=np.arange(n)/SR; add(bandpass(noise(sec),3000,0.6)*np.sin(np.pi*tt/sec)*(0.6+0.4*np.abs(np.sin(tt*40))),t,vol)
def hooves_ring(t0,t1,vol=0.35):
    t=t0; k=0
    while t<t1:
        s=lowpass(noise(0.12),900)*env(int(0.12*SR),0.002,0.03); add(s,t,vol*(0.6+0.4*rng.random()),np.sin(t*2.4)); t+=1/9; k+=1

# novel (ink): guqin + soft drone, steps, helmet roll
for k,f in enumerate([196,262,294,392,330]): guqin(0.1+k*0.9,f,0.28)
drone(0,L(2),55,0.035); steps(0.2,L(1),2.6,0.22)
wind_bed(0,2.4,0.14); whoosh(1.2,1.1,0.45,False); thud(2.35,0.75)   # A0 flycam dive to the Big Hero, hard cut
clang(2.5,0.18); rumble(2.45,4.0,0.08)
# freeze + board strike
tear(L(1),0.45); whoosh(L(1)-0.2,0.4,0.4); whoosh(L(1)+0.5,0.25,0.4); whoosh(L(1)+1.35,0.5,0.35); thud(L(1)+1.35+0.3*(L(2)-L(1)-1.35),0.7); pop(L(1)+1.35+0.3*(L(2)-L(1)-1.35),0.2)
# history: drums in
whoosh(L(2)-0.25,0.5,0.55); thud(L(2),0.9); music_section(L(2),L(3)-0.1,100,0.2); brass(L(2),2.2,98,0.07); pop(L(2)+2.45,0.2)
# one year earlier
whoosh(L(2)+3.0,L(3)-L(2)-2.8,0.55,True); drone(L(3),L(8),49,0.05); pop(L(3)+1.0,0.18); pop(L(3)+2.25,0.22); whoosh(L(4),1.2,0.22)   # K1 through the scarf
# Lương Đông rout + chase
rumble(L(4),L(8),0.22); music_section(L(4)+0.2,L(8)-0.2,124,0.17,True,48)
for k in range(4): clang(L(4)+0.4+k*0.6,0.12)
hooves(L(5),L(8),9,0.42); thud(L(5),0.55); pop(L(5)+2.0,0.25)
wind_bed(L(5),L(7)+2.4,0.06); whoosh(L(6)+0.22*(L(7)-L(6))+0.6,0.6,0.35)
whoosh(L(7),2.2,0.35,True); whoosh(L(7)+2.4-0.2,0.4,0.4)
# the burnt post
whoosh(L(8)-0.25,0.4,0.45); thud(L(8),0.65); wind_bed(L(8),L(11),0.09); steps(L(8),L(8)+1.7,7,0.3); breath(L(8)+0.3,0.12); rustle(L(8)+1.7+0.3,0.6,0.2); thud(L(8)+3.75,0.6); rustle(L(8)+3.7,0.9,0.35)
hooves_ring(L(9),L(9)+1.9,0.35); whoosh(L(9),1.8,0.28,True); whoosh(L(9)+1.9,1.4,0.25,False); [pop(L(9)+k*1.9/3,0.25) for k in range(3)]; drone(L(9),L(10),65.4,0.05)
for k in range(5): steps(L(9)+1.9+k*0.3,L(9)+1.9+k*0.3+0.01,1,0.12)
# it's a log
tick(L(10),0.2); whoosh(L(10)+0.35*1.4-0.15,0.3,0.55); thud(L(10)+0.35*1.4,0.5); crow(L(10)+1.6,0.14); guqin(L(10)+2.1,147,0.3)
# Dương Nhân: epic drums + brass, the strike
thud(L(11),1.0); whoosh(L(11),2.0,0.3,False); music_section(L(11),L(13)-0.05,140,0.3); drone(L(11),L(13),65.4,0.06); brass(L(11)+0.1,3.8,131,0.09); brass(L(11)+0.1,3.8,196,0.06)
hooves(L(11)+1.9,L(12),10,0.4)
thud(L(12),0.5); whoosh(L(12)+0.25,0.35,0.5); whoosh(L(12)+0.7,0.2,0.3); clang(L(12)+0.45*(L(13)-L(12)),0.6); thud(L(12)+0.45*(L(13)-L(12)),1.0); gong(L(12)+0.5*(L(13)-L(12)),0.25)
# and Quan Vũ?
whoosh(L(13)-0.2,0.35,0.6); wind_bed(L(13),L(14),0.07); pop(L(13)+0.1,0.25); thud(L(13)+1.5+0.35*(L(14)-L(13)-1.5),0.6); pop(L(13)+1.5+0.35*(L(14)-L(13)-1.5),0.2)
# outro: novel guqin, then Tôn Kiên's drums and the gong
tear(L(14),0.3); whoosh(L(14)-0.2,0.35,0.35); whoosh(L(14)+2.3,2.0,0.25,True)
for k,f in enumerate([262,294,330]): guqin(L(14)+0.1+k*0.55,f,0.26)
pop(L(14)+0.75,0.2); thud(L(14)+2.0,0.9); music_section(L(14)+2.0,DUR-0.6,96,0.2,False); brass(L(14)+2.0,2.6,98,0.08); gong(DUR-1.4,0.3)

out=out/ max(1e-6,np.abs(out).max())*0.55   # leave headroom: voice is mixed on top later
pcm=(np.clip(out,-1,1)*32767).astype(np.int16)
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print('ok',DUR)
