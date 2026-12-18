# Rootbeast — bio Tank, uncommon. A massive anchored bio-frame, lower body merging into a root-system that grips the ground. Upper body hulking with bark armor. Slow and immovable.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#476737','#695135','#93b850'))
dark, light = metal('#282932'), glow('#a6ff38')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

w = 0.528
body = joint('body',(0,0,.72))
head = joint('head',(0,-.09,1.3479999999999999),body)
cyl(w*.58,.39,(0,0,.738),mat=dark,parent=body,r2=w*.73)
for h in (.635,.75):
    cyl(w*.63,.049,(0,0,h),mat=trim,parent=body)
ball(w,(0,0,1.007),mat=plate,parent=body,detail=2,scale=(1,.85,1))
for r,m,y in [(.14,dark,.69),(.112,edge,.76),(.076,light,.82)]:
    cyl(r,.079,(0,-w*y,1.021),(90,0,0),m,body,sides=10)
ball(.247,(0,-.11,1.468),mat=trim,parent=head,detail=2)
box((.369,.097,.123),(0,-.281,1.484),(0,0,0),dark,head,.028)
box((.294,.027,.041),(0,-.335,1.494),mat=light,parent=head)
for k in range(12):
    t = k*pi/6
    p = (.453*sin(t),.453*cos(t),.184)
    link(body,(.136*sin(t),.136*cos(t),.771),p,.083,trim,.061)
    link(body,p,(.753*sin(t+.22),.753*cos(t+.22),.02),.063,plate,.007)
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
        box((.352,.356,.133),(x*1.29,y,.155+i*.124),mat=trim if i%2 else plate,parent=l,bevel=.023)
    box((.412,.582,.372),(s*w,.046,1.196),mat=plate,parent=body,bevel=.064)
    a = joint('arm'+side,(s*w,0,1.162),body)
    elbow = (s*(w+.184),-.04,0.739)
    hand = (s*(w+.133),-0.24,0.25)
    link(a,(s*w,0,1.16),elbow,0.099,dark)
    ball(.17,(s*(w+.049),0,1.165),mat=plate,parent=a,detail=2)
    ball(.104,elbow,mat=trim,parent=a)
    link(a,elbow,hand,.101,trim,.147)
    box((.245,.249,.232),hand,mat=dark,parent=a,bevel=.031)
    for k in (-1,0,1):
        box((.058,.063,.123),(hand[0]+k*.065,hand[1]-.117,hand[2]),mat=plate,parent=a,bevel=.011)
    box((.428,.441,.414),hand,mat=plate,parent=a,bevel=.06)
    for k in (-1,0,1):
        box((.103,.105,.305),(hand[0]+k*.126,hand[1]-.204,hand[2]),mat=trim,parent=a,bevel=.022)
    cyl(.124,.051,(hand[0]+s*.211,hand[1],hand[2]),(0,90,0),edge,a)
