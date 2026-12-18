from ironkit import *
from math import cos, sin, pi

iron, steel, brass = map(metal, ('#2c2d33','#51545d','#877147'))
amber, white = glow('#ffad29', 3), glow('#ffe5b4', 2)
for r,h,z,m in [(4.54,.16,.08,iron),(4.44,.16,.228,steel),(4.45,.038,.325,amber),(4.33,.075,.355,iron),(4.12,.045,.395,steel)]:
    cyl(r,h,(0,0,z),mat=m,sides=64)
for i in range(32):
    a = i*pi/16
    cyl(.062,.027,(4.216*sin(a),4.216*cos(a),.404),mat=brass,sides=6)
    if i%4==0:
        box((.245,.41,.019),(3.895*sin(a),3.895*cos(a),.429),(0,0,-i*11.25),brass)
for r,h,z,m in [(1.35,.016,.425,brass),(1.30,.021,.431,iron),(.48,.022,.438,steel),(.24,.023,.447,brass)]:
    cyl(r,h,(0,0,z),mat=m,sides=48)
for x in (-2.8,2.8):
    box((.76,1.69,.018),(x,0,.426),mat=brass)
    box((.686,1.61,.023),(x,0,.432),mat=iron)
for x in (-3.03,3.03):
    for y in (-3.03,3.03):
        yaw = -45 if x*y>0 else 45
        cyl(.286,.18,(x,y,.49),mat=iron,r2=.198)
        cyl(.098,2.012,(x,y,1.531),mat=iron,r2=.074)
        for z in (.83,2.28):
            cyl(.113,.082,(x,y,z),mat=brass)
        box((.67,.31,.213),(x,y,2.59),(12,0,yaw),iron,bevel=.025)
        for k in (-1,1):
            cyl(.092,.033,(x+k*.145,y,2.472),mat=white)
