from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
cyl(.47,.33,(0,0,.165),mat=rock,r2=.354)
cyl(.228,2.9,(0,0,1.65),mat=iron,r2=.109)
for k in range(4):
    a = k*pi/2
    box((.106,.106,2.426),(.217*sin(a),-.217*cos(a),1.461),(-6,0,90*k),steel)
for i in range(5):
    torus(.244,.044,(0,0,2.61+i*.124),mat=metal('#bd6337'))
for z in (.381,1.43,2.49,3.18):
    cyl(.318,.092,(0,0,z),mat=steel)
gem(.31,(0,0,3.469),mat=glow('#ffe14a'),scale=(.47,.47,1.39))
