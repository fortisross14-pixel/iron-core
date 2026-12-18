# Whaleguard — water Tank, uncommon. A vast cetacean-shaped war-frame, broad rounded body with sonar-pulse plates on the flanks. Small comparatively-tiny head and short flippered limbs. Moves like a swimming whale.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#24517a','#75adb3','#c5d9d1'))
dark, light = metal('#282932'), glow('#40eaff')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

body = joint('body',(0,0,.556))
head = joint('head',(0,-.535,.49),body)
ball(1,(0,0,.531),mat=plate,parent=body,scale=(.65,1.151,.484),detail=2)
box((1.143,.747,.418),(0,-.753,.505),mat=trim,parent=head,bevel=.143)
for j in range(5):
    box((1.156-.094*j,.162,.121),(0,-.414+.207*j,.944-.011*j),mat=trim,parent=body,bevel=.033)
for s,side in [(-1,'L'),(1,'R')]:
    box((.248,.07,.053),(s*.33,-1.102,.545),mat=light,parent=head)
    a = joint('arm'+side,(s*.536,0,.539),body)
    link(a,(s*.475,-.206,.522),(s*1.136,.417,.259),.179,plate,.052)
    for k in range(3):
        cyl(.159,.088,(s*.629,-.217+.249*k,.581),(0,90,0),edge,a)
    l = joint('leg'+side,(s*.134,.856,.44))
    gem(.493,(s*.314,1.112,.375),(0,s*68,0),trim,l,scale=(.261,.563,1.118))
for s in (-1,1):
    for r,y,m in [(.131,-1.118,dark),(.096,-1.153,edge),(.065,-1.183,light)]:
        cyl(r,.056,(s*.305,y,.618),(90,0,0),m,head,sides=12)
    for i in range(4):
        link(body,(s*.503,-.467+.214*i,.756),(s*.391,-.471+.214*i,.934),.041,edge)
    for k in range(3):
        cyl(.107,.045,(s*.678,-.217+.249*k,.581),(0,90,0),dark,body)
        cyl(.068,.05,(s*.694,-.217+.249*k,.581),(0,90,0),light,body)
