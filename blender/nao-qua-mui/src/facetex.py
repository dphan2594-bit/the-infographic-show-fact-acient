from PIL import Image,ImageDraw,ImageFilter
import numpy as np
W,H=2048,2662; X0,X1,Z0,Z1=-.1,.1,.68,.94
def P(x,z): return ((x-X0)/(X1-X0)*W,(Z1-z)/(Z1-Z0)*H)
rng=np.random.default_rng(1)
def make(fn,kohl):
    im=Image.new('RGBA',(W,H),(60,30,18,0)); d=ImageDraw.Draw(im)
    for s in(-1,1):
        for _ in range(900):
            u=rng.random(); x=.0125+u*.036; z=.8375+.0065*np.sin(min(1,u*1.25)*np.pi*.62)-.0035*max(0,u-.7)/.3; th=.0032*(1-.65*u)*(rng.random()-.5)*2; l=.0045; a=np.radians(65-60*u+rng.normal(0,8))
            x0,z0=x,z+th; d.line([P(s*x0,z0),P(s*(x0+l*np.cos(a)),z0+l*np.sin(a)*.6)],fill=(28,15,9,215),width=3)
    if kohl:
        e=Image.new('RGBA',(W,H),(10,8,8,0)); q=ImageDraw.Draw(e)
        for s in(-1,1):
            q.line([P(s*x,z) for x,z in((.0150,.8165),(.021,.8138),(.029,.8128),(.037,.8145),(.0435,.8172),(.052,.8178),(.060,.8170))],fill=(8,8,10,235),width=26,joint='curve')
        im=Image.alpha_composite(im,e.filter(ImageFilter.GaussianBlur(3)))
    im.save(fn)
make('../data/face_dead.png',False); make('../data/face_emb.png',True)
# hieroglyph wall textures
from fontTools.ttLib import TTFont
f=TTFont('../dl/font/package/files/noto-sans-egyptian-hieroglyphs-egyptian-hieroglyphs-400-normal.woff2'); f.flavor=None; f.save('../data/hiero.ttf')
from PIL import ImageFont
cps=[c for c in f.getBestCmap() if 0x13000<=c<=0x1342E]; F=ImageFont.truetype('../data/hiero.ttf',150)
w,h=2048,2048; hgt=Image.new('L',(w,h),255); d=ImageDraw.Draw(hgt)
n=8; cw=w//n
for i in range(n):
    d.rectangle([i*cw-4,0,i*cw+4,h],fill=60); y=30
    while y<h-60:
        g=chr(int(rng.choice(cps))); b=d.textbbox((0,0),g,font=F); gw,gh=b[2]-b[0],b[3]-b[1]
        if gw<20 or gh<20: continue
        if gw>cw-40: continue
        d.text((i*cw+(cw-gw)/2-b[0],y-b[1]),g,font=F,fill=0); y+=gh+26
hgt.filter(ImageFilter.GaussianBlur(2)).save('../data/hiero_h.png')
