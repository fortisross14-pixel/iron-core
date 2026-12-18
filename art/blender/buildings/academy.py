from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
roof, wall, lamp = metal('#2e3a4a'), matte('#4d4a46'), glow('#ff9c38',2)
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
    for x in (.94,2.048,3.281):
        cyl(.134,2.592,(x*s,y-.343,1.296),mat=rock)
        for z in (.299,2.45):
            cyl(.21,.213,(x*s,y-.343,z),mat=steel)
box((1.69,.589,.159),(0,y-.31,.08),mat=rock,bevel=.028)
box((1.932,.706,.149),(0,y-.265,2.341),(14,0,0),roof,bevel=.024)
for s in (-1,1):
    wedge((2*w-.52,d-.49,1.01),(0,.23+s*(d-.49)/2,3.202),(0,0,90+90*s),wall)
    for k in range(12):
        box(((2*w-.162)/12,d-.023,.177),((k-5.5)*(2*w-.138)/12,.23+s*(d-.457)/2,3.268),(-s*22,0,0),roof,bevel=.023)
box((2*w-.12,.277,.239),(0,.23,3.831),mat=steel,bevel=.053)
for s in (-1,1):
    x = s*3.66
    box((1.222,1.386,4.078),(x,-1.731,2.04),mat=wall,bevel=.082)
    for z in (2.759,3.89,4.091):
        box((1.417,1.503,.168),(x,-1.731,z),mat=steel)
    cone(1.054,1.32,(x,-1.731,4.813),(0,0,45),roof,sides=4)
    for k in (-1,0,1):
        box((.18,.112,.732),(x+k*.299,-2.42,3.364),mat=lamp)
for r,t,m in [(.65,y,iron),(.517,y-.078,lamp),(.404,y-.164,roof)]:
    cyl(r,.145,(0,t,3.137),(90,0,0),m,sides=12)

