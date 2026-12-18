from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
for i in range(9):
    a = i*2.4
    box((.642,.143,.078),(.235*sin(a),.233*cos(a),.129+.034*i),(6,11,31*i),rust if i%3 else steel,bevel=.015)
for x,y,z in [(-.254,-.214,.227),(.264,.084,.419)]:
    cyl(.181,.093,(x,y,z),(69,0,0),iron,sides=12)
    cyl(.074,.124,(x,y,z),(69,0,0),steel)
    for i in range(10):
        a = i*pi/5
        box((.073,.111,.082),(x+.19*sin(a),y-.068*cos(a),z+.179*cos(a)),(-21,0,0),rust)
for i in range(3):
    cyl(.052,.78,(-.393+.11*i,.103,.207),(64,23,0),steel)
cyl(.156,.283,(.094,-.18,.435),mat=glow('#ffb000'))
for z in (.341,.582):
    cyl(.177,.052,(.094,-.18,z),mat=iron)
