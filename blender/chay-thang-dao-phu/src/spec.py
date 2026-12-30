# characters: morphs + robe shapes, no bpy
from garment import *
def mac(age,wt,mus='average',eth=(.8,.2,0),prop=.4):
    c,a,af=eth; d={f'macrodetails/caucasian-male-{age}':c,f'macrodetails/asian-male-{age}':a}; 
    if af: d[f'macrodetails/african-male-{age}']=af
    for w,k in wt.items(): d[f'macrodetails/universal-male-{age}-{mus}muscle-{w}weight']=k; d[f'macrodetails/proportions/male-{age}-{mus}muscle-{w}weight-idealproportions']=k*prop
    return d
def lr(n,w): return {n.replace('*','l'):w,n.replace('*','r'):w}
def add(*ds):
    r={}
    for d in ds:
        for k,w in d.items(): r[k]=r.get(k,0)+w
    return r
YO=lambda y,wt: add({k:w*y for k,w in mac('young',wt).items()},{k:w*(1-y) for k,w in mac('old',wt).items()})
MORPH={
 # Osman III ~55: hooked nose, long face
 'osman':add(YO(.45,{'average':.7,'max':.3}),{'nose/nose-hump-incr':.7,'nose/nose-scale-vert-incr':.35,'nose/nose-point-down':.4,'head/head-scale-vert-incr':.25,'head/head-oval':.3},lr('cheek/*-cheek-bones-incr',.4),lr('eyes/*-eye-bag-incr',.4)),
 # head gardener / executioner / narrator ~45, lean
 'ke':add(YO(.72,{'average':.75,'min':.25}),{'nose/nose-hump-incr':.5,'nose/nose-scale-vert-incr':.25,'nose/nose-scale-depth-incr':.3,'chin/chin-height-incr':.35,'chin/chin-prominent-incr':.3,'head/head-rectangular':.35},lr('cheek/*-cheek-bones-incr',.7),lr('cheek/*-cheek-volume-decr',.4)),
 # Salih pasha, stout
 'salih':add(YO(.6,{'average':.25,'max':.75}),{'head/head-round':.45,'head/head-fat-incr':.45,'neck/neck-double-incr':.4,'nose/nose-width3-incr':.4,'nose/nose-volume-incr':.4},lr('cheek/*-cheek-volume-incr',.6)),
 # sultan of 1822, ~37
 'mahmud':add(YO(.88,{'average':.85,'max':.15}),{'nose/nose-hump-incr':.35,'nose/nose-scale-vert-incr':.2,'head/head-oval':.4,'chin/chin-width-decr':.2}),
 # executioner of 1755, older, heavy
 'cu':add(YO(.35,{'average':.6,'max':.4}),{'nose/nose-volume-incr':.5,'nose/nose-hump-incr':.3,'head/head-square':.35,'forehead/forehead-trans-forward':.3},lr('eyes/*-eye-bag-incr',.5)),
}
ROBE={
 'osman':dict(off=.38,waist=1.4,wr=(1.9,1.5),hem=-7.55,hr=(3.3,2.9),sleeve=.98,sr=(.85,1.45),neck=.30,flare=.8),
 'ke':dict(off=.24,waist=1.4,wr=(1.65,1.25),hem=-4.4,hr=(2.55,2.2),sleeve=.30,sr=(.72,.86),neck=.30,flare=.85),
 'salih':dict(off=.34,waist=1.2,wr=(2.2,1.75),hem=-7.5,hr=(3.2,2.9),sleeve=.97,sr=(.85,1.35),neck=.30,flare=.8,belly=.35),
 'mahmud':dict(off=.30,waist=1.4,wr=(1.75,1.35),hem=-7.5,hr=(3.1,2.7),sleeve=.97,sr=(.80,1.25),neck=.30,flare=.8),
 'cu':dict(off=.30,waist=1.4,wr=(1.9,1.5),hem=-6.6,hr=(2.9,2.5),sleeve=.95,sr=(.8,1.1),neck=.30,flare=.85),
}
_C={}
def get(n):
    if n not in _C: v=morph(MORPH[n]); sk=Skel(v); _C[n]=(v,sk,Garment(v,sk,**ROBE[n]))
    return _C[n]
