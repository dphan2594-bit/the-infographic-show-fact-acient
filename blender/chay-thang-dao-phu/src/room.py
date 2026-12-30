from places import *
from places import _mesh_of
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
def room(s,front=False,signs=False,boat=False,out=False,tbl=True,fill=1.):
    from props import tiledroof,boardsign,candle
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
    # long bench for two, small table with a candle
    bx('bench',(.08,2.72,.425),(1.62,.66,.05),tr,.012)
    for x in(-.66,.82): bx('bl',(x,2.44,.2),(.06,.06,.4),tr,.008); bx('bl',(x,2.98,.2),(.06,.06,.4),tr,.008)
    bx('ba',(.08,2.44,.33),(1.52,.04,.10),tr,.008)
    for q,(x,c) in enumerate(((-.35,'#1f5c86'),(.52,'#b3202a'))): c=cushion('bcu%d'%q,c,.33,None,False); c.scale=(1.12,.92,.42); c.location=(x,2.70,.46)
    s.cand=None
    if tbl:
        bx('tt',(-.93,1.62,.62),(.36,.36,.035),tr,.008); [bx('tl',(-.93+a*.14,1.62+b*.14,.30),(.035,.035,.60),tr,.005) for a in(-1,1) for b in(-1,1)]; s.cand=candle(-.93,1.62,.64)
    # outside
    sea(-.95,3.6,None); hills(330); 
    for x,y,q in((-14,70,1.),(9,44,.8),(-3.2,52,.9),(30,120,1.7),(-46,150,1.8)): sailboat((x,y,-.9),q,x*.3)
    # sunny yard behind the right door
    bx('yard',(2.6,5.3,-.05),(5.0,4.2,.08),fl,0); 
    if out:
        for x,y,q in((2.7,7.0,1.),(.62,7.3,.8)): put(cypress(1,6.8),(x,y,0),q,.45)
        for x in(.9,1.5,2.1): put(bush(3,.42,34,.05,('#3f8a35','#7dbb4f'),'yb'),(x,7.1,0),x,1.5)
    # pier behind the left door
    pw=m_wood('pierw','#b08a5e','#7d5c3a',3)
    for y in np.arange(3.30,6.9,.24): bx('pl',(-1.25,y,-.04),(1.75,.225,.07),pw,.008)
    for y in(4.2,6.75):
        for sg in(-1,1): lathe_('post',[(0,-1.4),(.085,-1.4),(.085,.50),(.065,.56),(0,.56)],m_wood('postw','#7d5432','#553519'),14,(-1.25+sg*.92,y,0))
    s.boat=None
    if boat:
        b=rowboat(L=5.0,W=1.7); b.rotation_euler=(0,0,-math.pi/2); b.location=(-1.0,7.95,-.62); s.boat=b; q=cushion('bc2','#b3202a',.28,b); q.location=(0,0,.24)
    s.bt=lambda t: s.boat and setattr(s.boat,'location',(-1.0,7.95,-.60+.03*math.sin(t*2.4))) or setattr(s.boat,'rotation_euler',(.03*math.sin(t*1.9),.02*math.sin(t*1.5),-math.pi/2))
    tiledroof(2*W+.36,-.09,D+.18,H_+.09); bx('corn',(0,D/2,H_+.02),(2*W+.50,D+.50,.09),st,.02)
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
    if signs: s.sgn=boardsign(0,-.62,H_-.13,['PHÒNG CHỜ'],1.95,.46,'phongcho')
    def wall(t,a,b): u=ein(t,a,b); s.fw.rotation_euler=(math.radians(90*u+3*math.sin(max(0,t-b)*22)*math.exp(-max(0,t-b)*9)*(t>b)*0),0,0)
    s.wall=wall
    def sick(w,v): s.A[w].m.node_tree.nodes['sick'].inputs[0].default_value=v
    s.sick=sick; s.doorL(0); s.doorR(0)
    s.fill=area((.2,-2.2,2.3),(-.1,2.4,1.15),190*fill,2.4,'#fff4e4'); area((-.2,1.3,2.45),(-.1,2.5,1.0),34*fill,1.5,'#ffefd8'); return s
def suncol(g):
    a=srgb(LOOKS['gold']['sun']); b=srgb(LOOKS['room']['sun']); E_.sun.data.color=[p*g+q*(1-g) for p,q in zip(a,b)]; bg=lib.S.world.node_tree.nodes['Background']; a=srgb('#e8b47c'); b=srgb(LOOKS['room']['amb']); bg.inputs[0].default_value=(*[p*g+q*(1-g) for p,q in zip(a,b)],1)
