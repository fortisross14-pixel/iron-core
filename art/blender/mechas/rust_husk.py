# RustHusk: hunched pale salvage armor, pitted rust, loose arms, unequal stride.
from ironkit import *
IRON=metal('#555a59'); PALE=metal('#9b9681',rough=0.85); RUST=metal('#94502d',rough=0.95)
DARK=metal('#242727'); YELLOW=metal('#b59b37'); EYE=glow('#d2ba50',strength=1)
body=joint('body',(0,0.04,0.85))
box((0.42,0.30,0.47),at=(0,0.02,1.12),rot=(14,0,0),bevel=0.04,mat=IRON,parent=body)
wedge((0.49,0.19,0.36),at=(0,-0.17,1.13),rot=(0,0,180),mat=PALE,parent=body)
cyl(0.14,0.24,at=(0,0,0.83),mat=DARK,parent=body)
for z in (0.79,0.87,0.95):
    torus(0.14,0.018,at=(0,0,z),mat=RUST,parent=body)
head=joint('head',(0,-0.12,1.36),parent=body)
ball(0.22,at=(0,-0.21,1.42),scale=(0.8,0.85,1.3),detail=2,mat=PALE,parent=head)
for x in (-0.073,0.073):
    cyl(0.048,0.035,at=(x,-0.37,1.43),rot=(90,0,0),mat=DARK,parent=head)
    ball(0.018,at=(x,-0.39,1.43),mat=EYE,parent=head)
box((0.09,0.035,0.02),at=(0,-0.38,1.31),mat=DARK,parent=head)
for s,side in ((-1,'L'),(1,'R')):
    arm=joint('arm'+side,(s*0.34,0.02,1.32),parent=body)
    ball(0.20,at=(s*0.34,0.01,1.32),scale=(1,1,0.8),mat=PALE,parent=arm)
    cyl(0.065,0.38,at=(s*0.39,0.01,1.05),mat=DARK,parent=arm)
    cyl(0.04,0.29,at=(s*0.45,-0.01,1.03),mat=IRON,parent=arm)
    box((0.18,0.21,0.31),at=(s*0.40,-0.02,0.83),bevel=0.03,mat=PALE,parent=arm)
    ball(0.075,at=(s*0.40,-0.03,0.61),mat=DARK,parent=arm)
    for dx in (-0.065,0.065):
        box((0.045,0.075,0.19),at=(s*0.40+dx,-0.05,0.50),mat=IRON,parent=arm)
    box((0.17,0.025,0.12),at=(s*0.35,-0.16,1.36),mat=YELLOW,parent=arm)
    for dx in (-0.05,0.03):
        box((0.035,0.015,0.13),at=(s*0.35+dx,-0.18,1.36),rot=(0,25,0),mat=DARK,parent=arm)
    leg=joint('leg'+side,(s*0.16,0.03,0.80))
    y=0.09 if s==-1 else -0.06
    box((0.19,0.22,0.28),at=(s*0.18,y,0.65),rot=(-12,0,s*5),bevel=0.02,mat=PALE,parent=leg)
    cyl(0.095,0.20,at=(s*0.19,y-0.08,0.44),rot=(90,0,0),mat=DARK,parent=leg)
    box((0.17,0.19,0.26),at=(s*0.20,y,0.27),rot=(8,0,0),bevel=0.02,mat=IRON,parent=leg)
    box((0.24,0.35,0.10),at=(s*0.20,y-0.08,0.05),bevel=0.015,mat=PALE,parent=leg)
for x,z in ((-0.17,1.19),(0.10,1.25),(0.16,1.08),(-0.08,1.04)):
    ball(0.04,at=(x,-0.255,z),scale=(1,0.18,0.7),mat=RUST,parent=body)
for x in (-0.14,0.14):
    ball(0.019,at=(x,-0.28,1.26),mat=IRON,parent=body)
