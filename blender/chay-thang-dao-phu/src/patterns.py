from PIL import Image,ImageDraw; import numpy as np,math
O='../data/'
def tile(draw,out,n=1024,cols=None):
    S=2; im=Image.new('RGBA',(n*S,n*S),(0,0,0,0)); d=ImageDraw.Draw(im); draw(d,n*S); im=im.resize((n,n),Image.LANCZOS); a=np.array(im); m=a[...,3]>0
    # bleed colour under alpha edge
    from scipy import ndimage as nd; i=nd.distance_transform_edt(~m,return_distances=False,return_indices=True); a[...,:3]=a[...,:3][i[0],i[1]]; Image.fromarray(a).save(O+out)
def poly(d,P,c): d.polygon([tuple(p) for p in P],fill=c)
def tulip(d,cx,cy,s,c,c2):
    t=np.linspace(0,1,40)
    def petal(dx,w,h,lean): 
        L=[(cx+dx+lean*u*s-w*s*math.sin(math.pi*min(1,u*1.05))**.8*.5,cy-h*s*u) for u in t]; R=[(cx+dx+lean*u*s+w*s*math.sin(math.pi*min(1,u*1.05))**.8*.5,cy-h*s*u) for u in t[::-1]]; return L+R
    poly(d,petal(-.16*s,.34,.95,-.22),c); poly(d,petal(.16*s,.34,.95,.22),c); poly(d,petal(0,.42,1.1,0),c2); d.line([(cx,cy),(cx,cy+.55*s)],fill=c,width=int(.06*s))
    for sg in(-1,1): poly(d,[(cx,cy+.5*s)]+[(cx+sg*s*(.55*u),cy+.5*s-s*(.75*u**1.5)) for u in t]+[(cx+sg*s*(.55*u),cy+.5*s-s*(.55*u**2.4)+.10*s*math.sin(math.pi*u)) for u in t[::-1]],c)
def ogive(d,n,g,r,b):
    for ox,oy in((0,0),(.5,.5),(1,0),(0,1),(1,1),(-.5,.5),(1.5,.5),(.5,-.5),(.5,1.5)):
        cx,cy=ox*n,oy*n; t=np.linspace(0,2*np.pi,160)
        def leaf(k): return [(cx+.235*n*k*math.sin(a)*(1-.28*abs(math.cos(a))**3),cy-.46*n*k*math.cos(a)*abs(math.cos(a))**.0) for a in t]
        poly(d,leaf(1.),g); poly(d,leaf(.86),b); 
        for k in range(16): a=k/16*2*math.pi; x=cx+.205*n*math.sin(a)*(1-.28*abs(math.cos(a))**3); y=cy-.41*n*math.cos(a); e=.016*n; d.ellipse([x-e,y-e,x+e,y+e],fill=g)
        tulip(d,cx,cy+.08*n,.25*n,g,r)
def cinta(d,n,g,c):
    for ox,oy in((.25,.25),(.75,.75)):
        cx,cy=ox*n,oy*n
        for a in(90,210,330): x=cx+.085*n*math.cos(math.radians(a)); y=cy-.085*n*math.sin(math.radians(a)); e=.068*n; d.ellipse([x-e,y-e,x+e,y+e],fill=g); e2=.04*n; y2=y+.014*n; d.ellipse([x-e2,y2-e2,x+e2,y2+e2],fill=c); e3=.02*n; y3=y+.026*n; d.ellipse([x-e3,y3-e3,x+e3,y3+e3],fill=g)
    for ox,oy in((.75,.25),(.25,.75)):
        cx,cy=ox*n,oy*n
        for k in(-.035,.05): 
            t=np.linspace(-1,1,60); U=[(cx+.17*n*u,cy+k*n+.028*n*math.sin(u*4.7)-.030*n*(1-u*u)) for u in t]; Lw=[(cx+.17*n*u,cy+k*n+.028*n*math.sin(u*4.7)+.012*n*(1-u*u)) for u in t[::-1]]; poly(d,U+Lw,g)
def stripe(d,n,a,b):
    for i in range(4): x=(i+.5)/4*n; d.rectangle([x-.05*n,0,x+.05*n,n],fill=a); d.rectangle([x-.012*n,0,x+.012*n,n],fill=b)
def sprig(d,n,g):
    for ox,oy in((.25,.25),(.75,.75)):
        cx,cy=ox*n,oy*n
        for k in range(6): a=k*math.pi/3; x=cx+.05*n*math.cos(a); y=cy+.05*n*math.sin(a); e=.030*n; d.ellipse([x-e,y-e,x+e,y+e],fill=g)
        d.ellipse([cx-.02*n,cy-.02*n,cx+.02*n,cy+.02*n],fill='#7a1d1a')
def trellis(d,n,g):
    for i in range(-2,5): 
        d.line([(i*n/2,0),(i*n/2+n,n)],fill=g,width=int(.018*n)); d.line([(i*n/2,n),(i*n/2+n,0)],fill=g,width=int(.018*n))
    for ox in(0,.5,1): 
        for oy in(0,.5,1): 
            x,y=ox*n,oy*n; e=.05*n; poly(d,[(x,y-e),(x+e,y),(x,y+e),(x-e,y)],g)
tile(lambda d,n:ogive(d,n,'#e0b23c','#c4342a','#8f1f1d'),'pat_ogive.png'); tile(lambda d,n:ogive(d,n,'#e3c878','#f0e6cf','#1d3f86'),'pat_ogive_b.png'); tile(lambda d,n:cinta(d,n,'#e2b64a','#a51f1e'),'pat_cinta.png'); tile(lambda d,n:stripe(d,n,'#d9b25a','#7c241c'),'pat_stripe.png'); tile(lambda d,n:sprig(d,n,'#e9d59a'),'pat_sprig.png'); tile(lambda d,n:trellis(d,n,'#d8b45a'),'pat_trellis.png')
