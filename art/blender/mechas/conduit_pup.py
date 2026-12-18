# ConduitPup — lightning Support, common. A small four-legged frame with antennae, dishes on its back acting as charge-routers. Wide friendly eyes. Cables run along the spine glowing yellow.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#d79d23','#403e42','#c57338'))
dark, light = metal('#282932'), glow('#fff05a')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

w,h = 0.302,0.604
body = joint('body',(0,0,h))
head = joint('head',(0,-.463,h+.096),body)
ball(1,(0,0,h),mat=dark,parent=body,scale=(w,.675,w*.89),detail=2)
for k in range(4):
    r = w*(1.12-.066*k)
    cyl(r,.246,(0,-.352+.23*k,h),(90,0,0),plate if k%2==0 else trim,body,r2=r+.036,sides=10)
ball(w*.905,(0,-.645,h+.128),mat=plate,parent=head,detail=2,scale=(1,1.14,1))
box((w*1.38,.368,w*.78),(0,-.837,h+.051),mat=trim,parent=head,bevel=.054)
box((w*.947,.137,w*.42),(0,-1.007,h+.079),mat=dark,parent=head,bevel=.03)
for k in range(6):
    ball(.059,(0,-.342+k*.145,h+w+.019),mat=light,parent=body)
for s,side in [(-1,'L'),(1,'R')]:
    for k in range(2):
        y = -.371+.767*k
        x = s*w*.88
        l = joint('leg'+side+str(k),(x,y,h))
        p = (x*1.202,y+.111-.226*k,h*.542)
        ball(w*.481,(x,y,h),mat=plate,parent=l,detail=2)
        link(l,(x,y,h),p,w*.355,trim,w*.284)
        link(l,p,(x*1.266,y,.097),w*.237,dark,w*.341)
        link(l,p,(x*1.47,p[1],p[2]),w*.249,edge)
        box((w*.792,.328,.147),(x*1.266,y-.059,.0735),mat=plate,parent=l,bevel=.032)
        for t in (-1,0,1):
            box((.055,.134,.067),(x*1.266+t*.063,y-.192,.049),(10,0,0),trim,l,.011)
    box((w*.56,.105,.112),(s*w*.54,-.867,h+.221),(0,-s*16,s*17),dark,head,.021)
    box((w*.434,.045,.057),(s*w*.54,-.922,h+.221),(0,-s*16,s*17),light,head,.012)
    link(head,(s*w*.51,-.584,h+.263),(s*w*.858,-.453,h+.174),.121,trim,.014)
    cyl(.028,.443,(s*.15,.121,1.053),mat=trim,parent=body)
    cyl(.058,.121,(s*.15,.121,1.227),(0,32*s,0),edge,body,r2=.165)
    ball(.053,(s*.195,.121,1.315),mat=light,parent=body)
    link(head,(s*.141,-.623,.973),(s*.29,-.52,1.391),.024,plate,.008)
p = (0,.466,h)
for k in range(6):
    q = (.136*sin(k*1.04),.612+k*.12,h+.085*k)
    link(body,p,q,.068,light,.049)
    p = q
gem(.142,p,(54,0,0),light,body,scale=(.56,.55,1.392))
