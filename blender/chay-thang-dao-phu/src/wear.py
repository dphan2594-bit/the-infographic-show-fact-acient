from cast import *
from garment import Garment,Sim,loop_sub,vnormals,bind,slice_faces_plane,edges_of
import trimesh
RNG=np.random.default_rng
def trimesh_obj(name,V,F,m,uv=None):
    me=bpy.data.meshes.new(name); n=len(F); me.vertices.add(len(V)); me.vertices.foreach_set('co',np.asarray(V,'f4').ravel()); me.loops.add(n*3); me.loops.foreach_set('vertex_index',F.astype('i4').ravel()); me.polygons.add(n); me.polygons.foreach_set('loop_start',np.arange(0,3*n,3,dtype='i4')); me.update(calc_edges=True)
    if uv is not None: l=me.uv_layers.new(name='uv'); l.data.foreach_set('uv',uv.astype('f4').reshape(-1))
    me.shade_smooth(); me.materials.append(m); o=bpy.data.objects.new(name,me); lib.S.collection.objects.link(o); return o
class Layer:
    """offset patch bound to the robe surface. planes: list of (normal,origin) in rest MH space kept on + side"""
    def __init__(s,rb,name,m,off=.10,planes=(),keep=None,thick=.0,tube=0,pull=None,sub=False):
        g=rb.g; V,F,uv=g.V1,g.F1,g.uv; lab=np.arange(len(F))
        # carry uv through slicing by per-corner explode
        V=V[F].reshape(-1,3); F=np.arange(len(V)).reshape(-1,3); U=uv.reshape(-1,2)
        if keep is not None: k=keep(V[F].mean(1),g.farm); F=F[k]
        for n,o in planes:
            n=np.array(n,float); o=np.array(o,float); VV=np.c_[V,U]; d=(V-o)@n; nv=[VV]; nf=[]; cnt=len(VV)
            for f in F:
                s_=d[f]>=0; c=s_.sum()
                if c==3: nf.append(f)
                elif c==0: continue
                else:
                    if c==1: i=int(np.argmax(s_)); a,b,e=f[i],f[(i+1)%3],f[(i+2)%3]
                    else: i=int(np.argmin(s_)); a,b,e=f[i],f[(i+1)%3],f[(i+2)%3]
                    p=VV[a]+(VV[b]-VV[a])*(d[a]/(d[a]-d[b])); q=VV[a]+(VV[e]-VV[a])*(d[a]/(d[a]-d[e])); nv.append(np.stack([p,q])); P,Q=cnt,cnt+1; cnt+=2
                    if c==1: nf.append([a,P,Q])
                    else: nf+= [[P,b,e],[P,e,Q]]
            VV=np.concatenate(nv); V,U=VV[:,:3],VV[:,3:]; F=np.array(nf)
        uvc=U[F]; key=np.round(V*2e4).astype(np.int64); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); V=V[ix]; F=inv.reshape(-1)[F]; ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0]); F=F[ok]; uvc=uvc[ok]; us=np.unique(F); mp=-np.ones(len(V),int); mp[us]=np.arange(len(us)); V=V[us]; F=mp[F]
        s.V=V; s.F=F; s.B=bind(V,g.V1,g.F1); s.off=off if np.isscalar(off) else None; s.ofn=None if np.isscalar(off) else off
        s.o=trimesh_obj(rb.name+'_'+name,zu(V),F,m,uvc); s.offv=(np.full(len(V),off) if np.isscalar(off) else off(V)).astype(float)
        E,_,c=edges_of(F); be=E[c==1]; s.border=np.unique(be); s.be=be
        if tube==0: s.offv[s.border]*=.35   # tuck the edge in so the layer reads as thick cloth
        if thick: q=s.o.modifiers.new('t','SOLIDIFY'); q.thickness=thick; q.offset=-1
    def update(s,X,N): 
        p=s.B@X; n=s.B@N; n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); s.P=p+n*s.offv[:,None]; s.N=n; s.o.data.vertices.foreach_set('co',zu(s.P).astype('f4').ravel()); s.o.data.update()
class Strands:
    """hair curves bound to a moving surface. roots: B sparse(root->surface verts), local strand pts (n,k,3) in frame (t,b,n)"""
    def __init__(s,name,m,n,k,rad=(.0007,.0002)):
        h=bpy.data.hair_curves.new(name); h.add_curves([k]*n); s.h=h; s.n=n; s.k=k; r=np.linspace(rad[0],rad[1],k); 
        if 'radius' not in h.attributes: h.attributes.new('radius','FLOAT','POINT')
        h.attributes['radius'].data.foreach_set('value',np.tile(r,n).astype('f4')); h.materials.append(m); s.o=bpy.data.objects.new(name,h); lib.S.collection.objects.link(s.o)
    def set(s,P): s.h.position_data.foreach_set('vector',zu(P.reshape(-1,3)).astype('f4').ravel()); s.o.data.update_tag()
def hairmat(name,col,col2=None,rough=.45):
    m=mat(name,col,rough=rough,spec=.35); 
    if col2:
        nt=m.node_tree; b=nt.nodes['Principled BSDF']; hi=nt.nodes.new('ShaderNodeHairInfo'); mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; nt.links.new(hi.outputs['Random'],mx.inputs[0]); mx.inputs[6].default_value=(*srgb(col),1); mx.inputs[7].default_value=(*srgb(col2),1); nt.links.new(mx.outputs[2],b.inputs['Base Color'])
    return m
BV=base()[0]
def region(kind):
    x,y,z=BV[:,0],BV[:,1],BV[:,2]; ax=np.abs(x)
    def st(a,b,v): return np.clip((v-a)/(b-a),0,1)
    lips=np.sqrt((x/.30)**2+((y-6.665)/.125)**2); nolip=st(.95,1.12,lips)
    mous=st(.50,.36,ax)*st(6.70,6.75,y)*st(6.93,6.86,y+ .10*np.clip(ax-.12,0,1)/.3*0)*(z>1.25)
    line=6.72+np.clip(ax-.30,0,1)*1.05                    # cheek line rises from mouth corner to sideburn
    jaw=st(line+.03,line-.10,y)*(z>.42)*(y>5.98)*st(5.95,6.1,y); side=(ax>.60)*(z>.45)*(z<1.12)*(y>6.9)*st(7.6,7.35,y)*st(1.12,.98,z)
    if kind=='mous': return mous*nolip
    if kind=='beard': return np.maximum(jaw,side)*nolip
    return np.maximum(np.maximum(jaw,side),mous)*nolip
def beard(actor,name,m,n=7000,k=7,kind='full',length=lambda x,y,z:.35,flow=None,rad=(.0008,.00025),clump=.55,seed=1,wave=.03,dens=1.):
    """grow strands from face region (length in dm)"""
    v=actor.V0; w=region(kind); T=np.array([t for q in FV for t in((q[0],q[1],q[2]),(q[0],q[2],q[3]))]); tw=w[T].mean(1); T=T[tw>.05]; tw=tw[tw>.05]; a=np.linalg.norm(np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]]),axis=1); r=RNG(seed); p=a*tw; idx=r.choice(len(T),n,p=p/p.sum()); u=r.random((n,2)); f=u.sum(1)>1; u[f]=1-u[f]; bc=np.c_[1-u.sum(1),u]
    tri=T[idx]; root=np.einsum('nk,nkc->nc',bc,v[tri]); rb=np.einsum('nk,nkc->nc',bc,BV[tri]); N=np.cross(v[tri[:,1]]-v[tri[:,0]],v[tri[:,2]]-v[tri[:,0]]); N/=np.linalg.norm(N,axis=1,keepdims=True)
    L=length(rb[:,0],rb[:,1],rb[:,2])*(.8+.35*r.random(n))*(.6+.4*np.einsum('nk,nk->n',bc,w[tri])); D=flow(rb) if flow else np.stack([rb[:,0]*.25,-np.ones(n),.25*np.ones(n)],1); D/=np.linalg.norm(D,axis=1,keepdims=True)
    t=np.linspace(0,1,k)[None,:,None]; d0=N*.75+D*.6; d0/=np.linalg.norm(d0,axis=1,keepdims=True); lo=L[:,None,None]
    P=root[:,None]+lo*(d0[:,None]*(t-t*t*.75)*.55+D[:,None]*(t*t*.35+t*.45)); P+=wave*np.minimum(lo,1.5)*np.stack([np.sin(t[...,0]*7+r.random((n,1))*6.3),0*t[...,0].repeat(n,0),np.cos(t[...,0]*6+r.random((n,1))*6.3)],-1)*t
    # clumps: pull to guide strands
    gi=r.choice(n,max(12,n//45),replace=False); from scipy.spatial import cKDTree; _,j=cKDTree(root[gi]).query(root); G=P[gi][j]; P=P*(1-clump*t**1.5)+(G+(root-root[gi][j])[:,None]*(1-t*.75))*clump*t**1.5
    W_=sp.csr_matrix((bc.ravel(),(np.repeat(np.arange(n),3),tri.ravel())),shape=(n,19158)); s=Strands(actor.name+'_'+name,m,n,k,rad); s.P0=P; s.Wr=W_; s.root0=root; s.WS=W_@WS; s.t=t; s.L=L; s.actor=actor; 
    def upd(sway=(0,0,0)):
        A=np.stack([actor.M[b][:3] for b in BN]).reshape(len(BN),12); X=(s.WS@A).reshape(-1,3,4); dl=s.Wr@actor.v-s.root0; Q=np.einsum('nij,nkj->nki',X[:,:,:3],s.P0+dl[:,None])+X[:,None,:,3]; Q=Q+np.asarray(sway)[None,None]*(s.t*lo)**2; s.set(Q)
    s.update=upd; actor.objs.append(s.o); actor.hair=getattr(actor,'hair',[])+[s]; bw=getattr(actor,'bw',np.zeros(19158)); actor.bw=np.maximum(bw,w)
    me=actor.o.data; at=me.attributes.get('beard') or me.attributes.new('beard','FLOAT','POINT'); at.data.foreach_set('value',actor.bw[actor.used].astype('f4')); return s
def stache(actor,m,n=3000,k=9,span=.78,droop=.16,curl_=.20,thick=.13,rad=(.0010,.0003),seed=5):
    """handlebar moustache: strands follow one guide curve per side"""
    s=beard(actor,'mous',m,n,k,'mous',lambda x,y,z:.5+0*x,flowstache_,rad,clump=0,seed=seed); r=RNG(seed); v=actor.V0; up=np.array([0,v[:13380][(np.abs(BV[:13380,1]-6.80)<.03)&(np.abs(BV[:13380,0])<.05)&(BV[:13380,2]>1.4)][:,1].mean(),0]); f=v[:13380][(np.abs(BV[:13380,1]-6.80)<.03)&(np.abs(BV[:13380,0])<.05)&(BV[:13380,2]>1.4)][:,2].max()
    t=np.linspace(0,1,k); root=s.root0; sg=np.sign(root[:,0]+1e-6); ln=(.72+.28*r.random(n)); x0=np.abs(root[:,0]); T=np.clip(x0[:,None]/span+(1-x0[:,None]/span)*t[None]*ln[:,None],0,1)
    gx=T*span; gy=up[1]+.02-droop*np.sin(np.pi*np.clip(T*1.15,0,1))+curl_*np.clip((T-.62)/.38,0,1)**1.8; gz=f+.17-.62*T**1.8; G=np.stack([sg[:,None]*gx,gy,gz],-1)
    off=root-np.stack([sg*x0,up[1]+.02-droop*np.sin(np.pi*np.clip(x0/span*1.15,0,1)),f+.02-.62*(x0/span)**1.8],1); w=(1-T)**.55*np.where(T>.9,.6,1); P=G+off[:,None]*w[...,None]*1.1+r.normal(0,1,(n,1,3))*thick*.35*w[...,None]; P[:,0]=root; P[:,1]=P[:,1]*.75+root*.25; s.P0=P; return s
def flowstache_(rb): return np.stack([np.sign(rb[:,0]),-np.ones(len(rb)),0*rb[:,0]],1)
def fur(rb,name,layer_or_path,m,n=5000,L=.22,rad=(.0006,.0002),k=4,seed=3,width=.35,flow=(0,-1,0)):
    """fur along polyline path given as rest-space points sampled on the robe: pts (q,3)"""
    g=rb.g; r=RNG(seed); q=layer_or_path; i=r.integers(0,len(q),n); p=q[i]+r.normal(0,1,(n,3))*width*np.array([.5,.35,.2]); tm=trimesh.Trimesh(g.V1,g.F1,process=False); c,d,t=tm.nearest.on_surface(p); B=bind(c,g.V1,g.F1); N0=vnormals(g.V1,g.F1); s=Strands(rb.name+'_'+name,m,n,k,rad); tt=np.linspace(0,1,k)[None,:,None]; rnd=r.normal(0,.45,(n,1,3)); ln=L*(.7+.6*r.random((n,1,1))); fl=np.array(flow,float)
    def upd(X,N):
        P=B@X; M_=B@N; M_/=np.linalg.norm(M_,axis=1,keepdims=True); s.set(P[:,None]+M_[:,None]*.17+ln*(M_[:,None]*tt*.75+(rnd*.8+fl)*tt*(.35+.4*tt)))
    s.update2=upd; rb.furs.append(s); return s
class Robe:
    def __init__(s,actor,g,m,name='robe'):
        s.a=actor; s.g=g; s.name=actor.name+'_'+name; s.furs=[]; s.layers=[]; s.o=trimesh_obj(s.name,zu(g.V1),g.F1,m,g.uv); q=s.o.modifiers.new('t','SOLIDIFY'); q.thickness=.006; q.offset=-1; actor.robe=s
    def layer(s,*a,**k): l=Layer(s,*a,**k); s.layers.append(l); return l
    def update(s,x):
        X=s.g.S1@x; N=vnormals(X,s.g.F1); s.X=X; s.N=N; s.o.data.vertices.foreach_set('co',zu(X).astype('f4').ravel()); s.o.data.update(); [l.update(X,N) for l in s.layers]; [f.update2(X,N) for f in s.furs]
# ---------- headwear (rest MH dm, rigid on head bone)
def turban(name,m,c=(0,8.35,.45),r=(1.35,.95,1.45),n=15,amp=.16,open_=.45,seed=2,tilt=34,fine=.012,res=(220,110),tight=.42):
    """wrapped cloth: height = upper envelope of tilted rolls"""
    rg=RNG(seed); a=np.linspace(0,2*np.pi,res[0],endpoint=False); b=np.linspace(-1.05,np.pi/2,res[1]); A,Bt=np.meshgrid(a,b); p=np.stack([np.cos(Bt)*np.sin(A),np.sin(Bt),np.cos(Bt)*np.cos(A)],-1); H_=np.zeros(A.shape); 
    for i in range(n):
        u=i/(n-1); s=1 if i%2 else -1; th=np.radians(tilt*(1-u*.75)*(.8+.4*rg.random()))*s; ph=rg.normal(0,.35); nn=np.array([np.sin(th)*np.cos(ph),np.cos(th),np.sin(th)*np.sin(ph)]); d=-.80+1.55*u**.9; q=(p@nn-d)/(tight*(.75+.5*rg.random())); bump=np.sqrt(np.clip(1-q*q,0,1)); hh=bump+u*.10+.035*np.sin(q*13+rg.random()*6)*bump; H_=np.maximum(H_,hh)
    R=1+amp*(H_-.5); P=p*np.array(r)*R[...,None]*1.0; P=P+np.array(c); V=P.reshape(-1,3); nx,ny=res; F=[]; 
    i,j=np.meshgrid(np.arange(nx),np.arange(ny-1)); k=(i+1)%nx; q=np.stack([j*nx+i,j*nx+k,(j+1)*nx+k,(j+1)*nx+i],-1).reshape(-1,4); return meshuv(name,zu(V),q,np.zeros_like(q),np.zeros((1,2)),m)
def blob(name,prof,m,c,n=56,bend_=None,rib=0,ribn=16,sq=(1,1)):
    a=np.linspace(0,2*np.pi,n,endpoint=False); prof=np.array(prof,float); t=np.linspace(0,1,len(prof)); T=np.linspace(0,1,len(prof)*4); pr=np.stack([np.interp(T,t,prof[:,0]),np.interp(T,t,prof[:,1])],1); 
    for _ in range(3): pr[1:-1]=.25*pr[:-2]+.5*pr[1:-1]+.25*pr[2:]
    V=np.concatenate([np.c_[r*np.sin(a)*sq[0]*(1+rib*np.cos(a*ribn)),np.full(n,y),r*np.cos(a)*sq[1]*(1+rib*np.cos(a*ribn))] for r,y in pr]); 
    if bend_: V=bend_(V)
    V=V+np.array(c); q=np.array([[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(len(pr)-1) for j in range(n)]); return meshuv(name,zu(V),q,np.zeros_like(q),np.zeros((1,2)),m)
def wear(actor,o): o['head']=1; actor.hats=getattr(actor,'hats',[])+[o]; actor.objs.append(o); return o
def dress(actor,P,x=None,root=None,expr=None,sway=(0,0,0)):
    actor.setpose(P,root,expr); h=actor.headM()
    for o in getattr(actor,'hats',[]): o.matrix_world=h
    for s in getattr(actor,'hair',[]): s.update(sway)
    for o,b in getattr(actor,'shoe',[]): o.matrix_world=zmat(actor.M[b])
    if x is not None: actor.robe.update(x)
# ---------- cloth materials
def cloth(name,col,col2=None,rough=.85,weave=.25,img=None,uvs=(.25,.25),sheen=.3,mix=None,coat=0,metal=0,sc=(1,1)):
    m=mat(name,col,rough=rough,coat=coat,spec=.3); nt=m.node_tree; b=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new; b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Sheen Roughness'].default_value=.4
    uv=N('ShaderNodeUVMap'); base_=None; tc=N('ShaderNodeTexCoord'); n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.3; n.inputs['Detail'].default_value=5; L(uv.outputs[0],n.inputs['Vector'])
    r=N('ShaderNodeMix'); r.data_type='RGBA'; L(n.outputs['Fac'],r.inputs[0]); r.inputs[6].default_value=(*srgb(col),1); r.inputs[7].default_value=(*srgb(col2 or col),1); out=r.outputs[2]
    if img:
        mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(*uvs,1); L(uv.outputs[0],mp.inputs[0]); im=imgnode(nt,img); L(mp.outputs[0],im.inputs[0]); mx=N('ShaderNodeMix'); mx.data_type='RGBA'; L(im.outputs[1],mx.inputs[0]); L(out,mx.inputs[6]); L(im.outputs[0],mx.inputs[7]); out=mx.outputs[2]
        rr=N('ShaderNodeMapRange'); L(im.outputs[1],rr.inputs[0]); rr.inputs[3].default_value=rough; rr.inputs[4].default_value=.35; L(rr.outputs[0],b.inputs['Roughness']); mm=N('ShaderNodeMath'); mm.operation='MULTIPLY'; L(im.outputs[1],mm.inputs[0]); mm.inputs[1].default_value=metal; L(mm.outputs[0],b.inputs['Metallic'])
    L(out,b.inputs['Base Color'])
    w=N('ShaderNodeTexWave'); w.inputs['Scale'].default_value=26; w.bands_direction='DIAGONAL'; w.inputs['Distortion'].default_value=1.; L(uv.outputs[0],w.inputs['Vector']); bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=weave; bp.inputs['Distance'].default_value=.0015; L(w.outputs['Fac'],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal']); return m
