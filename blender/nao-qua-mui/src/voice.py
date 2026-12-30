import os
import subprocess,json
A=os.environ.get('WORK','../')+'audio/'; end=[4.31,6.24,3.41,4.92,3.48,5.68,11.42]; T=1.08; t=.05; S=[]
fc='';inp=[]
for i,e in enumerate(end):
    inp+=['-i',f'{A}l{i}.mp3']; d=(e+.06)/T; fc+=f'[{i}:a]atrim=0:{e+.06:.3f},asetpts=PTS-STARTPTS,atempo={T},afade=t=out:st={d-.05:.3f}:d=0.05,aresample=48000,adelay={int(t*1000)}:all=1[a{i}];'; S.append((round(t,3),round(t+e/T,3))); t+=e/T+.12
fc+=''.join(f'[a{i}]' for i in range(7))+'amix=inputs=7:normalize=0,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80:makeup=2,loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000[o]'
subprocess.run(['ffmpeg','-y','-v','error',*inp,'-filter_complex',fc,'-map','[o]','-ac','1',A+'voice.wav'],check=True); json.dump(S,open(A+'lines.json','w')); print(S)
