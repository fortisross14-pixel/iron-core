from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
ball(.579,(0,0,.411),scale=(1.32,1,.709),mat=rock,detail=2)
for k in range(8):
    a = k*2.4
    ball(.181,(.586*sin(a),.492*cos(a),.143),(0,0,34*k),rock if k%2 else matte('#635e57'),scale=(1,.84,.784))
    gem(.091,(.576*sin(a),.49*cos(a),.248),(20,12*k,0),matte('#9a794c'))
