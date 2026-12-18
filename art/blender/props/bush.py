from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
for i in range(13):
    a = i*2.4
    cone(.063,.626,(.197*sin(a),-.197*cos(a),.232),(45+i%4*5,0,i*137.51),bark,sides=5)
    for k in (-1,1):
        gem(.184,(.274*sin(a),-.274*cos(a),.331),(34,k*28,i*137.51),matte('#796237') if k>0 else bark,scale=(.27,.35,1))
