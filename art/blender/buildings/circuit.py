from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
roof, wall, lamp = metal('#3a2f52'), matte('#4b4b5a'), glow('#b878ff',2)
w,d = 4.5,3
y = .69-d
box((2*w-.49,2*d-.92,2.72),(0,.23,1.36),mat=wall)
box((2*w-.31,2*d-.81,.362),(0,.23,.181),mat=rock,bevel=.047)
box((2*w-.22,2*d-.57,.18),(0,.139,2.68),mat=iron,bevel=.037)
for s in (-1,1):
    for x in (.717,w-.31):
        box((.19,.233,2.675),(s*x,y-.047,1.338),mat=iron)
        for z in (.44,2.348):
            box((.231,.262,.139),(s*x,y-.057,z),mat=steel,bevel=.02)
            cyl(.042,.068,(s*x,y-.202,z),(90,0,0),rust,sides=6)
    for k in range(4):
        box((.148,.144,2.214),(s*(.08+k*.16),y-.071,1.147),mat=bark if k%2 else wood)
    for z in (.44,1.849):
        box((.613,.079,.117),(s*.33,y-.161,z),mat=iron)
    torus(.081,.016,(s*.158,y-.187,1.148),(90,0,0),steel)
    for k in range(2):
        x = s*(1.47+k*1.21)
        box((1.109,.135,1.493),(x,y,1.383),mat=iron)
        for j in (-1,0,1):
            box((.259,.084,1.207),(x+j*.311,y-.061,1.38),mat=lamp)
        for z in (.651,1.52,2.11):
            box((1.148,.188,.083),(x,y-.081,z),mat=steel)
    for k in (-1,1):
        t = .23+k*(d-.49)*.5
        box((.139,1.249,1.414),(s*(w-.238),t,1.412),mat=iron)
        for j in (-1,0,1):
            box((.076,1.054,.333),(s*(w-.18),t,1.412+j*.407),mat=lamp)
        box((.12,.092,1.344),(s*(w-.147),t,1.412),mat=iron)

box((1.69,.589,.159),(0,y-.31,.08),mat=rock,bevel=.028)
box((1.932,.706,.149),(0,y-.265,2.341),(14,0,0),roof,bevel=.024)
box((2*w-.21,2*d-.641,.269),(0,.169,2.808),mat=roof,bevel=.058)
for s in (-1,1):
    box((.187,2*d-.746,.26),(s*(w-.261),.16,3.011),mat=steel)
    for k in range(6):
        box((w-.499,.144,.092),(s*(w-.468)*.5,.16+(k-2.5)*(d-.5)/3,2.97),mat=iron)
for z,r,m in [(3,2.23,iron),(3.21,2.12,lamp),(3.39,2.176,roof),(3.58,1.842,steel),(3.726,1.691,roof)]:
    cyl(r,.201,(0,.206,z),mat=m,sides=20)
for i in range(12):
    a = i*pi/6
    box((.134,.983,.056),(.976*sin(a),.206+.976*cos(a),3.842),(0,0,-30*i),lamp)
for s in (-1,1):
    for k in (-1,1):
        cyl(.499,1.26,(s*3.478,k*1.732,3.51),mat=roof,r2=.258)
        for z in (3.923,4.124):
            cyl(.346,.072,(s*3.478,k*1.732,z),mat=lamp)
        cone(.255,.91,(s*3.478,k*1.732,4.614),mat=steel)

