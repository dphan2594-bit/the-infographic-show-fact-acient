from places import *
from places import _mesh_of
DUR=1315/24
def plaster(): return mat('plaster','#efe2c8',col2='#dfcda9',nscale=1.4,rough=.9,bump=.5,bscale=30,detail=8)
RZ=2.655
def gear(R,n,th,m,parent,ph=0):
    """gear in xz plane, axis along y"""
    P=[]
    for i in range(n):
        for a,r in((0,.0),(.18,.0),(.30,1.),(.62,1.),(.74,.0)): P.append((2*math.pi*(i+a)/n,R*(1-.085)+R*.17*r))
    k=len(P); V=[(r*math.cos(a),s_*th/2,r*math.sin(a)) for s_ in(-1,1) for a,r in P]; h=[(.70*R*math.cos(2*math.pi*i/k),s_*th/2,.70*R*math.sin(2*math.pi*i/k)) for s_ in(-1,1) for i in range(k)]; V+=h; F=[]
    for i in range(k): j=(i+1)%k; F+=[[i,j,k+j,k+i],[2*k+i,2*k+j,j,i],[k+i,k+j,3*k+j,3*k+i],[2*k+j,2*k+i,3*k+i,3*k+j]]
    e=empty('gear'); e.parent=parent; o=obj('g',V,F,m,e,smooth=False); 
    for i in range(5): a=2*math.pi*i/5; q=bx('sp',(.42*R*math.cos(a),0,.42*R*math.sin(a)),(.64*R,th*.7,R*.13),m,.004,e); q.rotation_euler=(0,-a,0)
    h=lathe_('hub',[(0,-th*.8),(R*.17,-th*.8),(R*.17,th*.8),(0,th*.8)],m,18,(0,0,0),e); h.rotation_euler=(math.pi/2,0,0); return e
def room(s,front=False,signs=False,boat=False,chair=False,roof=False,gears=False,spine=False):
    pl=plaster(); W=1.9; D=3.1; H_=2.6; T_=.18; wd=m_wood('dwood','#7a4a28','#4d2b14',3); tr=m_wood('trim','#9a6238','#6a3f20',3); st=m_stone('stone'); tz=iznik('izn',2.6); tzs=iznik('izns',2.6,'zy')
    fl=m_tiles('plz','#e2d6bd','#cbb996','#9a8968',.62); bx('quay',(0,-4.9,-.5),(40,17.0,1.0),fl,.02); bx('floor',(0,D/2,-.02),(2*W,D,.05),m_wood('floorw','#a9784a','#7c5230',2),.0); rug(.05,1.35,2.5,2.3)
    # back wall
    P=[(-W,-1.65,0,H_),(-.75,-.60,0,H_),(.60,.75,0,H_),(1.65,W,0,H_),(-1.65,-.75,2.0,H_),(.75,1.65,2.0,H_),(-.6,.6,0,1.0),(-.6,.6,2.05,H_)]
    for a,b,c,d in P: bx('bw',((a+b)/2,D+T_/2,(c+d)/2),(b-a,T_,d-c),pl,0)
    for a,b in((-W,-1.70),(-.70,.70),(1.70,W)): bx('dado',((a+b)/2,D-.012,.46),(b-a,.024,.92),tz,0); bx('dt',((a+b)/2,D-.02,.945),(b-a,.05,.05),tr,.008)
    for sg in(-1,1):
        bx('sw',(sg*(W+T_/2),D/2+.05,H_/2),(T_,D+.3,H_),pl,0); bx('sd',(sg*(W-.012),D/2,.46),(.024,D,.92),tzs,0); bx('st',(sg*(W-.02),D/2,.945),(.05,D,.05),tr,.008); bx('cor',(sg*(W-.05),D/2,2.5),(.10,D,.12),tr,.015)
        q=bx('sconce',(sg*(W-.09),1.1,1.75),(.10,.10,.16),mat('gold_s','#e6b84c',metal=1,rough=.25),.02)
    bx('corb',(0,D-.05,2.5),(2*W,.10,.12),tr,.015); bx('ceil',(0,D/2,H_+.027),(2*W+.36,D+.36,.055),tr,0)
    for y in np.arange(.25,D,.42): bx('beam',(0,y,H_-.05),(2*W,.10,.11),wd,.01)
    # window
    for x in(-.60,0,.60): bx('wf',(x,D+.06,1.525),(.055,.10,1.05),tr,.008)
    for z in(1.0,1.62,2.05): bx('wf',(0,D+.06,z),(1.27,.13,.055 if z>1.3 else .075),tr,.008)
    # door frames and leaves
    s.dl=[]
    for sg in(-1,1):
        for x in(.75,1.65): bx('df',(sg*x,D+.02,1.02),(.09,T_+.10,2.08),tr,.012)
        bx('df',(sg*1.2,D+.02,2.035),(1.03,T_+.13,.11),tr,.012); bx('thr',(sg*1.2,D+.08,.012),(.90,.3,.03),st,.006)
        h=empty('hinge'); h.location=(sg*1.60,D+.10,.02); 
        for i in range(4): bx('dl',(-sg*(.10+.20*i+.005),0,.985),(.195,.045,1.94),wd,.008,h)
        for z in(.45,1.5): bx('ds',(-sg*.40,-.03,z),(.76,.02,.07),mat('iron','#3c3a3a',rough=.45,metal=.9),.004,h)
        k=lathe_('knob',[(0,-.02),(.03,-.015),(.035,.01),(0,.03)],mat('gold_s','#e6b84c',metal=1,rough=.25),14,(-sg*.72,-.05,.98),h); k.rotation_euler=(math.pi/2,0,0); s.dl.append((h,sg))
    s.doorL=lambda u: setattr(s.dl[0][0],'rotation_euler',(0,0,math.radians(108*u))); s.doorR=lambda u: setattr(s.dl[1][0],'rotation_euler',(0,0,-math.radians(108*u)))
    # bench + ledger stool
    bx('bench',(-.33,2.72,.425),(.80,.66,.05),tr,.012); 
    for x in(-.68,.02): bx('bl',(x,2.44,.2),(.06,.06,.4),tr,.008); bx('bl',(x,2.98,.2),(.06,.06,.4),tr,.008)
    bx('ba',(-.33,2.44,.33),(.74,.04,.10),tr,.008); c=cushion('bcu','#1f5c86',.33,None,False); c.scale=(1.12,.92,.42); c.location=(-.35,2.70,.46)
    ledger(.62,2.50)
    # outside
    sea(-.95,3.6,None); hills(330); 
    for x,y,q in((-14,70,1.),(9,44,.8),(-3.2,52,.9),(30,120,1.7),(-46,150,1.8)): sailboat((x,y,-.9),q,x*.3)
    # shed behind the right door, dark
    dk=mat('shed','#3a2a22',rough=1.); bx('sh1',(.52,4.4,1.2),(.08,2.2,2.6),dk,0); bx('sh2',(1.98,4.4,1.2),(.08,2.2,2.6),dk,0); bx('sh3',(1.25,5.5,1.2),(1.5,.08,2.6),dk,0); bx('sh4',(1.25,4.4,2.5),(1.6,2.3,.08),dk,0); bx('sh5',(1.25,4.4,-.03),(1.5,2.3,.06),dk,0)
    # pier behind the left door
    pw=m_wood('pierw','#b08a5e','#7d5c3a',3)
    for y in np.arange(3.30,6.9,.24): bx('pl',(-1.25,y,-.04),(1.75,.225,.07),pw,.008)
    for y in(4.2,6.75):
        for sg in(-1,1): lathe_('post',[(0,-1.4),(.085,-1.4),(.085,.50),(.065,.56),(0,.56)],m_wood('postw','#7d5432','#553519'),14,(-1.25+sg*.92,y,0))
    s.boat=None
    if boat:
        b=rowboat(L=5.0,W=1.7); b.rotation_euler=(0,0,-math.pi/2); b.location=(-1.0,7.95,-.62); s.boat=b; q=cushion('bc2','#b3202a',.28,b); q.location=(0,0,.24)
    s.bt=lambda t: s.boat and setattr(s.boat,'location',(-1.0,7.95,-.60+.03*math.sin(t*2.4))) or setattr(s.boat,'rotation_euler',(.03*math.sin(t*1.9),.02*math.sin(t*1.5),-math.pi/2))
    if chair:
        for x in(-.24,.24):
            for y in(-.22,.22): bx('cl',(1.2+x,2.33+y,.235),(.05,.05,.47),tr,.008)
        bx('cs',(1.2,2.33,.475),(.56,.52,.05),tr,.012)
        for x in(-.24,.24): bx('cb',(1.2+x,2.57,.80),(.05,.05,.62),tr,.008)
        for z in(.72,.90,1.07): bx('cbs',(1.2,2.57,z),(.48,.03,.09),tr,.008)
    # the roof IS the button
    b_,cap=button('btn'); b_.location=(0,1.5,RZ); s.cap=cap; bx('corn',(0,D/2,H_+.0),(2*W+.62,D+.62,.09),st,.03)
    # front wall, hinged at the ground
    s.fw=None
    if front:
        f=empty('front'); s.fw=f; f.location=(0,-.09,0)
        for a,b,c,d in((-W-.18,-.55,0,H_),(.55,W+.18,0,H_),(-.55,.55,2.0,H_)): bx('fw',((a+b)/2,0,(c+d)/2),(b-a,.16,d-c),pl,.0,f)
        for sg in(-1,1): bx('fd',(sg*(W+.18+.55)/2,-.085,.46),((W+.18-.55),.02,.92),tz,0,f); bx('ft',(sg*(W+.18+.55)/2,-.09,.945),((W+.18-.55),.05,.05),tr,.008,f); bx('ff',(sg*.58,-.02,1.0),(.10,.24,2.06),tr,.012,f)
        bx('ff',(0,-.02,2.05),(1.30,.27,.11),tr,.012,f)
        for i in range(5): bx('fdl',(-.40+.20*i,-.02,.99),(.195,.05,1.96),wd,.008,f)
        for sg in(-1,1):
            bx('wn',(sg*1.24,-.07,1.52),(.62,.05,.74),mat('winin','#26323c',rough=.2),.0,f)
            for q in(-.31,-.1,.1,.31): bx('wb',(sg*1.24+q,-.09,1.52),(.03,.04,.76),tr,.004,f)
            for q in(1.15,1.52,1.89): bx('wb',(sg*1.24,-.09,q),(.68,.04,.04),tr,.004,f)
    s.sgn=None
    if signs:
        e=empty('flip'); e.location=(0,-.24,2.36); e.parent=s.fw; s.sgn=e; bx('fb',(0,0,0),(2.05,.05,.52),m_wood('signw','#e6cfa0','#c9a870',4),.015,e)
        d=decal('fl1',textpng('dich2',['ĐÍCH'],1000,250,fg='#8d1c17',fnt='Anton'),1.95,.49); d.parent=e; d.location=(0,-.031,0); d=decal('fl2',textpng('phongcho',['PHÒNG CHỜ'],1000,250,fg='#24160d',fnt='Anton'),1.95,.49); d.parent=e; d.location=(0,.031,0); d.rotation_euler=(math.pi,0,0)
        for sg in(-1,1): q=bx('sr',(sg*.8,0,.32),(.02,.02,.2),mat('iron','#3c3a3a',rough=.45,metal=.9),0,e)
    def flip(t): u=ease(t,.12,.46); s.sgn.rotation_euler=(math.pi*u,0,0); suncol(1-ease(t,0,.45))
    def wall(t,a,b): u=ein(t,a,b); s.fw.rotation_euler=(math.radians(90*u+3*math.sin(max(0,t-b)*22)*math.exp(-max(0,t-b)*9)*(t>b)*0),0,0)
    s.flip=flip; s.wall=wall
    s.machine=lambda k:None
    if gears:
        br=mat('brass','#d9a441',col2='#b57f28',nscale=8,rough=.28,metal=1); ir=mat('iron','#3c3a3a',rough=.45,metal=.9); y=D-.12; bx('gp',(-1.05,D-.01,2.28),(1.35,.02,.46),mat('gback','#23435c',rough=.6),.0)
        rack=empty('rack'); bx('rk',(-.52,y,2.44),(.07,.05,.62),br,.004,rack); 
        for i in range(9): bx('rt',(-.575,y,2.18+.062*i),(.05,.05,.030),br,.003,rack)
        G1=gear(.165,14,.05,br,None); G1.location=(-.785,y,2.32); G2=gear(.115,10,.05,mat('steel2','#aab2b8',metal=1,rough=.3),None); G2.location=(-1.08,y,2.32); G3=gear(.165,14,.05,br,None); G3.location=(-1.375,y,2.32)
        arm=empty('arm'); arm.location=(-1.375,y-.05,2.32); bx('ar',(0,0,-.17),(.05,.03,.36),ir,.006,arm)
        def machine(k):
            s.cap.location=(0,0,-.10*k); rack.location=(0,0,-.10*k); a=k*1.0; G1.rotation_euler=(0,-a*2.2,0); G2.rotation_euler=(0,a*2.2*.165/.115+.3,0); G3.rotation_euler=(0,-a*2.2,0); arm.rotation_euler=(0,.9-a*1.3,0)
        s.machine=machine
    def sick(w,v): s.A[w].m.node_tree.nodes['sick'].inputs[0].default_value=v
    s.sick=sick; s.doorL(0); s.doorR(0)
    s.fill=area((.2,-2.2,2.3),(-.1,2.4,1.15),125,2.4,'#fff4e4'); area((-.2,1.2,2.45),(-.1,2.5,1.0),14,1.2,'#ffe9cc'); return s
def suncol(g):
    a=srgb(LOOKS['gold']['sun']); b=srgb(LOOKS['room']['sun']); E_.sun.data.color=[p*g+q*(1-g) for p,q in zip(a,b)]; bg=lib.S.world.node_tree.nodes['Background']; a=srgb('#e8b47c'); b=srgb(LOOKS['room']['amb']); bg.inputs[0].default_value=(*[p*g+q*(1-g) for p,q in zip(a,b)],1)
def ledger(x,y,w=.66,d=.50,h=.42,rz=0):
    """giant vegetable ledger used as a stool. spine toward -y"""
    e=empty('ledger'); e.location=(x,y,0); e.rotation_euler=(0,0,rz); lt=mat('ledl','#2f6b3f',col2='#235232',nscale=10,rough=.45,bump=.4,bscale=130,coat=.15); g=mat('gold_s','#e6b84c',metal=1,rough=.25); pg=mat('pagee','#efe2bf',col2='#d8c698',nscale=60,rough=.9)
    bx('l1',(0,0,.016),(w,d,.032),lt,.008,e); bx('l2',(0,0,h-.016),(w,d,.032),lt,.008,e); bx('pg',(0,.02,h/2),(w-.05,d-.06,h-.06),pg,.004,e)
    for i in range(9): bx('pl',(0,.022,.06+i*(h-.12)/8),(w-.045,d-.058,.004),mat('pagee2','#cdb98a',rough=.9),0,e)
    n=12; V=[];F=[]
    for i in range(n+1): a=math.pi*i/n; 
    for i in range(n+1): z=h*i/n; q=-.035*math.sin(math.pi*i/n); V+=[(-w/2,-d/2+q,z),(w/2,-d/2+q,z)]
    F=[[2*i,2*i+1,2*i+3,2*i+2] for i in range(n)]; obj('spn',V,F,lt,e)
    for z in(.045,h-.045): bx('gb',(0,-d/2-.012,z),(w+.004,.03,.014),g,.003,e)
    dd=decal('sorau',textpng('sorau',['SỔ BÁN RAU','HẠN NỘP: THÁNG 11'],1200,int(1200*.30/.60),fg='#f6dc94',fnt='BeVietnamPro',pad=.03),.62,.31,.5); dd.parent=e; dd.location=(0,-d/2-.039,h/2); return e
# ---------------- the pardon with legs
class scroll:
    def __init__(s,wh='ke#legs',W=1.02,H_=1.62):
        s.w=wh; s.W=W; s.H=H_; e=empty('scroll'); s.e=e; n,k=20,40; s.n=n; s.k=k; u,v=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,k)); s.u=u; s.v=v; i,j=np.meshgrid(np.arange(n-1),np.arange(k-1)); Q=np.stack([j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i],-1).reshape(-1,4)
        p=DP+'data/tx_scroll.png'; im=Image.new('RGB',(1020,1620),'#f3e4bd'); d=ImageDraw.Draw(im); r=RNG(7)
        a=np.array(im).astype(float); nz=np.array(Image.fromarray((r.random((27,17))*255).astype('u1')).resize((1020,1620),Image.BICUBIC)).astype(float)/255; a*=(.90+.14*nz)[...,None]; im=Image.fromarray(np.clip(a,0,255).astype('u1')); d=ImageDraw.Draw(im)
        for q,c,w in((34,'#b98a2e',9),(56,'#8f1d22',4)): d.rectangle([q,q,1020-q,1620-q],outline=c,width=w)
        f=font('Anton',330); 
        for t,y in(('LỆNH',190),('THA',610)): b=d.textbbox((0,0),t,font=f); d.text(((1020-b[2]+b[0])/2-b[0],y-40),t,font=f,fill='#8d1c17')
        for y in(1150,1210,1270): P=[(150+x*6,y+9*math.sin(x*.55+y)+5*math.sin(x*1.7)) for x in range(int(118-(y-1150)*.2))]; d.line(P,fill='#3a2415',width=8)
        im.save(p); m=mat('scrollm','#f3e4bd',rough=.85,spec=.2); nt=m.node_tree; b=nt.nodes['Principled BSDF']; ig=imgnode(nt,p); nt.links.new(ig.outputs[0],b.inputs['Base Color'])
        s.o=meshuv('sheet',s.shape(0),Q,Q,np.stack([u,v],-1).reshape(-1,2),m); s.o.parent=e; q=s.o.modifiers.new('t','SOLIDIFY'); q.thickness=.008; wd=m_wood('scw','#7a4526','#4d2813',6); g=mat('gold_s','#e6b84c',metal=1,rough=.25); s.r=[]
        for z in(0,1):
            q=empty('roll'); q.parent=e; a=lathe_('ro',[(0,-W/2),(.062,-W/2),(.062,W/2),(0,W/2)],m_plain('#e9d8ac'),24,(0,0,0),q); a.rotation_euler=(0,math.pi/2,0); a=lathe_('rw',[(0,-W/2-.10),(.026,-W/2-.10),(.026,W/2+.10),(0,W/2+.10)],wd,14,(0,0,0),q); a.rotation_euler=(0,math.pi/2,0)
            for sg in(-1,1): a=lathe_('rk',[(0,-.05),(.045,-.03),(.052,.01),(.03,.05),(0,.065)],g,16,(sg*(W/2+.12),0,0),q); a.rotation_euler=(0,sg*math.pi/2,0)
            s.r.append(q)
        s.seal=empty('seal'); s.seal.parent=e; wx=mat('wax','#a3161c',rough=.25,coat=.5); a=lathe_('sl',[(0,-.02),(.105,-.02),(.12,0),(.10,.018),(.075,.012),(0,.014)],wx,28,(0,0,0),s.seal); a.rotation_euler=(math.pi/2,0,0)
        for sg in(-1,1): a=bx('rb',(sg*.045,.004,-.17),(.065,.006,.30),cloth('ribb','#c2262b','#a91c22',weave=.1),0,s.seal); a.rotation_euler=(0,sg*.18,0)
    def shape(s,t):
        z=s.H*s.v; x=(s.u-.5)*s.W; y=.05*np.sin(s.v*5.5-t*15)*np.sin(s.v*np.pi)+.03*np.sin(s.u*6+t*11+s.v*3)*np.sin(s.v*np.pi)+.16*(s.v-.0)**2; return np.stack([x,y,z],-1).reshape(-1,3)
    def update(s,sh,t):
        r=sh.R[s.w]; P,T=sh.act(s.w,t)[:2]; M=fk(r.sk,P,T); a=m2w(pt(M,'upperleg01.L',r.h['upperleg01.L'])); b=m2w(pt(M,'upperleg01.R',r.h['upperleg01.R'])); c=(a+b)/2; f=wd(T,(0,-1,0)); rz=math.atan2(f[0],-f[1]); s.e.location=(c[0]+f[0]*.10,c[1]+f[1]*.10,c[2]-.22); s.e.rotation_euler=(math.radians(9+3*math.sin(t*17)),math.radians(4*math.sin(t*8.5)),rz+.10*math.sin(t*8.5))
        X=s.shape(t); s.o.data.vertices.foreach_set('co',X.astype('f4').ravel()); s.o.data.update(); X=X.reshape(s.k,s.n,3); s.r[0].location=(0,X[0,:,1].mean()+.03,-.01); s.r[1].location=(0,X[-1,:,1].mean()+.03,s.H+.02); s.seal.location=(.30,X[8,14,1]-.03,.33); s.seal.rotation_euler=(.15*math.sin(t*15),0,0)
from acting import fk,pt,m2w,w2d,Zm
def wd(T,d): return Zm@(T[:3,:3]@w2d(d))
def m_plain(c): return mat('pl_'+c,c,rough=.85)
# ---------------- history book + snail
def snail(sc=1.):
    e=empty('snail'); bd=mat('snb','#c9a877',col2='#a98254',nscale=30,rough=.25,coat=.6,bump=.4,bscale=90); sh=mat('snsh','#8a4b22',col2='#c98a45',nscale=9,rough=.22,coat=.7); n=26;V=[];F=[]
    for i in range(n):
        u=i/(n-1); x=-.16+.34*u; w=.040*math.sin(math.pi*min(1,.05+.95*u**.55))**.6; z0=.0+.055*ease(u,.72,1.); h=.030+.030*ease(u,.6,.95); 
        for j in range(14): a=2*math.pi*j/14; V.append((x,w*math.cos(a),z0*1.0+max(-.0,h*.5+h*.5*math.sin(a))))
    F=[[i*14+j,i*14+(j+1)%14,(i+1)*14+(j+1)%14,(i+1)*14+j] for i in range(n-1) for j in range(14)]+[list(range(14))[::-1],[(n-1)*14+j for j in range(14)]]; o=obj('sb',V,F,bd,e); q=o.modifiers.new('s','SUBSURF'); q.render_levels=q.levels=1
    for y,L in((.022,.085),(-.022,.085)):
        c=lathe_('tn',[(0,0),(.008,0),(.005,L),(.0085,L+.008),(0,L+.017)],bd,10,(.165,y,.07),e); c.rotation_euler=(y*6,.55,0); k=put(_eye(),(.165+math.sin(.55)*(L+.01),y*1.35,.07+math.cos(.55)*(L+.012)),0,1,parent=e)
    V=[];F=[]; m_,k=120,16; T=3.1*2*math.pi
    for i in range(m_):
        u=i/(m_-1); a=u*T; r=.012+.088*u**1.35; tr=.006+.047*u**1.25; cx,cz=r*math.cos(a),r*math.sin(a)
        for j in range(k): b=2*math.pi*j/k; V.append(((r+tr*math.cos(b))*math.cos(a),tr*1.05*math.sin(b)*(1)+0,(r+tr*math.cos(b))*math.sin(a)))
    F=[[i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k] for i in range(m_-1) for j in range(k)]; V+=[tuple(np.mean(V[-k:],0))]; F+=[[(m_-1)*k+j,(m_-1)*k+(j+1)%k,m_*k] for j in range(k)]; o=obj('sh',V,F,sh,e); o.location=(-.015,0,.145); o.rotation_euler=(0,.6,0); e.scale=(sc,)*3; return e
def _eye(): b=MB(); b.add(*uvs(.0095,.0095,.0095,n=12,m=8)); return b.mesh('sne',[mat('sneye','#17110d',rough=.08,coat=1)])
def booktable():
    tb=m_wood('tablew','#8a5631','#57321a',1.4); bx('tab',(0,-.12,.84),(2.6,1.34,.08),tb,.02); [bx('leg',(sx*1.15,-.12+sy*.55,.4),(.12,.12,.8),tb,.01) for sx in(-1,1) for sy in(-1,1)]
    bx('flr',(0,1.,-.05),(12,12,.1),m_tiles('plz','#e2d6bd','#cbb996','#9a8968',.62),0); rug(0,.6,3.4,3.6); bx('bwl',(0,3.6,1.3),(9,.1,2.8),iznik('izn',1.6),0)
    lt=mat('histl','#7a2620',col2='#5b1914',nscale=9,rough=.5,bump=.5,bscale=120); g=mat('gold_s','#e6b84c',metal=1,rough=.25); W,H_=.56,.76; bx('cov',(0,.05,.888),(2*W+.06,H_+.06,.016),lt,.006)
    for sx in(-1,1):
        for sy in(-1,1): bx('cn',(sx*(W+.005),.05+sy*(H_/2+.005),.890),(.09,.09,.020),g,.006)
    n,k=40,14; u,v=np.meshgrid(np.linspace(-1,1,2*n+1),np.linspace(-1,1,k)); hz=lambda x:.075*(np.clip(1-np.abs(x)**6,0,1))**.5*(.55+.45*np.exp(-((np.abs(x)-.22)/.33)**2))*np.clip(np.abs(x)/.10,0,1)**.45
    pg=mat('page','#f2e7c9',col2='#e6d5aa',nscale=3,rough=.9,detail=8); Z_=.898+hz(u); V=np.stack([u*W,.05+v*H_/2,Z_],-1).reshape(-1,3); nn=2*n+1; i,j=np.meshgrid(np.arange(nn-1),np.arange(k-1)); Q=np.stack([j*nn+i,j*nn+i+1,(j+1)*nn+i+1,(j+1)*nn+i],-1).reshape(-1,4); o=meshuv('pages',V,Q,np.zeros_like(Q),np.zeros((1,2)),pg)
    for sy in(-1,1):
        x=np.linspace(-1,1,81); zt=.898+hz(x); y=.05+sy*H_/2; V=[(a*W,y,.895) for a in x]+[(a*W,y,b+.0005) for a,b in zip(x,zt)]; obj('pe',V,[[a,a+1,82+a,81+a] if sy<0 else [a,81+a,82+a,a+1] for a in range(80)],mat('pagee','#efe2bf',col2='#d8c698',nscale=60,rough=.9),smooth=False)
        for q in range(1,6): V=[(a*W,y+sy*.0008,.896+(b-.898)*q/6) for a,b in zip(x,zt)]+[(a*W,y+sy*.0008,.896+(b-.898)*q/6+.0022) for a,b in zip(x,zt)]; obj('pe2',V,[[a,a+1,82+a,81+a] for a in range(80)],mat('pagee2','#cdb98a',rough=.9),smooth=False)
    # heading + empty lines, quill, inkpot, candle
    for r_ in range(9):
        for sx in(-1,1):
            x=np.linspace(.16,.86,20)*sx; y=.05+H_/2-.12-r_*.062-.03; V=[(a*W,y,.900+float(hz(np.array(a)))+.0012) for a in x]+[(a*W,y-.004,.900+float(hz(np.array(a)))+.0012) for a in x]; obj('ln',V,[[a,a+1,21+a,20+a] for a in range(19)],mat('rule','#c9b283',rough=1),smooth=False)
    ink=lathe_('ink',[(0,0),(.07,0),(.075,.02),(.07,.08),(.035,.10),(.035,.125),(.045,.13),(.028,.13),(.028,.10),(0,.10)],mat('inkp','#234f8a',rough=.12,coat=.8),32,(.78,.36,.88)); V,F=leafblade(.55,.045,(1.25,.95),12,cup=.25); b=MB(); b.add(V,F); put(b.mesh('quill',[mat('quillm','#f6f2e8',rough=.7)]),(.78,.36,.96),2.6)
    lathe_('cnd',[(0,0),(.11,0),(.12,.02),(.04,.03),(.03,.06),(.045,.07),(.045,.075),(.036,.075),(.036,.24),(.03,.25),(0,.245)],g,28,(-.80,.36,.88)); lathe_('cw',[(0,0),(.034,0),(.034,.17),(0,.165)],mat('waxw','#f5ecd2',rough=.4),20,(-.80,.36,.955))
    for i,(c,w) in enumerate((('#2f5f7a',.5),('#8a6a2c',.44),('#5a2f55',.40))): q=bx('bk',(-.92,-.18+.01*i,.905+.06*i),(w,.34,.055),mat('bkc'+c,c,rough=.5),.008); q.rotation_euler=(0,0,.2-.15*i)
    sn=snail(.82); tx=[]
    tm=mat('trail','#efe6d0',rough=.05,coat=1); nT=60; tr=obj('trail',np.zeros((2*nT,3)),[[2*i,2*i+2,2*i+3,2*i+1] for i in range(nT-1)],tm); s_f=area((-1.6,-1.8,2.6),(0,.1,.9),60,1.0,'#fff1da')
    def upd(t):
        X=lambda q:-.42+.20*q+.012*math.sin(q*9); Y=lambda q:.02+.03*math.sin(q*2.2); h=lambda x:.898+float(hz(np.array(x/W))); x=X(t); a=(h(x+.05)-h(x-.05))/.1; sn.location=(x,Y(t),h(x)+.004); sn.rotation_euler=(0,-math.atan(a),.12*math.cos(t*2.2)); sq=1+.05*math.sin(t*9); sn.scale=(.82*sq,.82,.82/sq**.5)
        V=[]; 
        for i in range(nT): p=-.60+(x-.10+.60)*i/(nT-1); p=max(-.545,p); y=Y((p+.42)/.20); V+=[(p,y-.018,h(p)+.0015),(p,y+.018,h(p)+.0015)]
        tr.data.vertices.foreach_set('co',np.array(V,'f4').ravel()); tr.data.update()
    return upd
# ---------------- cut-away below the 1755 button
def osmanset(s):
    s.st=stand((1.55,2.75,0),h=1.25); s.st.scale=(1.35,)*3; s.sg=sign('s1',['VUA OSMAN THỨ BA','NĂM 1755','THEO LỜI KỂ'],(-1.33,2.75,0),.06,1.72,.96,1.34)
def underground(s):
    CUT=-2.15; s.btn,s.cap=plaza(cut=CUT); osmanset(s)
    m=mat('earth','#7c5231',rough=1.,bump=1.,bscale=26); nt=m.node_tree; b=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new; g=N('ShaderNodeNewGeometry'); sx=N('ShaderNodeSeparateXYZ'); L(g.outputs['Position'],sx.inputs[0]); nz=N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=1.4; nz.inputs['Detail'].default_value=9; L(g.outputs['Position'],nz.inputs['Vector']); q=N('ShaderNodeMath'); q.operation='MULTIPLY_ADD'; L(nz.outputs['Fac'],q.inputs[0]); q.inputs[1].default_value=.55; L(sx.outputs[2],q.inputs[2]); mr=N('ShaderNodeMapRange'); L(q.outputs[0],mr.inputs[0]); mr.inputs[1].default_value=-4.2; mr.inputs[2].default_value=.1; r=N('ShaderNodeValToRGB'); L(mr.outputs[0],r.inputs[0]); e=r.color_ramp.elements; e[0].color=(*srgb('#3f2a1c'),1); e[1].color=(*srgb('#4c3320'),1); e[1].position=.97
    for p_,c in((.30,'#5e3d26'),(.42,'#8a5a34'),(.50,'#b07a48'),(.56,'#8f5c36'),(.74,'#a06a3e'),(.86,'#6d4529')): e.new(p_).color=(*srgb(c),1)
    L(r.outputs[0],b.inputs['Base Color'])
    from mathutils import noise as nn
    def yf(X,Z_):
        d=np.sqrt((X/1.28)**2+((Z_+1.52)/1.10)**2); a=np.arctan2(Z_+1.52,X); d=d*(1+.05*np.sin(a*5+1)+.035*np.sin(a*11)); k=np.clip((1.06-d)/.16,0,1); k=k*k*(3-2*k); return CUT+.02*np.sin(X*7+Z_*5)*np.sin(Z_*9)+k*(2.75-.5*d)
    nx,nz_=360,220; X,Z_=np.meshgrid(np.linspace(-5,5,nx),np.linspace(-5.2,-.33,nz_)); V=np.stack([X,yf(X,Z_),Z_],-1).reshape(-1,3); i,j=np.meshgrid(np.arange(nx-1),np.arange(nz_-1)); Q=np.stack([j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i],-1).reshape(-1,4); meshuv('earth',V,Q,np.zeros_like(Q),np.zeros((1,2)),m)
    rs=RNG(8); sm=m_stone('rock','#b9ab95','#8f8270',6); 
    for _ in range(70):
        x,z=rs.uniform(-3,3),rs.uniform(-4.2,-.55)
        if (x/1.28)**2+((z+1.52)/1.10)**2<1.5: continue
        a=rs.uniform(.04,.13); B=MB(); B.add(*uvs(a*1.4,a,a*.9,n=12,m=8)); put(B.mesh('rk',[sm]),(x,CUT+.01,z),rs.random()*6,1,rot=(rs.random(),rs.random(),rs.random()))
    lathe_('col',[(.13,-.36),(.24,-.36),(.24,-.44),(.13,-.44)],mat('brass','#d9a441',col2='#b57f28',nscale=8,rough=.28,metal=1),32,(0,0,0))
    sh=empty('shaft'); st=mat('steel2','#aab2b8',metal=1,rough=.3); lathe_('sf',[(0,.0),(.105,.0),(.105,-1.05),(.15,-1.06),(.15,-1.16),(.105,-1.17),(.095,-1.22),(0,-1.22)],st,32,(0,0,0),sh)
    for i in range(6): a=i/6*6.283; lathe_('nut',[(0,-1.19),(.017,-1.19),(.017,-1.03),(0,-1.03)],mat('brass','#d9a441',col2='#b57f28',nscale=8,rough=.28,metal=1),8,(.128*math.cos(a),.128*math.sin(a),0),sh)
    gridmesh('mnd',-1.5,1.5,-2.0,.9,60,60,lambda X,Y:-2.40-.9*np.clip((-1.25-Y)/.7,0,1)**1.6+.25*np.clip(np.abs(X)/1.2,0,1)**3+.34*np.exp(-((X/.42)**2+((Y+.1)/.42)**2))+.03*np.sin(X*17)*np.sin(Y*15)+.02*np.sin(X*31+Y*23),m)
    rd=put(radish(True,5),(0,-.12,-1.94),.4,2.5); area((-1.3,-4.6,-.2),(0,-.2,-1.6),95,.8,'#ffe2b8'); point((.75,-.7,-.75),9,.12,'#ffb870'); area((.0,-2.9,-1.0),(0,0,-1.6),20,.6)
    def under(t,c): sh.location=(0,0,-c*1.6); k=c/.12; rd.rotation_euler=(.10*math.sin(t*9),.12*math.sin(t*7)+.05*k,.4); rd.scale=(2.5*(1+.05*k),2.5*(1+.05*k),2.5*(1-.08*k))
    s.under=under; return s.btn,s.cap
