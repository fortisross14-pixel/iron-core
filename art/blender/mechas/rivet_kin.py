# RivetKin — steel Support, common. A repair-frame with utility arms ending in welding torches and bolt-drivers. Friendly engineer-style visor. Toolbelt of dangling parts.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#606875','#a3a5a2','#e7ad30'))
dark, light = metal('#282932'), glow('#ffd23f')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

w = 0.321
body = joint('body',(0,0,.72))
head = joint('head',(0,-.09,1.2480000000000002),body)
cyl(w*.58,.39,(0,0,.738),mat=dark,parent=body,r2=w*.73)
for h in (.635,.75):
    cyl(w*.63,.049,(0,0,h),mat=trim,parent=body)
ball(w,(0,0,1.007),mat=plate,parent=body,detail=2,scale=(1,.85,1))
for r,m,y in [(.14,dark,.69),(.112,edge,.76),(.076,light,.82)]:
    cyl(r,.079,(0,-w*y,1.021),(90,0,0),m,body,sides=10)
ball(.247,(0,-.11,1.368),mat=trim,parent=head,detail=2)
box((.369,.097,.123),(0,-.281,1.3840000000000001),(0,0,0),dark,head,.028)
box((.294,.027,.041),(0,-.335,1.3940000000000001),mat=light,parent=head)
for k in range(-2,3):
    cyl(.037,.184,(k*.067,-.204,.717),mat=trim,parent=body)
    cyl(.049,.035,(k*.067,-.204,.768),mat=edge,parent=body,sides=6)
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
    link(head,(s*.156,0,1.42),(s*.209,.061,1.678),.012,trim)
    ball(.036,(s*.209,.061,1.678),mat=light,parent=head)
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
    for y,r,m in [(-.641,.131,edge),(-.702,.086,trim),(-.85,.038,dark)]:
        cyl(r,.17,(hand[0],y,.901),(90,0,0),m,a)
    cone(.044,.19,(hand[0],-.993,.901),(90,0,0),light if s<0 else trim,a)
