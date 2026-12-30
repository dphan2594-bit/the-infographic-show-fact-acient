# builds the edited voice: deeper voice for the gardener, small rests between the parts -> audio/edit.wav, raw16.wav, data/words_raw.json
# python voice.py   (run align.py on the untouched recording first; its times are kept in data/words_orig.json)
import json,subprocess,numpy as np,os,shutil
from scipy.io import wavfile
A='../audio/'; SR=48000; SP=1.08
if not os.path.exists('../data/words_orig.json'): shutil.copy('../data/words_raw.json','../data/words_orig.json')
def dec(f,af='anull'): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',af,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float)
y=dec(A+'orig.mp3'); g=dec(A+'orig.mp3','aresample=48000,rubberband=pitch=0.80:formant=shifted:pitchq=quality:transients=smooth'); print(len(y)/SR,len(g)/SR)
lag=0
def swap(a,b):
    i,j=int(a*SR),int(b*SR); q=g[i:j].copy(); p=y[i:j]; q*=np.sqrt((p**2).mean()/(q**2).mean())*1.08; f=int(.02*SR); w=np.ones(len(q)); w[:f]=np.linspace(0,1,f); w[-f:]=np.linspace(1,0,f); y[i:j]=p*(1-w)+q*w
swap(7.90,10.62); swap(37.90,39.86)
CUT=[(6.26,.12),(7.86,.12),(10.62,.25),(21.06,.25),(23.25,.22),(27.90,.25),(36.68,.35),(37.86,.22),(39.88,.35),(45.46,.20),(48.70,.15)]
out=[]; p=0; f=int(.006*SR)
for c,s in CUT:
    i=int(c*SR); x=y[p:i].copy(); x[-f:]*=np.linspace(1,0,f); x[:f]*=np.linspace(0,1,f); out+=[x,np.zeros(int(s*SP*SR))]; p=i
x=y[p:].copy(); x[:f]*=np.linspace(0,1,f); out.append(x); z=np.concatenate(out); wavfile.write(A+'edit.wav',SR,(np.clip(z,-1,1)*32767).astype('i2'))
subprocess.run(['ffmpeg','-y','-v','error','-i',A+'edit.wav','-ac','1','-ar','16000',A+'raw16.wav'],check=True)
W=json.load(open('../data/words_orig.json')); sh=lambda t:t+sum(s*SP for c,s in CUT if c<t)
for o in W: o['a']=round(sh(o['a']),3); o['b']=round(sh(o['b']),3)
json.dump(W,open('../data/words_raw.json','w'),ensure_ascii=False,indent=0)
print('film length of the voice %.2f'%(len(z)/SR/SP)); t=-1
for o in W:
    if o['turn']!=t: t=o['turn']; print(f"\n[{t}{o['who']}]",end=' ')
    print(f"{o['w']}@{o['a']/SP:.2f}",end=' ')
print(W[-1]['b']/SP)
