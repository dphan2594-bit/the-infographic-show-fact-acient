from warp import *
from slicer import slice_x
import pickle,trimesh,re
from shapely.geometry import Polygon,LineString,MultiPolygon,box
from shapely.ops import unary_union
X0=-.0045
out={}   # name -> (V,F,mat)
def put(n,v,f,m): 
    if len(f): out[n]=(np.asarray(v,np.float32),np.asarray(f,np.int32),m)
def polys(g): return [q for q in getattr(g,'geoms',[g]) if q.geom_type=='Polygon' and q.area>1e-8]
def cap(g,x):
    V=[];F=[];o=0
    for q in polys(g):
        v,f=trimesh.creation.triangulate_polygon(q,engine='earcut'); V.append(np.c_[np.full(len(v),x),v]); 
        # orient +x
        a,b,c=[v[f[:,i]] for i in range(3)]; s=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(b[:,1]-a[:,1])*(c[:,0]-a[:,0])
        f=np.where(s[:,None]<0,f[:,::-1],f); F.append(f+o); o+=len(v)
    return (np.concatenate(V),np.concatenate(F)) if V else (np.zeros((0,3)),np.zeros((0,3),int))
def wall(g,x0,x1):
    V=[];F=[];o=0
    for q in polys(g):
        for r in [q.exterior,*q.interiors]:
            p=np.array(r.coords)[:-1]; n=len(p); V+= [np.c_[np.full(n,x0),p],np.c_[np.full(n,x1),p]]
            i=np.arange(n); j=(i+1)%n; F.append(np.r_[np.c_[i,j,j+n],np.c_[i,j+n,i+n]]+o); o+=2*n
    return np.concatenate(V),np.concatenate(F)
def cut(v,f):
    m=trimesh.Trimesh(v,f,process=False); s=trimesh.intersections.slice_mesh_plane(m,[-1,0,0],[X0,0,0]); return s.vertices,s.faces
warped={}
def W(i):
    if i not in warped: v,f=mesh(i); warped[i]=(HEAD(v),f)
    return warped[i]
def sel(sy,rx,zlo=1.44): return [p for p in A['parts'] if p['system'] in sy and p['bounds'][0][1]>zlo and re.search(rx,p['name'])]
CRAN='Frontal bone|parietal bone|Occipital bone|temporal bone|Sphenoid|Ethmoid|nasal bone|maxilla|palatine|zygomatic|lacrimal bone|Vomer'
cran=sel(('skeletal',),CRAN); jaw=sel(('skeletal',),'Mandible|tooth|Hyoid'); neck=sel(('skeletal',),'vertebra$|^Atlas|^Axis|Intervertebral disk',1.40)
BR='gyrus|lobe|lobule|insula|Cerebellum|Pons|Medulla|Midbrain|thalamus|Corpus callosum|Hypothal|ornix|Septum of|colliculus|Peduncle|White matter|caudate|Orbital'
brain=sel(('nervous',),BR,1.50); mus=sel(('muscular','digestive'),'.',1.38)
print(len(cran),len(jaw),len(neck),len(brain),len(mus))
def sec(ps): return unary_union([slice_x(*W(p['id']),X0).buffer(0) for p in ps if W(p['id'])[0][:,0].min()<X0<W(p['id'])[0][:,0].max()])
ext=slice_x(MH,TRI,X0); ext=Polygon(max(polys(ext),key=lambda q:q.area).exterior)
ext=Polygon(max(polys(ext.buffer(.004).buffer(-.004)),key=lambda q:q.area).exterior)
eth=[p for p in cran if p['name']=='Ethmoid']; cr2=[p for p in cran if p['name'] not in('Ethmoid','Vomer')]
air=Polygon([(-.1660,.7745),(-.1640,.7850),(-.1545,.7985),(-.1460,.8095),(-.1390,.8190),(-.1330,.8262),(-.1180,.8278),(-.1060,.8262),(-.1010,.8180),(-.0970,.8060),(-.0860,.7985),(-.0750,.7900),(-.0690,.7790),(-.0660,.7650),(-.0640,.7450),(-.0610,.7200),(-.0590,.7000),(-.0580,.6400),(-.0680,.6400),(-.0690,.6900),(-.0740,.7120),(-.0745,.7350),(-.0790,.7500),(-.0835,.7560),(-.0880,.7690),(-.0980,.7800),(-.1150,.7815),(-.1350,.7815),(-.1480,.7800),(-.1545,.7760),(-.1565,.7700)]).buffer(.0015).buffer(-.0015)
oral=Polygon([(-.1475,.7570),(-.1430,.7600),(-.1250,.7690),(-.1050,.7715),(-.0920,.7680),(-.0850,.7580),(-.0900,.7610),(-.1000,.7650),(-.1120,.7665),(-.1250,.7635),(-.1370,.7560)])
skull=sec(cr2).difference(air)
crib=LineString([(-.1365,.8295),(-.1180,.8300),(-.1015,.8290)]).buffer(.0011)
plug=Polygon([(-.056,.795),(-.047,.778),(-.012,.774),(-.002,.782),(-.02,.792)])
cl=unary_union([skull,crib,plug]).buffer(.004).buffer(-.004)
cav=max((Polygon(r) for q in polys(cl) for r in q.interiors),key=lambda q:q.area); print('cavity area cm2',cav.area*1e4)
bone=unary_union([skull,sec(jaw)]).intersection(ext.buffer(-.0012)); vert=sec(neck)
tongue=sec([p for p in mus if 'Tongue' in p['name'] or 'genioglossus' in p['name']])
muscle=sec([p for p in mus if 'Tongue' not in p['name']]).difference(tongue)
canal=Polygon([(-.056,.803),(-.030,.806),(-.010,.788),(-.021,.745),(-.0205,.70),(-.017,.64),(-.033,.64),(-.0345,.70),(-.034,.745)])
flesh=ext.difference(unary_union([cav,air,oral]))  # soft tissue everywhere else
put('skin_cap',*cap(flesh.difference(ext.buffer(-.0016)),X0),'skin_cut')
put('fat_cap',*cap(flesh.intersection(ext.buffer(-.0016)).difference(ext.buffer(-.0042)),X0),'fat')
put('flesh_cap',*cap(flesh.intersection(ext.buffer(-.0042)),X0),'flesh')
put('muscle_cap',*cap(muscle.intersection(ext.buffer(-.003)).difference(air),X0+.00015),'muscle')
put('tongue_cap',*cap(tongue.difference(oral).difference(air),X0+.0002),'tongue')
put('canal_cap',*cap(canal.difference(unary_union([vert,bone])),X0-.0008),'dura')
put('cav_back',*cap(cav.intersection(box(-.09,.76,.01,.812)),X0-.012),'mucosa')
cort=lambda g,t:g.difference(g.buffer(-t))
put('bone_cort',*cap(cort(bone,.0011),X0+.0005),'bone'); put('bone_dip',*cap(bone.buffer(-.0011),X0+.0004),'diploe')
put('bone_edge',*wall(bone,X0+.0005,X0-.001),'bone')
put('vert_cort',*cap(cort(vert,.0008),X0+.0005),'bone'); put('vert_dip',*cap(vert.buffer(-.0008),X0+.0004),'diploe')
# airway: walls + mucosa back
put('air_wall',*wall(air.intersection(ext),X0,X0-.0165),'mucosa'); put('air_back',*cap(air.intersection(ext.buffer(-.001)),X0-.0160),'mucosa')
put('oral_wall',*wall(oral,X0,X0-.02),'mucosa'); put('oral_back',*cap(oral,X0-.02),'mucosa')
for p in sel(('respiratory',),'Right inferior nasal concha')+eth:
    v,f=W(p['id']); v,f=cut(v,f); m=trimesh.Trimesh(v,f); k=v[:,0]<X0-.0035 if p in eth else np.ones(len(v),bool)
    if p in eth: s=trimesh.intersections.slice_mesh_plane(m,[-1,0,0],[X0-.0055,0,0]); m=s
    m.merge_vertices(); v=m.vertices+m.vertex_normals*.0009; put('concha_'+p['id'],v,m.faces,'mucosa')
# deep bones (inner bowl of skull) cut
for p in cr2+jaw+neck:
    v,f=W(p['id'])
    if v[:,0].min()>X0: continue
    v,f=cut(v,f); put('deep_'+p['id'],v,f,'bone_in' if p in cr2 else 'bone')
v,f=cut(MH,TRI); put('skin_half',v,f,'skin')
# brain pieces with section caps
for bi,p in enumerate(brain):
    v,f=W(p['id'])
    if v[:,0].min()>X0-.001: continue
    g=slice_x(v,f,X0); cv,cf=cut(v,f)
    if len(cf)==0: continue
    kv,kf=cap(g,X0-2e-5*bi); vv=np.r_[cv,kv]; ff=np.r_[cf,kf+len(cv)] if len(kf) else cf
    put('brain_'+p['id'],vv,ff,'white' if re.search('White|Corpus|Pons|Medulla|Midbrain|Peduncle|ornix',p['name']) else 'cereb' if 'Cerebellum' in p['name'] else 'gray')
# cribriform plate shards (extruded, pre-fractured)
rng=np.random.default_rng(4); cs=np.linspace(-.1365,-.1015,8)
for i,(a,b) in enumerate(zip(cs[:-1],cs[1:])):
    g=crib.intersection(box(a,.80,b,.86)); 
    for j,(xa,xb) in enumerate(((X0+.0004,X0-.006),(X0-.006,X0-.014))):
        v1,f1=cap(g,xa); v2,f2=cap(g,xb); w,wf=wall(g,xa,xb); put(f'crib_{i}_{j}',np.r_[v1,v2,w],np.r_[f1,f2[:,::-1]+len(v1),wf+len(v1)+len(v2)],'bone')
# cranial cavity volume (for liquids) from brain voxels
from skimage import measure,morphology
from scipy import ndimage as nd
pit=.0016; lo=np.array([-.085,-.16,.76]); hi=np.array([.085,.055,.93]); sh=np.ceil((hi-lo)/pit).astype(int); vol=np.zeros(sh,bool)
for p in brain:
    v,f=W(p['id']); m=trimesh.Trimesh(v,f,process=False); s=m.sample(min(60000,max(3000,int(m.area*1.2e6)))); i=((s-lo)/pit).astype(int); i=i[((i>=0)&(i<sh)).all(1)]; vol[tuple(i.T)]=1
b=nd.binary_closing(np.pad(vol,12),morphology.ball(6)); b=nd.binary_fill_holes(b); b=nd.binary_dilation(b,morphology.ball(2)); b=nd.gaussian_filter(b.astype(float),1.6)
V,F,_,_=measure.marching_cubes(b,.5); V=(V-12+.5)*pit+lo
# clip bottom at foramen
m=trimesh.Trimesh(V,F); m=max(m.split(only_watertight=False),key=lambda q:len(q.faces)); m=trimesh.smoothing.filter_laplacian(m,iterations=3)
put('cavity',m.vertices,m.faces,'liquid'); print('cavity mesh',len(m.vertices),m.bounds.round(3).tolist())
pickle.dump(dict(parts=out,ext=np.array(ext.exterior.coords),cav=np.array(cav.exterior.coords),X0=X0),open('../data/section.pkl','wb'))
# full versions
full={}
for p in cran+jaw+neck: v,f=W(p['id']); full['b_'+p['id']]=(v.astype('f4'),f.astype('i4'),'bone' )
for p in sel(('respiratory',),'inferior nasal concha'): v,f=W(p['id']); full['b_'+p['id']]=(v.astype('f4'),f.astype('i4'),'bone')
for p in brain: v,f=W(p['id']); full['n_'+p['id']]=(v.astype('f4'),f.astype('i4'),'gray')
pickle.dump(full,open('../data/full.pkl','wb')); print(len(out),len(full))
