# word times by DTW against an espeak-ng reading made syllable by syllable
import numpy as np,librosa,subprocess,json,os,tempfile,soundfile as sf
T=[(0,6.4,'k','Chạy thua ông làm vườn này, tể tướng mất mạng. Vì ông ta là sếp làm vườn của vua, kiêm luôn đao phủ.'),(6.4,1.6,'t','Đao phủ gì mà cầm cuốc?'),(8.0,2.8,'g','Dạ, sáng trồng rau, chiều xử tội.'),
(10.8,10.16,'k','Người ta kể, hai trăm năm trước, vua Thổ Nhĩ Kỳ đuổi việc tể tướng Salih, rồi cho ông một cơ hội: chạy đua với đao phủ ra bến thuyền. Thắng thì sống. Thua thì chết.'),
(20.96,2.48,'k','Salih chạy thắng, và được sống.'),(23.44,4.48,'k','Nhưng mở sách sử ra, chẳng có cuộc đua nào. Vậy ông thoát chết kiểu gì?'),
(27.92,8.88,'k','Sách ghi: ông bị đưa vào một căn phòng sát biển, ngồi chờ lệnh vua. Vua tha thì lên thuyền, đi đày. Không tha thì đao phủ bước vào.'),(36.8,1.2,'t','Vua tha ta chưa?'),(38.0,1.68,'g','Dạ chưa. Tôi cũng đang chờ.'),
(39.68,5.8,'k','Salih ngồi đó mấy tiếng, sợ xanh mặt. Cuối cùng lệnh tới: đi đày. Ông sống.'),(45.48,6.08,'k','Vậy là ông thoát đao phủ thật, mà chẳng chạy bước nào. Là bạn, bạn chọn chạy đua, hay ngồi chờ?')]
y,sr=librosa.load('../audio/raw16.wav',sr=16000); H=160
def feat(x):
    m=librosa.feature.mfcc(y=x,sr=sr,n_mfcc=20,hop_length=H,n_fft=512,n_mels=40); e=librosa.feature.rms(y=x,hop_length=H,frame_length=512)[0]; e=20*np.log10(e+1e-5); return m[1:],e
cache={}
def say(w):
    if w not in cache:
        f=tempfile.mktemp('.wav'); subprocess.run(['espeak-ng','-v','vi','-s','190','-w',f,w],check=True); x,_=librosa.load(f,sr=sr); x,_=librosa.effects.trim(x,top_db=35); cache[w]=x; os.remove(f)
    return cache[w]
out=[]
for i,(a,d,who,txt) in enumerate(T):
    x=y[int(a*sr):int((a+d)*sr)]; W=txt.split(); ref=[np.zeros(int(.06*sr))]; B=[]
    for w in W:
        q=say(w.strip('.,:?')); s=sum(map(len,ref)); ref.append(q); B.append((s,s+len(q)))
        if w[-1] in '.,:?': ref.append(np.zeros(int((.28 if w[-1]!=',' else .15)*sr)))
    r=np.concatenate(ref); r=r+np.random.default_rng(0).normal(0,1e-4,len(r)); M1,e1=feat(x); M2,e2=feat(r)
    def norm(M,e): 
        v=e>e.max()-38; mu=M[:,v].mean(1,keepdims=True); sd=M[:,v].std(1,keepdims=True); Z=(M-mu)/sd; en=np.clip((e-e.max()+38)/38,0,1); Z=Z*np.where(en>.05,1,.15); return np.vstack([Z*.6,en*7])
    D,wp=librosa.sequence.dtw(norm(M2,e2),norm(M1,e1),metric='euclidean',step_sizes_sigma=np.array([[1,1],[1,2],[2,1],[0,1],[1,0]]),weights_mul=np.array([1,1.5,1.5,2.2,2.2])); wp=wp[::-1]
    f=lambda s:float(np.interp(s/H,wp[:,0],wp[:,1])*H/sr)
    for w,(s,e) in zip(W,B): out.append(dict(w=w,a=round(a+f(s),3),b=round(a+f(e),3),who=who,turn=i))
json.dump(out,open('../data/words_raw.json','w'),ensure_ascii=False,indent=0)
e=librosa.feature.rms(y=y,hop_length=H,frame_length=512)[0]; e=20*np.log10(e/e.max()+1e-5); q=e<-38; k=0; sil=[]
for j in range(len(q)+1):
    if j==len(q) or not q[j]:
        if j-k>=12: sil.append((round(k*H/sr,2),round(j*H/sr,2)))
        k=j+1
print('silences',sil); print(' '.join(f"{o['w']}@{o['a']:.2f}-{o['b']:.2f}" for o in out)); print('syl',len(out))
for i,(a,d,who,txt) in enumerate(T):
    f0,v,_=librosa.pyin(y[int(a*sr):int((a+d)*sr)],fmin=60,fmax=320,sr=sr); print(i,who,'f0 med',round(float(np.nanmedian(f0)),1),'range',np.round(np.nanpercentile(f0,[10,90])))
