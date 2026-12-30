# where every 2D label sits in every frame (camera projection of heads / props) -> data/labels.json ; python labels.py
import json; from film import *
from scipy.ndimage import gaussian_filter1d as g1
W,H=1080,1920
def project(cam,p,asp=9/16):
    c,g,ro,ln=cam; c=np.asarray(c,float); f=np.asarray(g,float)-c; f/=np.linalg.norm(f); r=np.cross(f,(0,0,1.)); r/=np.linalg.norm(r); u=np.cross(r,f); a=math_r(float(ro)); x=cos(a)*r+sin(a)*u; y=-sin(a)*r+cos(a)*u; v=np.asarray(p,float)-c; z=v@f; k=float(ln)/36/max(z,.05); return .5+k*(v@x)/asp,.5-k*(v@y),z
def head(w,up=.36): return lambda s,t: s.bone(w,t,'head')+np.array([0,0,up])
def at(p): return lambda s,t: np.asarray(p(s,t) if callable(p) else p,float)
# shot, text, from, to (film seconds), anchor (3D) or fixed (x,y 0..1), style, extra
L=[
 ('A01','ÔNG LÀM VƯỜN',.42,1.36,head('ke',.42),'tag',{}),
 ('A01','TỂ TƯỚNG',1.48,2.62,head('salih',.40),'tag',dict(strike=2.0)),
 ('A02','SẾP LÀM VƯỜN CỦA VUA',3.34,4.56,head('ke',.42),'tag',{}),
 ('A02','KIÊM ĐAO PHỦ',4.98,5.95,at((2.45,19.75,2.30)),'tag',dict(dark=1)),
 ('A04','THỔ NHĨ KỲ|NĂM 1822',10.62,12.02,(.5,.205),'title',{}),
 ('A04','VUA THỔ NHĨ KỲ',12.26,13.10,head('mahmud',.40),'tag',{}),
 ('A04','TỂ TƯỚNG SALIH',13.62,14.62,head('salih',.40),'tag',{}),
 ('A05','THẮNG = SỐNG',17.98,18.98,(.5,.475),'win',{}),
 ('A06','THUA = CHẾT',19.08,20.30,(.5,.180),'lose',{}),
 ('B01','KHÔNG CÓ',24.44,25.12,at(lambda s,t:(.235,-.08,0.86+.37)),'stamp',{}),
 ('B03','VUA THA',31.12,33.04,(.5,.180),'win',{}),
 ('B04','KHÔNG THA',33.22,35.33,(.5,.180),'lose',{}),
 ('B05','',39.66,40.86,(.5,.180),'clock',{}),
 ('C02','CHẠY ĐUA?',48.72,50.42,(.5,.418),'pick',dict(on=48.76)),
 ('C02','NGỒI CHỜ?',48.72,50.42,(.5,.585),'pick',dict(on=49.61)),
]
TAGS=[('NGƯỜI TA KỂ',10.60,22.55),('SÁCH SỬ GHI',27.24,47.55)]
if __name__=='__main__':
    out=[]
    for n,tx,a,b,anc,st,ex in L:
        s=SHOTS[n](); fs=list(range(max(s.f0,round(a*FPS)),min(s.f1+s.post,round(b*FPS))))
        if callable(anc): q=np.array([project(s.cam((f-s.f0)/FPS),anc(s,(f-s.f0)/FPS))[:2] for f in fs]); q=g1(q,2.2,axis=0,mode='nearest')
        else: q=np.array([anc]*len(fs))
        out.append(dict(shot=n,text=tx,style=st,f0=fs[0],pos=[[round(float(x)*W,1),round(float(y)*H,1)] for x,y in q],**{k:(round(v*FPS) if k in('strike','on') else v) for k,v in ex.items()})); print(n,tx,fs[0],fs[-1],out[-1]['pos'][0],out[-1]['pos'][-1])
    json.dump(dict(labels=out,tags=[(t,round(a*FPS),round(b*FPS)) for t,a,b in TAGS]),open(DP+'data/labels.json','w'),ensure_ascii=False)
