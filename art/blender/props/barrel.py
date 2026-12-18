from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
cyl(.363,1,(0,0,.5),mat=rust,sides=16)
for h in (.037,.269,.727,.976):
    cyl(.381,.051,(0,0,h),mat=iron,sides=16)
cyl(.369,.236,(0,0,.5),mat=metal('#d79527'),sides=16)
for k in range(12):
    a = k*pi/6
    box((.074,.022,.239),(.365*sin(a),-.365*cos(a),.501),(0,23,30*k),iron)
cyl(.339,.024,(0,0,1.005),mat=steel,sides=16)
cyl(.065,.037,(.19,.068,1.029),mat=iron)
