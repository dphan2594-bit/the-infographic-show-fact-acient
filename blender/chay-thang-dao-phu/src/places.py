from sets import *
def scatter(meshes,pts,r,s=(.85,1.15)): 
    for p in pts: put(meshes[r.integers(len(meshes))],tuple(p),r.random()*6.28,r.uniform(*s))
def garden(look='gold',near=(-10,42),dens=1.,xmax=11,gate=True,beyond=True,pend=56.6,sides=(-1,1),wall=True):
    """rows along y, path in the middle, wall+pier+sea at the far end"""
    r=RNG(11); soil=mat('soil','#7a5233',col2='#573721',nscale=2.6,rough=1,bump=1.,bscale=22,detail=9); 
    gs=mat('ground','#7f9a4a',col2='#a88f5c',nscale=.55,rough=1,bump=.8,bscale=14,detail=9,contrast=(.42,.60)); pathm=mat('path','#d9b98a',col2='#bb9564',nscale=1.4,rough=1,bump=.9,bscale=30,detail=9)
    y0,y1=near; gridmesh('gnd',-40,40,y0-6,41.5,120,90,lambda X,Y:.05*np.sin(X*1.7)*np.sin(Y*.9)*(np.abs(X)>1.6)-.02,gs); gridmesh('path',-1.45,1.45,y0-6,42.6,16,240,lambda X,Y:.018+.012*np.sin(X*6+Y*2.1)+.010*np.sin(Y*5.3+X)-.05*(np.abs(X)>1.35),pathm)
    gr=[grass(i) for i in range(4)]; P=[(sg*(1.50+abs(r.normal(0,.10))),y,0) for sg in(-1,1) for y in np.arange(y0-3,41,.22/dens)]; scatter(gr,P,r,(.7,1.3)); P=[(r.uniform(-xmax-8,xmax+8),r.uniform(y0,40),0) for _ in range(int(500*dens))]; scatter(gr,[p for p in P if abs(p[0])>1.7],r,(.8,1.6))
    kinds=[[cabbage(i) for i in range(3)],[pumpkin(0)],[radish(True,i) for i in range(3)],[bush(i,.42,30,.055,('#3f8a35','#86c157'),'lettuce') for i in range(3)],[cabbage(9,('#6d3b6e','#a0709a'))],[bush(5,.55,34,.03,('#4d8f3a','#8abf52'),'onion')]]
    kinds[4]=[ _recol(kinds[0][0],'cabr','#7a3f74','#b07fae')]; order=[0,1,3,4,2,5,0,3]; br=bush(7,.30,16,.09,('#3f7f2f','#6fae44'),'pleaf')
    for k in range(int((xmax-1.6)/1.35)):
        for sg in(-1,1):
            x=sg*(2.35+1.35*k); kd=order[(k+(sg>0)*1)%len(order)]; gridmesh('bed',x-.48,x+.48,y0-3,40,9,200,lambda X,Y,x=x:.17*np.clip(1-((X-x)/.48)**2,0,1)**.7+.018*np.sin(X*23+Y*9)*np.sin(Y*13)-.03,soil)
            st=.52 if kd in(0,3,4) else (.85 if kd==1 else .34)
            for y in np.arange(y0-2.6,40,st/dens if k>2 else st): 
                q=(x+r.normal(0,.05),y+r.normal(0,.05),.13); put(kinds[kd][r.integers(len(kinds[kd]))],q if kd!=2 else (q[0],q[1],.17),r.random()*6.28,r.uniform(.85,1.2)*(1.25 if kd==0 else 1)); 
                if kd==1: put(br,(q[0]+.15,q[1]+.3,.10),r.random()*6,1.2)
    cy=[cypress(i,h) for i,h in((1,6.8),(2,5.6),(3,7.6))]; tr=[tree(i) for i in(1,2)]
    for y in np.arange(y0+1,42,5.2):
        for sg in sides: put(cy[r.integers(3)],(sg*(xmax+1.2+r.normal(0,.3)),y+r.normal(0,.5),0),r.random()*6,r.uniform(.85,1.1)); put(tr[r.integers(2)],(sg*(xmax+4.6+r.normal(0,.5)),y+2.4,0),r.random()*6,r.uniform(1.1,1.5))
    if gate: trellis(-1.0)
    if wall: seatwall(42)
    if beyond: quay_(pend=pend)
def _recol(me,name,a,b): m2=me.copy(); m2.materials[0]=leafmat(name,a,b,sc=14); return m2
def trellis(y,W=1.55,H_=2.75,rose=True):
    w=m_wood('trw','#8c6239','#5b3b20'); r=RNG(21); 
    for sg in(-1,1):
        for dy in(-.45,.45): bx('tp',(sg*W,y+dy,H_/2),(.10,.10,H_),w,.012)
        for z in np.arange(.35,H_,.42): bx('tr',(sg*W,y,z),(.05,1.0,.05),w,.008)
    for a in np.linspace(0,math.pi,9): bx('ta',(W*math.cos(a),y,H_+.55*math.sin(a)),(.06,1.05,.06),w,.008)
    for dy in(-.45,.45):
        A=np.linspace(0,math.pi,15)
        for a,b in zip(A,A[1:]): p=np.array([W*math.cos(a),H_+.55*math.sin(a)]); q=np.array([W*math.cos(b),H_+.55*math.sin(b)]); c=(p+q)/2; o=bx('tb',(c[0],y+dy,c[1]),(np.linalg.norm(q-p)+.03,.09,.09),w,.01); o.rotation_euler=(0,-math.atan2(q[1]-p[1],q[0]-p[0]),0)
    lf=bush(31,.20,16,.045,('#35752c','#6ba844'),'vine'); b=MB(); 
    for k in range(9): b.add(*[ (V,F) for V,F in [leafblade(.075,.045,(.9,.1+.3*k/9),3,cup=.6)]][0]) if False else None
    ros=[]
    for c1,c2 in(('#e2305a','#b3163c'),('#ffd9df','#f3a8b8')):
        b=MB(); 
        for ring in range(3):
            for i in range(5): V,F=leafblade(.075-.015*ring,.045-.008*ring,(.35+.4*ring,1.5+.5*ring),3,cup=.5); b.add(V@rz3((i+ring*.5)/5*6.283).T,F)
        ros.append(b.mesh('rose',[mat('rose'+c1,c1,col2=c2,nscale=30,rough=.5)]))
    for i in range(210):
        t=r.random(); 
        if t<.62: sg=r.choice([-1,1]); p=np.array([sg*W+sg*.03,y+r.uniform(-.5,.5),r.uniform(.2,H_)]); 
        else: a=r.uniform(0,math.pi); p=np.array([W*math.cos(a),y+r.uniform(-.5,.5),H_+.55*math.sin(a)+.03])
        put(lf,tuple(p),rot=(r.uniform(-1,1),r.uniform(-1,1),r.uniform(0,6)),s=r.uniform(.8,1.5))
        if rose and i%2==0: d=np.array([r.normal(0,.10),-.16-r.random()*.12 if r.random()<.6 else r.normal(0,.2),r.normal(0,.08)]); put(ros[r.integers(2)],tuple(p+d),rot=(math.pi/2+r.normal(0,.5),r.normal(0,.6),r.uniform(0,6)),s=r.uniform(.9,1.5))
def quay_(boat=True,pend=56.6):
    st=m_tiles('qst','#cdbd9d','#b3a07c','#83735a',.8); bx('quay',(0,44.6,-.75),(70,4.0,1.5),st,.03); pier(46.4,pend); sea(-.95,44,'gold' if E_.look is LOOKS['gold'] else None); hills(330); r=RNG(9)
    for x,y,s in((-26,120,1.5),(18,95,1.2),(46,170,2.),(-60,200,2.),(-9,150,1.6)): sailboat((x,y,-.9),s,r.uniform(-.6,.6))
def plaza(look='plaza',btn=True,cut=None):
    """button terrace; button centred at origin, camera on -y side, sea behind"""
    r=RNG(5); fl=m_tiles('plz','#e2d6bd','#cbb996','#9a8968',.62); bx('terr',(0,0,-.5),(26,17,1.0),fl,.05) if cut is None else bx('terr',(0,(cut+8.5)/2,-.17),(26,8.5-cut,.34),fl,.03); 
    # balustrade at back + sides
    st=m_stone('stone'); 
    for x in np.arange(-12.4,12.6,.42): lathe_('bal',[(0,0),(.10,0),(.10,.05),(.055,.09),(.09,.26),(.05,.44),(.045,.58),(.09,.62),(.09,.66),(0,.66)],st,12,(x,8.0,.12)) if False else put(_bal(),(x,8.,.10))
    bx('brl',(0,8.,.06),(25.4,.40,.12),st,.02); bx('brt',(0,8.,.83),(25.4,.36,.13),st,.03)
    for x in np.arange(-12,12.1,4.): 
        if abs(x)>.1: bx('bp',(x,8.,.5),(.46,.46,1.),st,.02); put(_urn(),(x,8.,1.0),0,1.); put(bush(3,.42,34,.05,('#3f8a35','#7dbb4f'),'urnb'),(x,8.,1.36),x); [put(_tulip(k%3),(x+r.normal(0,.13),8.+r.normal(0,.13),1.42),r.random()*6,r.uniform(.8,1.2),rot=(r.normal(0,.2),r.normal(0,.2),r.random()*6)) for k in range(9)]
    # tulip beds left/right
    soil=mat('soil','#7a5233',col2='#573721',nscale=2.6,rough=1,bump=1.,bscale=22,detail=9)
    for sg in(-1,1):
        bx('kerb',(sg*6.2,1.6,.09),(4.2,7.6,.18),st,.03); bx('sb',(sg*6.2,1.6,.13),(3.8,7.2,.16),soil,.03)
        for i,x in enumerate(np.arange(-1.7,1.71,.21)):
            for y in np.arange(-1.8,5.0,.23): put(_tulip((i//3)%3),(sg*6.2+x+r.normal(0,.04),y+r.normal(0,.04),.2),r.random()*6,r.uniform(.85,1.15),rot=(r.normal(0,.10),r.normal(0,.10),r.random()*6))
        for y in(-1.2,2.4,6.2): put(cypress(1,6.8),(sg*9.6,y,0),y,r.uniform(.8,1.05)); 
        put(tree(1),(sg*10.6,4.4,0),1,1.4); put(tree(2),(sg*7.6,6.9,0),2,1.15)
    sea(-3.2,9 if cut is not None else -70,None); hills(330,base=-3); 
    for x,y,s in((-22,90,1.5),(15,60,1.1),(46,150,2.),(-52,170,2.),(6,140,1.6)): sailboat((x,y,-3.15),s,r.uniform(-.6,.6))
    return button() if btn else None
_C2={}
def _once(k,f):
    try:
        if k in _C2 and _C2[k].name: return _C2[k]
    except ReferenceError: pass
    _C2[k]=f(); return _C2[k]
def _mesh_of(o): m=o.data; bpy.data.objects.remove(o); return m
def _bal(): return _once('bal',lambda:_mesh_of(lathe_('bal',[(0,0),(.10,0),(.10,.05),(.055,.09),(.09,.26),(.05,.44),(.045,.58),(.09,.62),(.09,.66),(0,.66)],m_stone('stone'),14)))
def _urn(): return _once('urn',lambda:_mesh_of(lathe_('urn',[(0,0),(.16,0),(.16,.04),(.08,.09),(.19,.22),(.24,.36),(.26,.40),(.22,.40),(.20,.36),(0,.34)],m_stone('stone'),28)))
def _tulip(k):
    def f():
        c=(('#e0262b','#ff8a3a'),('#ffd23c','#ffb01e'),('#f3a2c0','#ffe3ec'))[k]; b=MB(); a=np.linspace(0,6.283,7)[:-1]; b.add(np.concatenate([np.c_[.007*np.cos(a),.007*np.sin(a),np.full(6,z)] for z in(0,.34)]),[[j,(j+1)%6,6+(j+1)%6,6+j] for j in range(6)],1)
        for i in range(2): V,F=leafblade(.30,.035,(1.35,.75),4,cup=.4); b.add(V@rz3(i*3.1+k).T,F,1)
        for i in range(6): V,F=leafblade(.125,.036,(.55+.25*(i%2),1.95),5,cup=.55); b.add(V@rz3(i/6*6.283).T*[1,1,1.15]+[0,0,.335],F,0)
        return b.mesh(f'tul{k}',[mat(f'tulm{k}',c[0],col2=c[1],nscale=11,rough=.4,coat=.1),leafmat('tleaf','#4c8a3f','#7cb35a',sc=8)])
    return _once(f'tul{k}',f)
def stand(loc,h=.95,turb=True,parent=None):
    """stone stand, cushion, empty turban"""
    e=empty('stand'); e.location=loc; e.parent=parent; st=m_stone('btnstone','#e8dcc4','#c4b392'); lathe_('sta',[(0,0),(.30,0),(.30,.06),(.22,.12),(.17,.25),(.16,h*.6),(.20,h-.14),(.31,h-.06),(.31,h),(0,h)],st,40,(0,0,0),e); c=cushion('cu1','#b3202a',.34,e); c.location=(0,0,h+.09); c.rotation_euler=(0,0,.4)
    if turb: t=turban_empty(); t.parent=e; t.location=(0,0,h+.17); t.rotation_euler=(.10,.06,-.3); e['t']=1
    return e
def turban_empty(col='#b3221f'):
    e=empty('tb'); w=cloth('turb_w',WHITE,'#e7e0d0',weave=.12); o=turban('tbw',w,c=(0,1.0,0),r=(1.40,1.0,1.46),n=14,amp=.20,seed=31); o.parent=e; q=blob('tbc',[(.02,1.35),(.5,1.28),(.74,1.0),(.80,.5),(.80,-.1)],cloth('capred','#b3221f'),(0,1.05,0)); q.parent=e; return e

def archwall(xc,W,zs,top,y,th,m,half,pt=.18,n=20):
    """wall bay centred xc, half-width `half`, with a pointed arch opening half-width W springing at zs"""
    V=[];a=np.linspace(0,math.pi,n+1); X=W*np.cos(a); Z_=zs+W*np.sin(a)*(1+pt*np.sin(a)**6); P=[(half,0),(W,0)]+list(zip(X,Z_))+[(-W,0),(-half,0)]; T=[(half,top),(half,top)]+[(half*np.cos(q) if 0<i<n else np.sign(np.cos(q))*half,top) for i,q in enumerate(a)]+[(-half,top),(-half,top)]; k=len(P); F=[]
    for s_ in(-1,1): V+=[(xc+p[0],y+s_*th/2,p[1]) for p in P]+[(xc+p[0],y+s_*th/2,p[1]) for p in T]
    for i in range(k-1):
        F+=[[i,i+k,i+1+k,i+1],[2*k+i,2*k+i+1,3*k+i+1,3*k+i]]; F.append([i,i+1,2*k+i+1,2*k+i])
    F.append([k,3*k,3*k+k-1,k+k-1]); return obj('aw',V,F,m,smooth=False)
def palace(y0=-13.5):
    """facade facing +y"""
    wl=haze(mat('pal','#efe2c6',col2='#dcc9a2',nscale=.8,rough=.9,detail=8),18,140,.5); dk=haze(mat('palin','#8a6a50',rough=1),18,140,.5); sh=haze(mat('palwin','#38495a',rough=.35),18,140,.4); wd=haze(m_wood('palwood','#8a5a34','#5c3a20',2),18,140,.4); rf=haze(mat('palroof','#a9553a',col2='#8a3f2a',nscale=5,rough=.85,bump=1,bscale=14),18,140,.5); ld=haze(mat('lead','#8794a0',col2='#6b7883',nscale=1.5,rough=.5,metal=.2),18,140,.5); ti=haze(iznik('iznikp',.55),18,140,.3); gd=mat('gold_s','#e6b84c',metal=1,rough=.25)
    B=2.7; N_=9
    for i in range(-(N_//2),N_//2+1):
        x=i*B; archwall(x,.98,2.05,4.0,y0,.45,wl,B/2); lathe_('pcol',[(0,0),(.26,0),(.26,.12),(.17,.2),(.155,1.8),(.24,1.98),(.27,2.08),(0,2.08)],m_stone('pcst','#e6dcc6','#cfc0a0'),20,(x+B/2,y0+.02,0))
        if i%2==0 or True: bx('pw',(x,y0-1.9,1.25),(1.1,.1,2.5) if i%2==0 else (1.0,.1,1.3),sh if i%2 else wd,.02)
        bx('uw',(x,y0+.24,5.15),(1.05,.06,1.45),sh,0); 
        for q in(-.55,.55): bx('uf',(x+q,y0+.27,5.15),(.09,.10,1.6),wd,.01); bx('ush',(x+q*1.52,y0+.30,5.15),(.52,.06,1.5),haze(mat('shut','#3f7a6a',rough=.6),18,140,.4),.01)
        for q in(4.40,5.92): bx('uf2',(x,y0+.27,q),(1.25,.12,.10),wd,.01)
        for q in(-.26,0,.26): bx('ul',(x+q,y0+.29,5.15),(.03,.04,1.45),wd,0)
        for q in(4.8,5.2,5.6): bx('ul2',(x,y0+.29,q),(1.05,.04,.03),wd,0)
    W=N_*B; bx('pback',(0,y0-2.0,2),(W,.12,4),ti,0); bx('pfl',(0,y0-1,.06),(W+1.2,3.4,.12),m_stone('stone'),.02); bx('pup',(0,y0-1.2,5.2),(W,2.8,2.4),wl,0); bx('pband',(0,y0+.26,4.12),(W,.10,.24),haze(iznik('iznikb',1.6),18,140,.3),0); bx('eave',(0,y0-1.0,6.48),(W+3.0,6.0,.16),wd,.03)
    for x in np.arange(-W/2-1,W/2+1.1,.62): bx('raf',(x,y0+1.05,6.36),(.10,1.7,.12),wd,0)
    b=MB(); a,c=W/2+1.7,3.2; b.add([(-a,y0-1-c,6.56),(a,y0-1-c,6.56),(a,y0-1+c,6.56),(-a,y0-1+c,6.56),(-a+3,y0-1,8.3),(a-3,y0-1,8.3)],[[0,1,5,4],[1,2,5],[2,3,4,5],[3,0,4]]); put(b.mesh('proof',[rf],False),(0,0,0))
    for x in(-7.2,7.6): lathe_('drum',[(1.7,6.5),(1.7,8.9),(1.85,8.95),(1.85,9.1)]+[(1.78*math.cos(q),9.1+1.45*math.sin(q)) for q in np.linspace(0,1.5,12)]+[(0,10.55)],ld,40,(x,y0-3.4,0)); lathe_('fin',[(0,10.5),(.05,10.5),(.04,10.8),(.13,10.95),(.04,11.1),(0,11.35)],gd,12,(x,y0-3.4,0))
    for x in(-3.2,-1.2,.8,2.8): lathe_('chim',[(.75,6.5),(.70,8.0),(.55,8.4),(.42,10.2),(.50,10.3),(.50,10.45),(.34,10.6),(.20,11.0),(0,11.3)],wl,20,(x,y0-4.6,0))
def pierflag(y,lines,w=2.9,h=.86,z0=2.72):
    e=empty('pf'); e.location=(0,y,0); wd=m_wood('postw','#7d5432','#553519'); g=mat('gold_s','#e6b84c',metal=1,rough=.25)
    for sg in(-1,1): lathe_('fp',[(0,0),(.07,0),(.055,3.9),(0,3.9)],wd,14,(sg*(w/2+.17),0,0),e); q=lathe_('fk',[(0,-.1),(.09,-.05),(.11,.03),(.07,.11),(0,.16)],g,24,(sg*(w/2+.17),0,3.98),e)
    lathe_('fr',[(0,-w/2-.17),(.028,-w/2-.17),(.028,w/2+.17),(0,w/2+.17)],wd,10,(0,0,z0+h+.06),e).rotation_euler=(0,math.pi/2,0)
    m=cloth('flagc','#c2262b','#a91c22',weave=.15); n,k=44,14; u,v=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,k)); V=np.stack([(u-.5)*w,.10*np.sin(u*9+v*2)*(1-v),z0+h*v-.05*np.sin(u*math.pi)*(1-v)],-1).reshape(-1,3); i,j=np.meshgrid(np.arange(n-1),np.arange(k-1)); Q=np.stack([j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i],-1).reshape(-1,4); o=meshuv('flag',V,Q,Q,np.stack([u,v],-1).reshape(-1,2),m); o.parent=e
    d=decal('flagt',textpng('flag_'+lines[0],lines,1200,int(1200*h/w),fg='#fff4d8',fnt='Anton',pad=.12),w,h,.7); bm_sub(d,14); d.parent=e; d.location=(0,-.012,0)
    for q in d.data.vertices: a=q.co.x/w+.5; b=q.co.z/h+.5; q.co.y=.10*math.sin(a*9+b*2)*(1-b); q.co.z=z0+h*b-.05*math.sin(a*math.pi)*(1-b)
    d.data.update(); s_=[(i-9)/9*w/2 for i in range(19)]
    for x in s_: q=lathe_('fr2',[(0,0),(.02,0),(.028,-.09),(0,-.09)],g,8,(x,0,z0-.02-.05*math.cos(x/w*math.pi)),e)
    return e

def palace_side(x=-23.,y=16.):
    """the same palace wing turned to face the path from the side"""
    a=set(bpy.data.objects); palace(0.); e=bpy.data.objects.new('wing',None); bpy.context.scene.collection.objects.link(e)
    for o in set(bpy.data.objects)-a-{e}:
        if o.parent is None: o.parent=e
    e.rotation_euler=(0,0,-math.pi/2); e.location=(x,y,0)
