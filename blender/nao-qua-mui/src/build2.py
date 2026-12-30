# torso bones + heart (head space, zup metres, DEAD pose), resin blob, mummy shell
import sys,pickle,re,time,numpy as np,trimesh
from atlas import *; from human import *
from scipy import ndimage as nd; from skimage.measure import marching_cubes
def sm(x,a,b): u=np.clip((x-a)/(b-a),0,1); return u*u*(3-2*u)
def T(v):
    x,y,z=v.T; k=sm(z,1.30,1.45); y1=.82*(y-.099)+.055; y2=.96*y-.0605; X=x*(1.04-.04*k)+np.sign(x)*.036*sm(abs(x),.055,.165)*sm(z,1.27,1.36); return np.c_[X,y1*(1-k)+y2*k,(z-.795)]
def merge(ids,f=T):
    V=[];F=[];o=0
    for i in ids: v,t=mesh(i); V.append(f(v)); F.append(t+o); o+=len(v)
    return np.concatenate(V).astype('f4'),np.concatenate(F).astype('i4')
which=sys.argv[1]
if which=='torso':
    N=lambda rx,sy: [p['id'] for p in A['parts'] if re.search(rx,p['name'],re.I) and p['system'] in sy]
    full=pickle.load(open('../data/full.pkl','rb')); have={k[2:] for k in full}
    rib=N(r'(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth) rib$',['skeletal']); cart=N(r'costal cartilage$',['skeletal']); st=['FJ3178','FJ3290','FJ3153']
    ver=[i for i in N(r'(thoracic|lumbar) vertebra$',['skeletal']) if i not in have]; disc=[i for i in N(r'^Intervertebral disk',['skeletal']) if i not in have]
    gir=['FJ3237','FJ3362','FJ3279','FJ3384']; pel=['FJ3152','FJ3288','FJ3393']
    D={'ribs':merge(rib),'cart':merge(cart),'spine':merge(ver+st),'disc':merge(disc),'gird':merge(gir),'pelv':merge(pel,lambda v:T(v)*[1.1,1,1])}
    # humeri: similarity shoulder->elbow of the posed body
    V=morph({**MALE,**CLOSED}); from chars import DEAD_P; pv,mt=pose(V,DEAD_P(V))
    for s,i,sg in(('R','FJ3368',-1),('L','FJ3262',1)):
        v,f=mesh(i); a0=np.array([sg*.165,.022,1.392]); b0=np.array([sg*.222,.03,1.125]); a1=zup(jp(V,mt,'upperarm01.'+s)[None])[0]; b1=zup(jp(V,mt,'lowerarm01.'+s)[None])[0]; k=np.linalg.norm(b1-a1)/np.linalg.norm(b0-a0); R=align(b0-a0,b1-a1); D['hum'+s]=(((v-a0)@R.T*k+a1).astype('f4'),f.astype('i4')); print(s,a1,b1,k)
    H=lambda x:'heart'
    box=lambda p:p['bounds'][0][1]>1.245 and p['bounds'][1][1]<1.345 and p['bounds'][1][0]<.09 and p['bounds'][0][0]>-.05
    ca=[p['id'] for p in A['parts'] if p['system']=='arterial' and re.search('coronary|interventricular',p['name'],re.I) and not re.search('septal',p['name'],re.I) and box(p)]; cv=[p['id'] for p in A['parts'] if p['system']=='venous' and re.search('cardiac vein|interventricular vein|vein of left ventricle|coronary sinus',p['name'],re.I) and box(p)]
    D['h_vent']=merge(['FJ2428']); D['h_atr']=merge(['FJ2438','FJ2439']); D['h_ca']=merge(ca); D['h_cv']=merge(cv); D['h_ao']=merge(['FJ3411','FJ3413']+N('^Descending thoracic aorta$|^Abdominal aorta$|^(Right|Left) common carotid artery$|^Brachiocephalic|^(Right|Left) subclavian artery$',['arterial'])); D['h_pt']=merge(['FJ2966']+N('^(Right|Left) pulmonary artery$',['arterial','venous'])); D['h_vc']=merge(['FJ3441','FJ3645'])
    from chars import FBODY
    tri=np.array([t for q in FBODY for t in ((q[0],q[1],q[2]),(q[0],q[2],q[3]))[:len(q)-2]]); body=trimesh.Trimesh(zup(pv),tri,process=False)
    for k,(v,f) in D.items():
        i=np.random.default_rng(0).choice(len(v),min(400,len(v)),False); q=trimesh.proximity.signed_distance(body,v[i]); print(k,len(v),v.min(0).round(3),v.max(0).round(3),'outside',(q<0).mean().round(3),'min',q.min().round(4))
    pickle.dump(D,open('../data/torso.pkl','wb'))
if which=='resin':
    d=pickle.load(open('../data/section.pkl','rb')); v,f,_=d['parts']['cavity']; X0=d['X0']; v=np.asarray(v,float); m=trimesh.Trimesh(v,f,process=True); print('wt',m.is_watertight)
    p=.002; lo=v.min(0)-.008; hi=v.max(0)+.008; g=[np.arange(a,b,p) for a,b in zip(lo,hi)]; g[0]=np.arange(X0-.09,X0,p); G=np.stack(np.meshgrid(*g,indexing='ij'),-1)
    from slicer import slice_x; from shapely import contains_xy
    vol=np.zeros(G.shape[:3],bool); yy,zz=np.meshgrid(g[1],g[2],indexing='ij')
    for i,x in enumerate(g[0]): q=slice_x(v,f,x); vol[i]=contains_xy(q.buffer(.0006),yy,zz) if not q.is_empty else False
    wav=lambda x,z:-.004+.0035*np.sin(z*60+1)+.003*np.sin(x*75+z*30)
    full=np.concatenate([vol,vol[::-1]],0); gx=X0-.09+p*np.arange(full.shape[0]); X,Y,Z=np.meshgrid(gx,g[1],g[2],indexing='ij'); 
    for nm,mask in(('resin',full&(Y>wav(X,Z))&(Z>.785)),('cav',full)):
        s=nd.gaussian_filter(mask.astype('f4'),1.3); V,F,_,_=marching_cubes(np.pad(s,1),.5); V=(V-1)*p+[gx[0],g[1][0],g[2][0]]; F=F[:,::-1]; t=trimesh.Trimesh(V,F); t=t if t.volume>0 else trimesh.Trimesh(V,F[:,::-1]); print(nm,len(t.vertices),t.bounds.round(3),t.volume*1e6); pickle.dump((t.vertices.astype('f4'),t.faces.astype('i4')),open(f'../data/{nm}.pkl','wb'))
if which=='mummy':
    from chars import FBODY; V=morph({**MALE,**CLOSED})
    P={'upperarm01.L':aim(V,'lowerarm01.L',(.06,-1,-.02)),'lowerarm01.L':aim(V,'wrist.L',(-.08,-1,.20)),'upperarm01.R':aim(V,'lowerarm01.R',(-.06,-1,-.02)),'lowerarm01.R':aim(V,'wrist.R',(.08,-1,.20)),**curl(V,'L',8),**curl(V,'R',8),'upperleg01.L':aim(V,'lowerleg01.L',(-.09,-1,0)),'upperleg01.R':aim(V,'lowerleg01.R',(.09,-1,0)),'foot.L':local((1,0,0),6),'foot.R':local((1,0,0),6)}
    pv,mt=pose(V,P); z=zup(pv); tri=np.array([t for q in FBODY for t in ((q[0],q[1],q[2]),(q[0],q[2],q[3]))[:len(q)-2]]); u,inv=np.unique(tri,return_inverse=True); m=trimesh.Trimesh(z[u],inv.reshape(-1,3),process=True)
    p=.005; vx=m.voxelized(p); M=np.pad(vx.matrix,14); org=vx.transform[:3,3]-14*p; M=nd.binary_closing(M,iterations=2); M=nd.binary_fill_holes(M)
    for i in range(M.shape[2]): M[:,:,i]=nd.binary_fill_holes(M[:,:,i])
    dt=nd.distance_transform_edt(~M); big=dt<5; ins=nd.distance_transform_edt(big)>5-1.6  # closing r=9 vox + 1.8 vox thick
    ins|=dt<1.6; s=nd.gaussian_filter(ins.astype('f4'),2.0); Vv,F,_,_=marching_cubes(s,.5); Vv=Vv*p+org; t=trimesh.Trimesh(Vv,F); 
    if t.volume<0: t.invert()
    c=max(t.split(only_watertight=False),key=lambda q:len(q.vertices)); trimesh.smoothing.filter_taubin(c,iterations=12); print(len(c.vertices),c.bounds.round(3)); pickle.dump((c.vertices.astype('f4'),c.faces.astype('i4')),open('../data/mummy.pkl','wb'))
