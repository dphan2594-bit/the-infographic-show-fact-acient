# frames + voice + fx -> 1080x1920 mp4.  usage: assemble.py out.mp4 [f0 f1]
import sys,os,glob,json,subprocess,numpy as np; from PIL import Image; from scipy import ndimage as nd; from multiprocessing import Pool
R=os.environ.get('WORK','../'); FPS=24; W,H=1080,1920; END=911
ORDER=['S1','S2','S34','S5','S6','S7','S8','S9','S10','S12']; IDX={s:{int(os.path.basename(p)[len(s)+1:-4]):p for p in glob.glob(R+f'fr/{s}/{s}_????.png')} for s in ORDER}
BLOOM={'S8':(.55,.62),'S10':(.50,.62),'S12':(.45,.55),'S9':(.18,.90),'S1':(.12,.80),'S2':(.08,.85),'S5':(.10,.85),'S34':(.05,.9),'S6':(.05,.9),'S7':(.10,.8)}
VIG={'S1':.22,'S2':.22,'S5':.22,'S12':.30,'S8':.15,'S10':.15}
WHIP={('S34','S5'):(1,0),('S5','S6'):(0,1),('S6','S7'):(1,0)}
CUT={}
for a,b in zip(ORDER,ORDER[1:]):
    if IDX[a] and IDX[b]: CUT[(a,b)]=(min(IDX[b]),max(IDX[a]))
yy,xx=np.mgrid[-1:1:H*1j,-1:1:W*1j]; RR=np.clip((xx**2*.8+yy**2*.75)-.35,0,None).astype('f4')[...,None]
def load(s,f):
    im=Image.open(IDX[s][f]).convert('RGB').resize((W,H),Image.LANCZOS); a=np.asarray(im,'f4')/255
    bl=np.stack([nd.gaussian_filter(a[::2,::2,c],1.1) for c in range(3)],2); a=np.clip(a+.38*(a-np.asarray(Image.fromarray((np.clip(bl,0,1)*255).astype('u1')).resize((W,H),Image.BICUBIC),'f4')/255),0,1)
    g,th=BLOOM[s]; sm=a[::6,::6]; lum=sm.max(2,keepdims=True); br=sm*np.clip((lum-th)/(1-th),0,1); q=sum(np.stack([nd.gaussian_filter(br[...,c],z) for c in range(3)],2)*w for z,w in((3,.5),(9,.35),(24,.3))); q=np.asarray(Image.fromarray((np.clip(q,0,1)*255).astype('u1')).resize((W,H),Image.BICUBIC),'f4')/255; a=1-(1-a)*(1-g*q)
    v=VIG.get(s,0); return a*(1-v*RR) if v else a
def sm(u): u=min(1,max(0,u)); return u*u*(3-2*u)
def frame(f):
    S=[s for s in ORDER if f in IDX[s]]
    if not S: return None
    if len(S)>1:
        a,b=S[0],S[1]; lo,hi=CUT[(a,b)]; n=hi-lo+1
        if (a,b) in WHIP: im=load(b,f); S=[b]
        else:
            k=sm((f-lo+1)/(n+1)); im=load(a,f)*(1-k)+load(b,f)*k
            if (a,b)==('S8','S9'): im=np.clip(im+.35*np.sin(np.pi*k),0,1)
    else: im=load(S[0],f)
    for (a,b),d in WHIP.items():
        if (a,b) not in CUT: continue
        lo,hi=CUT[(a,b)]; r=f-lo; p={-3:.12,-2:.35,-1:1.,0:1.,1:.42,2:.16,3:.05}.get(r)
        if p: L=int(260*p)|1; ax=1 if d[0] else 0; im=nd.uniform_filter1d(nd.uniform_filter1d(im,L,axis=ax,mode='reflect'),max(1,L//2)|1,axis=ax,mode='reflect'); sh=int((90 if r<0 else -90)*p); im=np.roll(im,sh,axis=ax) if False else im
    rng=np.random.default_rng(f); im=im+(rng.standard_normal((H//2,W//2,1)).repeat(2,0).repeat(2,1)*.003).astype('f4'); return (np.clip(im,0,1)*255+.5).astype('u1').tobytes()
if __name__=='__main__':
    out=sys.argv[1]; f0,f1=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (0,END)
    miss=[f for f in range(f0,f1) if not any(f in IDX[s] for s in ORDER)]; print('missing',len(miss),miss[:10])
    af=[]; 
    if f0==0 and f1==END: af=['-i',R+'audio/mix.wav']
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-',*af,'-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','slow' if af else 'veryfast','-crf','17','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',*(['-c:a','aac','-b:a','256k','-shortest'] if af else []),'-movflags','+faststart',out],stdin=subprocess.PIPE)
    with Pool(int(os.environ.get('NP','4'))) as P:
        for b in P.imap(frame,range(f0,f1),chunksize=4):
            if b: p.stdin.write(b)
    p.stdin.close(); p.wait(); print('ok',out)
