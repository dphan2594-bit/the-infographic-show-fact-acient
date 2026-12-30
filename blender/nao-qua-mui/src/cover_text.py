# render + stick mask + lettering -> cover JPGs.  cover_text.py f|p   (f: full renders, p: previews)
import sys,os,base64,subprocess,json,numpy as np; from PIL import Image; from scipy import ndimage as nd
D='../work/cov/'; F='../dl/pf/'; q=sys.argv[1]; W,H=1080,1920
def im(p,m='RGB'): return np.asarray(Image.open(p).convert(m).resize((W,H),Image.LANCZOS),'f4')/255
def scr(a,b): return 1-(1-a)*(1-np.clip(b,0,1))
def base(k):
    a=im(f'{D}{q}_{k}.png'); mp=f'{D}m_{k}.png'
    if not os.path.exists(mp): return a,None
    m=im(mp,'RGBA')[...,3]
    if k in 'AC':
        core=np.array([1.,.47,.05]); c=m[...,None]; sh=np.clip(nd.gaussian_filter(m,7)*1.6-.55,0,1)[...,None]; a=a*(1-.94*c)+.94*c*(core*(1-sh*.6)+np.array([1.,.86,.45])*sh*.6)
        for s,w in((10,.55),(34,.75),(90,.9)): g=nd.gaussian_filter(m,s); g=g/max(g.max(),1e-6)*min(1,g.max()*2.2); a=scr(a,g[...,None]*np.array([1.,.36,.03])*w*(.8 if k=='A' else .55))
    if k=='C': # darken the wall behind the bubble and the edges a little
        y=np.linspace(0,1,H)[:,None,None]; x=np.linspace(-1,1,W)[None,:,None]; a=a*(1-.30*np.clip(1-y/.36,0,1))*(1-.16*np.clip(np.abs(x)-.55,0,1)); a=np.clip((a-.5)*1.08+.5,0,1)
    if k=='A': y=np.linspace(0,1,H)[:,None,None]; a=scr(a,np.array([.0,.075,.16])*np.clip(1-abs(y-.30)/.45,0,1))
    return np.clip(a,0,1),m
def font(fam,f,w): return ''.join(f"@font-face{{font-family:'{fam}';font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(F+f.format(s),'rb').read()).decode()}) format('woff2');unicode-range:{u}}}" for s,u in(('latin','U+0000-00FF,U+2000-206F'),('vietnamese','U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0309,U+0323,U+1EA0-1EF9,U+20AB')))
CSS=font('An','anton/package/files/anton-{}-400-normal.woff2',400)+font('Be','be-vietnam-pro/package/files/be-vietnam-pro-{}-900-normal.woff2',900)+"""
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;position:relative;overflow:hidden;background:#000}img,svg{position:absolute;inset:0;width:1080px;height:1920px}
.t{position:absolute;padding:90px 20px 30px;margin:-90px -20px 0;font-family:An;text-align:center;line-height:1.2;white-space:nowrap;color:#fff;paint-order:stroke fill;-webkit-text-stroke:14px #06121f;filter:drop-shadow(0 10px 0 rgba(4,12,24,.55))}.y{color:#ffcf1a}
.b{position:absolute;font-family:Be;font-weight:900;color:#141414;line-height:1.16;letter-spacing:-.02em;white-space:nowrap}"""
ARW=lambda d,h:f'<svg viewBox="0 0 1080 1920" style="filter:drop-shadow(0 6px 0 rgba(4,12,24,.5))"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="{d}" stroke="#06121f" stroke-width="30"/><path d="{h}" stroke="#06121f" stroke-width="30"/><path d="{d}" stroke="#ffcf1a" stroke-width="16"/><path d="{h}" stroke="#ffcf1a" stroke-width="16"/></g></svg>'
HT={'A':'<div class="t y" style="left:0;right:0;top:262px;font-size:234px">2.400 NĂM</div><div class="t" style="left:0;right:0;top:536px;font-size:150px">KHÔNG AI BIẾT</div>'+ARW('M 985 742 C 1040 850 1005 960 912 1016','M 962 962 L 906 1020 L 984 1040'),
'B':'<div class="t" style="right:62px;top:226px;font-size:262px;text-align:right">QUÊN</div><div class="t y" style="right:62px;top:548px;font-size:262px;text-align:right">RÚT RA</div>',
'C':'<svg viewBox="0 0 1080 1920" style="filter:drop-shadow(0 12px 0 rgba(40,18,4,.35))"><path d="M 560 262 H 984 Q 1040 262 1040 318 V 580 Q 1040 636 984 636 H 640 L 478 706 L 540 610 Q 504 600 504 560 V 318 Q 504 262 560 262 Z" fill="#fff" stroke="#141414" stroke-width="12" stroke-linejoin="round"/></svg><div class="b" style="left:504px;width:536px;text-align:center;top:306px;font-size:120px">Ủa, que<br>đâu rồi?</div>'}
for k in sys.argv[2] if len(sys.argv)>2 else 'ABC':
    a,m=base(k); Image.fromarray((a*255+.5).astype('u1')).save(D+f'b_{k}.png'); top=''
    if k=='B' and m is not None: Image.fromarray(np.dstack([a,m]).__mul__(255).astype('u1'),'RGBA').save(D+'o_B.png'); top=f'<img src="o_B.png">'
    open(D+f'{k}.html','w').write(f'<!doctype html><meta charset=utf-8><style>{CSS}</style><img src="b_{k}.png">{HT[k]}{top}')
js="const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});for(const k of process.argv[1]){await p.goto('file://'+process.cwd()+'/'+k+'.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'c_'+k+'.png'});}await b.close()})()"
subprocess.run(['node','-e',js,sys.argv[2] if len(sys.argv)>2 else 'ABC'],cwd=D,check=True)
