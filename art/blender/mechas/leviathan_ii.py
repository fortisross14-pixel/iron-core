# LeviathanII — water Tank, epic. A vast slow-moving leviathan-frame, prototype label still on the armor. Massive flat head, body wider than tall, plated like a battleship. Trails water and steam.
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
ball(1,(0,0,.531),mat=plate,parent=body,scale=(.91,1.151,.484),detail=2)
box((1.56,.747,.418),(0,-.753,.505),mat=trim,parent=head,bevel=.143)
for j in range(5):
    box((1.156-.094*j,.162,.121),(0,-.414+.207*j,.944-.011*j),mat=trim,parent=body,bevel=.033)
for s,side in [(-1,'L'),(1,'R')]:
    box((.248,.07,.053),(s*.33,-1.102,.545),mat=light,parent=head)
    a = joint('arm'+side,(s*.536,0,.539),body)
    link(a,(s*.475,-.206,.522),(s*1.136,.417,.259),.179,plate,.052)
    for k in range(3):
        cyl(.159,.088,(s*.889,-.217+.249*k,.581),(0,90,0),edge,a)
    l = joint('leg'+side,(s*.134,.856,.44))
    gem(.493,(s*.314,1.112,.375),(0,s*68,0),trim,l,scale=(.261,.563,1.118))
for i in (-1,1):
    for k in range(3):
        cyl(.089,.402,(i*.417,-.33+k*.234,1.046),mat=dark,parent=body)
        cyl(.102,.04,(i*.417,-.33+k*.234,1.244),mat=light,parent=body)
for s in (-1,1):
    box((.55,.098,.095),(s*.351,-1.153,.632),mat=dark,parent=head,bevel=.02)
    box((.433,.047,.051),(s*.351,-1.204,.632),mat=light,parent=head)
    for k in range(4):
        box((.247,.18,.39),(s*.729,-.616+k*.256,.664),(0,s*27,0),trim,body,.022)
        box((.031,.13,.257),(s*.854,-.616+k*.256,.652),(0,s*27,0),edge,body)
    link(body,(s*.311,.458,.816),(s*.622,1.128,1.042),.189,plate,.009)
