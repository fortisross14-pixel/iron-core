from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
cyl(.656,.57,(0,0,.285),mat=rock,sides=12)
for k in range(17):
    cyl(.556-.011*k,.227,(0,0,.668+.235*k),(0,0,k*15),rust if k%3 else matte('#6f3830'),sides=12)
for z in (.59,1.68,2.98,4.247,4.61):
    cyl(.652-.046*z,.096,(0,0,z),mat=iron,sides=12)
cyl(.414,.155,(0,0,4.427),mat=glow('#ff631e'),sides=12)
cyl(.357,.022,(0,0,4.665),mat=iron,sides=12)
