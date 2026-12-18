from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
box((.96,.382,1.31),(0,0,.655),mat=iron)
for j in range(5):
    for k in range(2+j%2):
        n = 2+j%2
        box((1/n-.009,.431+.013*sin(j+k),.247),((k+.5)/n-.5,0,.128+j*.254),mat=rock if k!=1 else matte('#71635a'),bevel=.024)
for x in (-.25,.25):
    box((.493,.491,.134),(x,0,1.333),mat=steel,bevel=.028)
