from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
roof, wall, lamp = metal('#3a3f4a'), matte('#55555c'), glow('#ffac29',2)
w,d = 3,2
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
    for k in range(1):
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
for s in (-1,1):
    x = s*(w-.816)
    cyl(.499,2.167,(x,.89,3.919),mat=rust,r2=.331,sides=12)
    for z,r,m in [(3.29,.555,iron),(4.21,.443,steel),(4.68,.41,iron),(4.812,.383,lamp),(4.99,.44,steel),(5.063,.309,iron)]:
        cyl(r,.132,(x,.89,z),mat=m,sides=12)
    cyl(.138,2.14,(x,-.096,3.713),(90,0,0),rust)
    cyl(.138,.85,(x,-1.158,3.344),mat=rust)
    ball(.168,(x,-1.158,3.713),mat=steel)
for k in range(2):
    x = k*1.312-.656
    cyl(.675,.398,(x,.164,3.211),mat=iron,sides=16)
    torus(.466,.109,(x,.164,3.456),mat=rust)
    for j in range(12):
        a = j*pi/6
        box((.155,.189,.184),(x+.563*sin(a),.164+.563*cos(a),3.451),(0,0,-30*j),steel)
    cyl(.243,.191,(x,.164,3.455),mat=lamp)

