# SporeWitch — bio Sustain, uncommon. A tall thin bio-frame with a witch-hat fungal cap, body wreathed in spore-clouds. Long thin limbs. Glowing eyes peering through the mist.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#476737','#695135','#93b850'))
dark, light = metal('#282932'), glow('#a6ff38')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

w = 0.245
body = joint('body',(0,0,.72))
head = joint('head',(0,-.09,1.2610000000000001),body)
cyl(w*.58,.39,(0,0,.738),mat=dark,parent=body,r2=w*.73)
for h in (.635,.75):
    cyl(w*.63,.049,(0,0,h),mat=trim,parent=body)
box((w*1.95,w*1.47,.464),(0,0,1.021),mat=plate,parent=body,bevel=.079)
for r,m,y in [(.14,dark,.69),(.112,edge,.76),(.076,light,.82)]:
    cyl(r,.079,(0,-w*y,1.021),(90,0,0),m,body,sides=10)
box((.411,.369,.346),(0,-.11,1.381),mat=trim,parent=head,bevel=.062)
box((.369,.097,.123),(0,-.281,1.397),(0,0,0),dark,head,.028)
ball(.046,(.094,-.334,1.401),mat=light,parent=head,mirror=True)
cyl(.526,.123,(0,-.068,1.566),mat=trim,parent=head,r2=.331,sides=12)
cone(.337,.614,(0,-.068,1.899),(0,-13,0),plate,head,sides=12)
for i in range(9):
    ball(.043,(.39*sin(i*2),-.068+.39*cos(i*2),1.601),mat=edge,parent=head)
    ball(.028,(.562*sin(i),.522*cos(i),.519+.115*i),mat=light,parent=body)
for s,side in [(-1,'L'),(1,'R')]:
    x = s*w*.6
    l = joint('leg'+side,(x,0,.71))
    y = s*.061
    link(l,(x,0,.725),(x*1.21,y-.066,.387),0.077,trim)
    ball(.113,(x*1.21,y-.066,.39),mat=dark,parent=l)
    cyl(.074,.049,(x*1.21,y-.156,.39),(90,0,0),edge,l)
    link(l,(x*1.21,y-.034,.371),(x*1.31,y,.099),.077,plate,.099)
    box((0.195,.394,.155),(x*1.31,y-.074,.0775),mat=dark,parent=l,bevel=.034)
    box((0.18,.22,.101),(x*1.31,y-.137,.135),(13,0,0),trim,l,.022)

    a = joint('arm'+side,(s*w,0,1.162),body)
    elbow = (s*(w+.184),-.04,0.739)
    hand = (s*(w+.133),-0.24,0.25)
    link(a,(s*w,0,1.16),elbow,0.067,dark)
    box((.293,.375,.258),(s*(w+.073),0,1.18),(0,s*17,0),plate,a,.052)
    ball(.104,elbow,mat=trim,parent=a)
    link(a,elbow,hand,.066,trim,.089)
    box((.153,.172,.175),hand,mat=dark,parent=a,bevel=.031)
    for k in (-1,0,1):
        box((.058,.063,.123),(hand[0]+k*.065,hand[1]-.117,hand[2]),mat=plate,parent=a,bevel=.011)

