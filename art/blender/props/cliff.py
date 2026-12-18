from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
for i in range(7):
    h = 1.57+.397*cos(i*2.42)
    x = (i-3)*.294
    cyl(.414,h,(x,.083*cos(i),h/2),mat=rock if i%2 else matte('#3b393f'),r2=.28,sides=6)
    ball(.316,(x,.083*cos(i),h),(0,0,39*i),rock,scale=(1,.94,.53))
    cyl(.349,h*.29,(x,-.344,h*.145),mat=rock,r2=.216,sides=5)
