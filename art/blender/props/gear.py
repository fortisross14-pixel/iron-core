from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
torus(.764,.126,(0,0,.262),(90,0,0),rust)
cyl(.255,.328,(0,0,.262),(90,0,0),iron)
cyl(.154,.374,(0,0,.262),(90,0,0),steel)
for k in range(16):
    a = k*pi/8
    box((.173,.232,.181),(.921*sin(a),0,.262+.921*cos(a)),(0,k*22.5,0),rust,bevel=.02)
    if k%2==0:
        box((.113,.145,.645),(.418*sin(a),0,.262+.418*cos(a)),(0,k*22.5,0),iron)
