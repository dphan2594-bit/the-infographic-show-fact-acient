# new things for the second version: garden wall, sword, divan, library + big book, order paper, plain roof
from places import *
from places import _mesh_of
import math
def matrix(G,d,f=(0,1,0)):
    from mathutils import Matrix
    d=np.asarray(d,float); d=d/np.linalg.norm(d); f=np.asarray(f,float); f=f-(f@d)*d; f/=np.linalg.norm(f); x=np.cross(-f,d); return Matrix(((x[0],-f[0],d[0],G[0]),(x[1],-f[1],d[1],G[1]),(x[2],-f[2],d[2],G[2]),(0,0,0,1)))
def hide_from_camera(objs):
    for o in objs: o.visible_camera=False
def kids(o): 
    r=[o]
    for c in o.children: r+=kids(c)
    return r
def gwall(y,x0,x1,h=3.0,vine=True):
    """plain warm plaster wall facing -y"""
    m=mat('gwall','#f0dcb4',col2='#e2c895',nscale=1.1,rough=.95,bump=.6,bscale=24,detail=8); bx('gw',((x0+x1)/2,y+.15,h/2),(x1-x0,.30,h),m,0); st=m_stone('stone'); bx('gwc',((x0+x1)/2,y+.15,h+.06),(x1-x0+.1,.50,.12),st,.02); bx('gwb',((x0+x1)/2,y+.10,.16),(x1-x0,.36,.32),st,.02)
    for x in np.arange(x0+.3,x1,.62): bx('gwt',(x,y+.15,h+.17),(.56,.40,.09),mat('palroof2','#b5593c',col2='#944530',nscale=5,rough=.85),.03)
def sword(L=1.25,W=.13,name='sword'):
    """curved kilij, grip at origin, blade along +z"""
    e=empty(name); n=30; V=[];F=[]
    for i in range(n+1):
        u=i/n; z=.10+u*L; c=-.34*max(0,u-.25)**1.8; w=W*(.62+.10*u+.55*math.exp(-((u-.74)/.16)**2))*(1 if u<.86 else math.sqrt(max(0,1-((u-.86)/.14)**2)))+.002
        for sx in(-1,1):
            for sy in(-1,1): V.append((c+sx*w/2,sy*.006,z))
    for i in range(n): a=4*i; b=a+4; F+=[[a,b,b+2,a+2],[a+1,a+3,b+3,b+1],[a,a+1,b+1,b],[a+2,b+2,b+3,a+3]]
    st=mat('steel','#8f979d',col2='#5d646a',nscale=14,rough=.35,metal=.9); obj('blade',V,F,st,e,smooth=False); g=mat('gold_s','#e6b84c',metal=1,rough=.25)
    bx('guard',(0,0,.08),(.34,.05,.045),g,.01,e); lathe_('grip',[(0,-.14),(.028,-.14),(.022,-.04),(.024,.07),(0,.07)],mat('leather','#8a5630',rough=.5),14,(0,0,0),e); lathe_('pom',[(0,-.20),(.036,-.18),(.042,-.15),(.028,-.12),(0,-.12)],g,14,(0,0,0),e); return e
def divan(x,y,rz=0,w=2.5):
    e=empty('divan'); e.location=(x,y,0); e.rotation_euler=(0,0,rz); gd=mat('gold_s','#e6b84c',metal=1,rough=.25); rd=cloth('divc','#b3202a','#97161f',img=DP+'data/pat_ogive.png',uvs=(2.2,2.2),metal=.2); wd=m_wood('divw','#8a5631','#57321a',3)
    bx('d0',(0,.10,.10),(w+.5,1.6,.20),m_stone('stone'),.02,e); bx('d1',(0,.18,.34),(w,1.05,.30),wd,.02,e); bx('d1g',(0,-.355,.45),(w+.02,.03,.05),gd,.006,e); bx('d2',(0,.16,.545),(w-.06,1.02,.17),rd,.06,e)
    bx('d3',(0,.72,.92),(w,.16,.95),wd,.03,e); bx('d3g',(0,.72,1.41),(w+.10,.22,.07),gd,.02,e)
    for i,c in enumerate(('#1f5c86','#d9a63a','#1f5c86','#d9a63a','#1f5c86')): q=cushion('dc%d'%i,c,.27,e,False); q.location=(-w/2+.30+i*(w-.6)/4,.52,.92); q.rotation_euler=(1.35,0,0)
    for sg in(-1,1): q=cushion('da%d'%sg,'#e9dcc0',.22,e); q.location=(sg*(w/2-.28),.02,.72)
    # canopy
    for sx in(-1,1):
        for sy in(-.45,.72): lathe_('dp',[(0,.0),(.055,0),(.04,.1),(.035,2.75),(.06,2.85),(0,2.85)],gd,16,(sx*(w/2+.12),sy,.2),e)
    cn=cloth('canopy','#1f4aa0','#173a82',img=DP+'data/pat_ogive_b.png',uvs=(1.5,1.5),metal=.3); bx('cn',(0,.14,3.08),(w+.42,1.42,.06),cn,.01,e); n=22; V=[];F=[]
    for i in range(n*4+1): u=i/(n*4); a=(u*n)%1; V+=[(-(w+.44)/2+u*(w+.44),-.58,3.08),(-(w+.44)/2+u*(w+.44),-.58,2.78+.07*abs(math.cos(a*math.pi)))]
    F=[[2*i,2*i+1,2*i+3,2*i+2] for i in range(n*4)]; obj('cf',V,F,mat('fringe','#e0b04a',rough=.6),e); return e
def library(y=1.9,sc=1.):
    """bright reading room: bookcase, window, table in front"""
    pl=mat('plaster','#efe2c8',col2='#dfcda9',nscale=1.4,rough=.9,bump=.5,bscale=30,detail=8); wd=m_wood('libw','#a06a3c','#744726',2.4); r=RNG(5); bx('lw',(0,y+.6,2.),(9,.2,5),pl,0); bx('lf',(0,0,-.05),(10,8,.1),m_wood('floorw','#b5865a','#8a5c36',2),0)
    cols=['#b3392e','#2f6a8a','#c79a3a','#3f7a55','#7a3f6e','#d8c79a','#8a5631','#355a8f']; lm=[mat('bk'+c,c,rough=.5,bump=.2,bscale=120) for c in cols]; g=mat('gold_s','#e6b84c',metal=1,rough=.25)
    for cx in(-2.05,2.05):
        W=2.6; bx('cb',(cx,y+.46,1.7),(W,.06,3.4),mat('cback','#7a4e2c',rough=.9),0)
        for z in np.arange(.02,3.5,.56): bx('sh',(cx,y+.26,z),(W,.42,.05),wd,.006)
        for sx in(-1,0,1): bx('sv',(cx+sx*W/2,y+.26,1.7),(.07,.44,3.42),wd,.008)
        for z in np.arange(.02,3.2,.56):
            for h in(0,1):
                x=cx-W/2+.06+h*W/2; e=cx-.04+h*W/2
                while x<e-.03:
                    w=r.uniform(.035,.085); H=r.uniform(.30,.44); 
                    if x+w>e: break
                    if r.random()<.93: o=bx('b',(x+w/2,y+.22,z+.03+H/2),(w-.004,.28,H),lm[r.integers(len(lm))],.006); 
                    x+=w
    # arched window with sky light in the middle
    bx('wn',(0,y+.48,1.9),(1.15,.05,2.1),mat('skyglass','#cfe8f8',emit=1.1,emitcol='#d6ecfb'),0)
    for x in(-.58,0,.58): bx('wf',(x,y+.44,1.9),(.06,.08,2.14),wd,.008)
    for z in(.86,1.4,1.94,2.48,2.96): bx('wf',(0,y+.44,z),(1.2,.08,.05),wd,.008)
    area((-1.9,-2.0,2.7),(0,.3,1.2),95,1.6,'#fff0d8'); area((1.8,-1.6,2.2),(0,.3,1.2),45,1.4,'#eaf3ff'); area((0,1.7,2.4),(0,.4,1.4),35,.9,'#dff0ff')
class bigbook:
    """open book standing on the table, pages toward -y. one page can turn"""
    def __init__(s,x,y,z,texL,texR,texL2,texR2,W=.47,H=.66):
        s.W=W; s.H=H; e=empty('bigbook'); e.location=(x,y,z); e.rotation_euler=(math.radians(-9),0,0); s.e=e; lt=mat('histl','#8a2a22',col2='#6a1c17',nscale=9,rough=.5,bump=.5,bscale=120); g=mat('gold_s','#e6b84c',metal=1,rough=.25)
        for sx in(-1,1):
            q=bx('cv',(sx*(W/2+.015),.055,H/2),(W+.05,.018,H+.05),lt,.005,e); q=bx('blk',(sx*(W/2),.028,H/2),(W-.01,.040,H-.012),mat('pagee','#efe2bf',col2='#d8c698',nscale=60,rough=.9),.003,e)
            for sz in(0,1): bx('cr',(sx*(W+.018),.050,sz*H+(-.012 if sz==0 else .012)),(.08,.030,.08),g,.005,e)
        lathe_('sp',[(0,-.025),(.030,-.025),(.030,H+.025),(0,H+.025)],lt,16,(0,.052,0),e)
        n,k=26,6; s.n=n; s.k=k; u,v=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,k)); s.u=u; s.v=v; i,j=np.meshgrid(np.arange(n-1),np.arange(k-1)); Q=np.stack([j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i],-1).reshape(-1,4); Qr=Q[:,::-1]
        def page(nm,png,flipu=False,Q_=Q):
            m=mat('pg_'+nm,'#f2e7c9',rough=.9,spec=.2); nt=m.node_tree; b=nt.nodes['Principled BSDF']; im=imgnode(nt,png); nt.links.new(im.outputs[0],b.inputs['Base Color']); uv=np.stack([1-u if flipu else u,v],-1).reshape(-1,2); o=meshuv(nm,s.sheet(0.,1),Q_,Q_,uv,m); o.parent=e; return o
        # static: left page (u from spine outward to -x), right page under the turning one
        s.L=page('L',texL,True,Qr); s.setv(s.L,s.sheet(math.pi,.0)); s.R2=page('R2',texR2); s.setv(s.R2,s.sheet(0.,.0)); s.F=page('F',texR); s.B=page('B',texL2,True,Qr); s.turn(0.)
    def sheet(s,a,lift=0.,bend=0.):
        """page hinged at the spine; a=0 lies right, pi lies left"""
        r=s.u*s.W; th=a+bend*(s.u**1.5); 
        # integrate a gently curved sheet
        du=s.W/(s.n-1); c=np.cumsum(np.cos(th),1)*du; d=np.cumsum(np.sin(th),1)*du; base=.006+.020*np.sin(np.pi*np.clip(s.u*1.05,0,1))**.8*.55; x=c-np.cos(th)*du; y=-(d-np.sin(th)*du)*1.-base-lift*.0015; z=s.v*s.H; return np.stack([x,y,z],-1).reshape(-1,3)
    def setv(s,o,V): o.data.vertices.foreach_set('co',V.astype('f4').ravel()); o.data.update()
    def turn(s,q):
        a=math.pi*q; b=-1.1*math.sin(math.pi*q)*(1 if q<.5 else -.2)+.0; V=s.sheet(a,2.,b); s.setv(s.F,V); W=V.copy(); W[:,1]+=.0012*math.cos(a); W[:,0]+=.0012*math.sin(a); s.setv(s.B,W); s.F.hide_render=q>=.999; s.B.hide_render=q<=.001
def pagepng(name,kind,W=1000,H=1404):
    """old book pages.  kind: text | empty | plate:<jpg>"""
    p=DP+f'data/tx_{name}.png'; im=Image.new('RGB',(W,H),'#f3e6c4'); r=RNG(len(name)+7); nz=np.array(Image.fromarray((r.random((29,21))*255).astype('u1')).resize((W,H),Image.BICUBIC)).astype(float)/255; a=np.array(im).astype(float)*(.92+.11*nz)[...,None]; im=Image.fromarray(np.clip(a,0,255).astype('u1')); d=ImageDraw.Draw(im); ink='#3a2718'; rd='#9c1f1a'
    d.rectangle([54,54,W-54,H-54],outline='#b98a2e',width=6); d.rectangle([70,70,W-70,H-70],outline=rd,width=2)
    def cen(t,y,sz,c,f='Anton'): F=font(f,sz); b=d.textbbox((0,0),t,font=F); d.text(((W-b[2]+b[0])/2-b[0],y),t,font=F,fill=c)
    def lines(y0,y1,st=52,ind=0):
        for q,y in enumerate(np.arange(y0,y1,st)):
            x=120+(60 if q%6==0 else 0); e=W-120-(r.integers(0,260) if q%6==5 else 0)
            while x<e-30: w=r.integers(36,120); w=min(w,e-x); P=[(x+i,y+7*math.sin(i*.33+x)+3*math.sin(i*.9)) for i in range(0,int(w),4)]; d.line(P,fill=ink,width=6,joint='curve'); x+=w+24
    if kind=='text': cen('SÁCH SỬ',112,120,rd); cen('NĂM 1822',262,84,ink); lines(430,H-120)
    elif kind=='race': cen('CUỘC CHẠY ĐUA',112,104,rd); cen('. . .',250,90,ink); [d.line([(140,y),(W-140,y)],fill='#cdb98a',width=4) for y in range(470,H-120,96)]
    elif kind.startswith('plate:'):
        cen('SÁCH GHI',100,104,rd); q=Image.open(kind[6:]).convert('L'); w,h=760,980; s=max(w/q.width,h/q.height); q=q.resize((int(q.width*s)+1,int(q.height*s)+1),Image.LANCZOS); x0=(q.width-w)//2; y0=int((q.height-h)*.42); q=q.crop((x0,y0,x0+w,y0+h)); a=np.array(q).astype(float)/255; a=np.clip((a-.08)*1.12,0,1)**.9; c0=np.array([70,42,22.]); c1=np.array([246,232,198.]); q=Image.fromarray((c0+(c1-c0)*a[...,None]).astype('u1')); X=(W-w)//2; Y=290; im.paste(q,(X,Y)); d.rectangle([X-8,Y-8,X+w+8,Y+h+8],outline=ink,width=7)
    im.save(p); return p
class order:
    """royal order: rolls open downward from the top rod; origin at the top centre, faces -y"""
    def __init__(s,W=.62,H=.80):
        s.W=W;s.H=H; e=empty('order'); s.e=e; p=DP+'data/tx_order.png'; w,h=1240,1600; im=Image.new('RGB',(w,h),'#f6e9c8'); r=RNG(3); nz=np.array(Image.fromarray((r.random((27,21))*255).astype('u1')).resize((w,h),Image.BICUBIC)).astype(float)/255; a=np.array(im).astype(float)*(.93+.10*nz)[...,None]; im=Image.fromarray(np.clip(a,0,255).astype('u1')); d=ImageDraw.Draw(im)
        for q,c,z in((36,'#b98a2e',12),(62,'#8f1d22',5)): d.rectangle([q,q,w-q,h-q],outline=c,width=z)
        def cen(t,y,sz,c): F=font('Anton',sz); b=d.textbbox((0,0),t,font=F); d.text(((w-b[2]+b[0])/2-b[0],y),t,font=F,fill=c)
        cen('LỆNH VUA',120,190,'#3a2415'); cen('ĐI',400,430,'#a3161c'); cen('ĐÀY',850,430,'#a3161c'); im.save(p)
        m=mat('orderm','#f6e9c8',rough=.85,spec=.2); nt=m.node_tree; b=nt.nodes['Principled BSDF']; ig=imgnode(nt,p); nt.links.new(ig.outputs[0],b.inputs['Base Color']); n,k=12,50; s.n=n;s.k=k; u,v=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,k)); s.u=u;s.v=v; i,j=np.meshgrid(np.arange(n-1),np.arange(k-1)); Q=np.stack([j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i],-1).reshape(-1,4); s.o=meshuv('osheet',np.zeros((n*k,3)),Q[:,::-1],Q[:,::-1],np.stack([u,1-v],-1).reshape(-1,2),m); s.o.parent=e; q=s.o.modifiers.new('t','SOLIDIFY'); q.thickness=.003
        wd=m_wood('scw','#7a4526','#4d2813',6); g=mat('gold_s','#e6b84c',metal=1,rough=.25); s.r=[]
        for z in(0,1):
            q=empty('oroll'); q.parent=e; a=lathe_('orw',[(0,-W/2-.09),(.017,-W/2-.09),(.017,W/2+.09),(0,W/2+.09)],wd,14,(0,0,0),q); a.rotation_euler=(0,math.pi/2,0)
            if z: a=lathe_('orp',[(0,-W/2),(.034,-W/2),(.034,W/2),(0,W/2)],mat('pl_#e9d8ac','#e9d8ac',rough=.85),20,(0,0,0),q); a.rotation_euler=(0,math.pi/2,0); s.fat=a
            for sg in(-1,1): a=lathe_('ork',[(0,-.03),(.028,-.02),(.034,.008),(.02,.034),(0,.045)],g,14,(sg*(W/2+.10),0,0),q); a.rotation_euler=(0,sg*math.pi/2,0)
            s.r.append(q)
        s.set(0,0)
    def set(s,q,t):
        L=max(.03,q*s.H); z=-np.minimum(s.v*s.H,L); y=-.02*np.sin(s.v*3+t*3)*s.v*q+.0; x=(s.u-.5)*s.W; V=np.stack([x,y,z],-1).reshape(-1,3); s.o.data.vertices.foreach_set('co',V.astype('f4').ravel()); s.o.data.update(); s.r[1].location=(0,float(y[-1].mean())-.0,-L-.01); s.fat.scale=(1+1.1*(1-q),1+1.1*(1-q),1)
def candle(x,y,z,parent=None):
    g=mat('gold_s','#e6b84c',metal=1,rough=.25); lathe_('cnd',[(0,0),(.10,0),(.11,.018),(.04,.028),(.03,.055),(.045,.065),(.045,.075),(0,.075)],g,28,(x,y,z)); e=empty('cw'); e.location=(x,y,z+.07); lathe_('cwx',[(0,0),(.034,0),(.036,.5),(.028,.515),(0,.505)],mat('waxw','#fbf3dc',rough=.4,sss=.2),20,(0,0,0),e); f=empty('cf'); lathe_('cfl',[(0,0),(.013,.018),(.016,.036),(.009,.066),(0,.10)],mat('flame','#ffd27a',emit=9,emitcol='#ffb84a'),14,(0,0,0),f); L=point((x,y-.03,z+.6),4,.05,'#ffb860')
    def upd(q,t):
        """q: height left 1..0"""
        h=.06+.44*q; e.scale=(1,1,h/.51); f.location=(x+.002*math.sin(t*23),y,z+.075+h); f.scale=(1,1,1+.12*math.sin(t*31)); 
        if L is not None: L.location=(x,y-.05,z+.12+h)
    return upd
def tiledroof(W,y0,y1,z,h=.85,over=.42):
    """hipped tile roof"""
    rf=mat('roofm','#c4603e',col2='#a34a30',nscale=5,rough=.85,bump=1,bscale=14); a=W/2+over; c0,c1=y0-over,y1+over; ym=(y0+y1)/2; b=MB(); b.add([(-a,c0,z),(a,c0,z),(a,c1,z),(-a,c1,z),(-a+1.3,ym,z+h),(a-1.3,ym,z+h)],[[0,1,5,4],[1,2,5],[2,3,4,5],[3,0,4]]); put(b.mesh('troof',[rf],False),(0,0,0)); wd=m_wood('dwood','#7a4a28','#4d2b14',3); bx('tre',(0,ym,z-.03),(2*a-.04,c1-c0-.04,.07),wd,.01)
    for i in range(int(2*a/.17)):
        x=-a+.085+i*.17; u=min(1,(a-abs(x))/1.3); L=math.hypot((ym-c0)*u,h*u); q=lathe_('tl',[(.045,0),(.045,L)],rf,8,(x,c0,z+.01)); q.rotation_euler=(-math.atan2((ym-c0),h),0,0)
    lathe_('trd',[(0,-(a-1.3)),(.07,-(a-1.3)),(.07,a-1.3),(0,a-1.3)],rf,10,(0,ym,z+h)).rotation_euler=(0,math.pi/2,0)
def boardsign(x,y,z,lines,w,h,name='bs',parent=None,fg='#24160d'):
    e=empty('bsn'); e.location=(x,y,z); e.parent=parent; bx('bb',(0,0,0),(w+.10,.05,h+.08),m_wood('signw','#f0dcae','#d6b67c',4),.015,e); bx('bbf',(0,.012,0),(w+.18,.04,h+.16),m_wood('signf','#7a4a28','#4d2b14',4),.015,e); d=decal(name,textpng(name,lines,1200,int(1200*h/w),fg=fg,fnt='Anton',pad=.07),w,h,.7); d.parent=e; d.location=(0,-.031,0); return e
