# foot contact times of every running / walking shot -> data/steps.json (seconds in the film)
import json; from film import *
out={}
for n,ws in dict(S04=['salih'],S05=['salih','ke'],S06=['salih','ke'],S07=['ke'],S08=['salih','ke'],S12=['ke#legs'],S14=['salih'],S21=['ke','ke#legs']).items():
    s=SHOTS[n](); s.hq=0
    for w in ws:
        r=s.R[w]; t=np.arange(-.1,s.t1-s.t0+.1,1/96); Z={h:[] for h in 'LR'}
        for u in t:
            P,T=s.act(w,u)[:2]; M=fk(r.sk,P,T)
            for h in 'LR': Z[h].append(m2w(pt(M,'foot.'+h,r.h['foot.'+h]))[2] if 'foot.L' in r.h else 0)
        c=[]
        for h in 'LR':
            z=np.array(Z[h]); v=np.gradient(z)*96; lo=z.min()
            for i in range(1,len(t)): 
                if v[i-1]<-.25 and v[i]>=-.25 and z[i]<lo+.06: c.append(s.t0+t[i])
        out[f'{n}_{w}']=[round(float(x),3) for x in sorted(c) if s.t0<=x<=s.t1]
        print(n,w,out[f'{n}_{w}'])
json.dump(out,open(DP+'data/steps.json','w'))
