# word times by DTW against an espeak-ng reading made syllable by syllable
import numpy as np,librosa,subprocess,json,os,tempfile,soundfile as sf
T=[(0,3.76,'k','Vua giết tể tướng, hai tiếng sau đòi bấm thu hồi.'),(3.76,2.32,'o','Ta hơi vội. Tha ông ấy đi.'),
(6.08,8.96,'k','Dạ... tha kiểu gì ạ? Đời vua khác, người ta kể, tể tướng chạy đua với đao phủ. Thắng thì sống. Đao phủ là tôi.'),(15.04,1.52,'t','Đao phủ gì mà cầm cuốc?'),
(16.56,18.24,'k','Dạ, nghề tay trái thôi. Tôi làm vườn. Đích ở bến thuyền. Thua thì khỏi cần thuyền. Nhưng sách sử ghi: ông ngồi chờ. Kẻ phải chạy là lệnh tha. Ngồi phòng chờ sát biển mấy tiếng, mặt xanh hơn biển. Lệnh tới thì ông xuống thuyền đi đày. Không tới thì bên tôi xuống tay.'),
(34.8,1.6,'t','Sao ngươi cứ ngồi không thế?'),(36.4,15.28,'k','Dạ, tôi ngồi không là ngài còn sống. Chắc bạn đang nghĩ: bắt chờ làm gì? Hỏi sách, sách im. Nhưng bạn nhớ ông vua không chờ, rồi hối chứ? Phòng chờ là nút thu hồi của vua. Còn ông ngồi chờ? Lệnh tha chạy thắng tôi.'),
(51.68,2.4,'v','Tha rồi. Sổ bán rau năm nay đâu?'),(54.08,4.88,'k','Dạ... hôm nay tôi bận ngồi. Vua chừa đường sống, hay thích hành người?')]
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
