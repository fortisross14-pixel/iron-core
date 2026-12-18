from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
cyl(.243,.358,(0,0,.179),mat=iron,r2=.151)
cyl(.091,2.31,(0,0,1.398),mat=iron,r2=.056)
for h in (.391,2.07,2.425):
    cyl(.112,.073,(0,0,h),mat=rust)
cyl(.066,.883,(0,-.35,2.409),(90,0,0),iron)
box((.078,.649,.08),(0,-.215,2.189),(39,0,0),iron)
cyl(.039,.235,(0,-.699,2.325),mat=steel)
cone(.305,.221,(0,-.699,2.149),mat=iron)
cyl(.212,.409,(0,-.699,1.85),mat=glow('#ffac3a'),sides=6)
for i in range(6):
    a = i*pi/3
    cyl(.021,.444,(.213*sin(a),-.699+.213*cos(a),1.849),mat=iron)
cyl(.246,.071,(0,-.699,1.633),mat=iron)
gem(.106,(0,-.699,1.534),mat=rust)
