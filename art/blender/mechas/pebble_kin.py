# PebbleKin — earth Skirmisher, common. A small earth-frame that looks like a humanoid pile of cobblestones, plates loosely linked. Friendly round face. Trails small rocks.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#8e5939','#655e5a','#d6a45a'))
dark, light = metal('#282932'), glow('#ffbc41')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

w = 0.297
body = joint('body',(0,0,.72))
head = joint('head',(0,-.09,1.245),body)
cyl(w*.58,.39,(0,0,.738),mat=dark,parent=body,r2=w*.73)
for h in (.635,.75):
    cyl(w*.63,.049,(0,0,h),mat=trim,parent=body)
ball(w,(0,0,1.007),mat=plate,parent=body,detail=2,scale=(1,.85,1))
for r,m,y in [(.14,dark,.69),(.112,edge,.76),(.076,light,.82)]:
    cyl(r,.079,(0,-w*y,1.021),(90,0,0),m,body,sides=10)
ball(.247,(0,-.11,1.365),mat=trim,parent=head,detail=2)
box((.369,.097,.123),(0,-.281,1.381),(0,0,0),dark,head,.028)
ball(.046,(.094,-.334,1.385),mat=light,parent=head,mirror=True)
for i in range(7):
    ball(.145,(.244*sin(i),.225*cos(i),.806+.043*sin(i*2)),mat=trim,parent=body)
for s,side in [(-1,'L'),(1,'R')]:
    x = s*w*.6
    l = joint('leg'+side,(x,0,.71))
    y = s*.061
    link(l,(x,0,.725),(x*1.21,y-.066,.387),0.121,trim)
    ball(.113,(x*1.21,y-.066,.39),mat=dark,parent=l)
    cyl(.074,.049,(x*1.21,y-.156,.39),(90,0,0),edge,l)
    link(l,(x*1.21,y-.034,.371),(x*1.31,y,.099),.127,plate,.152)
    box((0.289,.394,.155),(x*1.31,y-.074,.0775),mat=dark,parent=l,bevel=.034)
    box((0.267,.22,.101),(x*1.31,y-.137,.135),(13,0,0),trim,l,.022)
    for i in range(3):
        ball(.119,(x*1.28,y,.167+i*.105),mat=plate if i%2 else trim,parent=l)
    a = joint('arm'+side,(s*w,0,1.162),body)
    elbow = (s*(w+.184),-.04,0.864)
    hand = (s*(w+.133),-0.51,0.89)
    link(a,(s*w,0,1.16),elbow,0.099,dark)
    ball(.17,(s*(w+.049),0,1.165),mat=plate,parent=a,detail=2)
    ball(.104,elbow,mat=trim,parent=a)
    link(a,elbow,hand,.101,trim,.147)
    box((.245,.249,.232),hand,mat=dark,parent=a,bevel=.031)
    for k in (-1,0,1):
        box((.058,.063,.123),(hand[0]+k*.065,hand[1]-.117,hand[2]),mat=plate,parent=a,bevel=.011)
    for i in range(3):
        ball(.135,(hand[0],-.48+i*.168,.921),mat=plate,parent=a)
    gem(.078,(hand[0],-.605,.921),mat=edge,parent=a)
