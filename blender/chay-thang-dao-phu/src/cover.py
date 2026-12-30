# cover still: python cover.py sim | python cover.py w h spp threads f out.png
import sys,film; from film import *
@shot(100.,100.8)
class BIA(Race):
    look='noon'; cov=.52; seed=2; az=-14; el=33; cast=('salih','ke')
    def y(s,t): return 27.-s.V*t
    def act(s,w,t):
        y=s.y(t); r=s.R[w]; ln=(-.05,y-2.2,1.45)
        if w=='salih': P,T=runner(r,'run',t,-.24,y,0,0,.98,lean=8); hem(r,P,T,t); r.look(P,ln,1.); P['jaw']=jawrot((.75,0,0)); return P,T,face(t,3,inner=.9,brow=.9,wide=1.,m=(.75,.0,.3),blink_=False)
        P,T=runner(r,'run',t,.62,y+1.05,0,.45,1.,lean=5); s.hoe=hoe_on_shoulder(r,P,T,t,'L' if False else 'R'); r.look(P,ln,.95); return P,T,face(t,8,brow=.25,blink_=False)
    def build(s):
        from places import garden,put,radish; garden('noon',near=(14,41),dens=1.,gate=False,beyond=False); s.mkhoe(); s.ra=[put(radish(True,5),(0,0,0),0,1.) for _ in range(1)]
    def frame(s,t):
        s.put_hoe('ke',t); y=s.y(t); r=s.R['ke']; P,T=s.act('ke',t)[:2]; s.ra[0].location=tuple(wp(r,T,(.10,-.235,1.13))); s.ra[0].rotation_euler=(.15,.25,.3); return (-.14,y-1.72,1.30),(.075,y,1.40),-4,30
    def hoeobj(s,G,d,face_=(0,-1,0)): Race.hoeobj(s,G,d,(0,-1,0))
if __name__=='__main__':
    if sys.argv[1]=='sim': simulate('BIA')
    else:
        import shoot; w,h,spp,th,f=map(int,sys.argv[1:6]); s=shoot.prep('BIA',w,h,spp,th); shoot.frame(s,f); shoot.render(sys.argv[6])
