from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
roof, wall, lamp = metal('#52432a'), matte('#55504a'), glow('#a0dffe',2)
w,d = 3,2.5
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
box((2*w-.16,2*d-.55,.27),(0,.148,2.883),mat=roof,bevel=.074)
for k in range(7):
    box((2*w-.23-.37*k,2*d-.613-.353*k,.208),(0,.151,3.024+.15*k),mat=roof if k%2 else bark,bevel=.043)
for k in range(-7,8):
    box(((w-.16)/7.5,.976,.08),(k*(w-.16)/7.5,y-.189,2.423),(21,0,0),roof if k%2 else wood)
    box(((w-.16)/7.5,.082,.174),(k*(w-.16)/7.5,y-.629,2.192),mat=wood if k%2 else roof)
for s in (-1,1):
    box((1.114,.449,.581),(s*1.489,y-.32,.291),mat=bark,bevel=.034)
    for j in range(5):
        box((.189,.471,.59),(s*1.489+(j-2)*.21,y-.32,.295),mat=wood)
        ball(.118,(s*1.489+(j-2)*.192,y-.308,.659),mat=rust if s>0 else matte('#82a140'))
    cyl(.061,2.28,(s*(w-.245),y-.563,1.14),mat=iron)
for s in (-1,1):
    cyl(.082,1.557,(s*1.116,.166,4.035),mat=rust)
    for k in range(4):
        cyl(.22,.085,(s*1.116,.166,4.166+k*.125),mat=steel)
    gem(.22,(s*1.116,.166,4.829),mat=lamp)

