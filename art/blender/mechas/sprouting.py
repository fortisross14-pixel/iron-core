# Sprouting: drooping seed-shaped helmet, mismatched salvage claws and saplings.
from ironkit import *
GREEN = metal('#566044', rough=0.8); BARK = metal('#534438'); DARK = metal('#282e28')
PLATE = metal('#92917a', rough=0.75); LEAF = matte('#66883f'); SAP = glow('#b6f75c')
body = joint('body', (0,0,0.72))
ball(0.32,at=(0,0.07,0.99),scale=(1,0.8,1.1),detail=2,mat=GREEN,parent=body)
cyl(0.17,0.20,at=(0,0,0.73),mat=DARK,parent=body)
head=joint('head',(0,-0.10,1.10),parent=body)
ball(0.28,at=(0,-0.15,1.26),scale=(0.95,0.95,1.2),detail=2,mat=PLATE,parent=head)
wedge((0.35,0.31,0.30),at=(0,-0.29,1.22),rot=(0,0,180),mat=GREEN,parent=head)
for x in (-0.09,0.09):
    cyl(0.057,0.045,at=(x,-0.39,1.18),rot=(90,0,0),mat=DARK,parent=head)
    ball(0.038,at=(x,-0.42,1.18),mat=SAP,parent=head)
for z in (0.86,0.94,1.02):
    box((0.23,0.035,0.023),at=(0,-0.20,z),mat=DARK,parent=body)
for s,side in ((-1,'L'),(1,'R')):
    arm=joint('arm'+side,(s*0.33,0,1.08),parent=body)
    cyl(0.13,0.16,at=(s*0.35,0,1.10),rot=(0,90,0),mat=BARK,parent=arm)
    ball(0.15,at=(s*0.41,0.01,1.12),scale=(1,1,0.7),mat=GREEN,parent=arm)
    cyl(0.06,0.32,at=(s*0.43,-0.02,0.87),rot=(0,s*10,0),mat=DARK,parent=arm)
    box((0.18,0.19,0.25),at=(s*0.46,-0.07,0.70),rot=(0,s*12,0),bevel=0.02,mat=PLATE if s==1 else BARK,parent=arm)
    for i in (-1,1):
        wedge((0.055,0.14,0.21),at=(s*0.46+i*0.07,-0.11,0.48),rot=(0,0,180),mat=DARK,parent=arm)
    leg=joint('leg'+side,(s*0.18,0.06,0.72))
    cyl(0.07,0.27,at=(s*0.20,0.08,0.56),rot=(0,s*12,0),mat=DARK,parent=leg)
    ball(0.105,at=(s*0.23,-0.01,0.43),mat=BARK,parent=leg)
    box((0.16,0.19,0.25),at=(s*0.23,0,0.28),rot=(12,0,0),mat=GREEN,parent=leg)
    box((0.21,0.35,0.10),at=(s*0.23,-0.08,0.05),bevel=0.015,mat=PLATE,parent=leg)
    cyl(0.023,0.43,at=(s*0.28,0.10,1.43),rot=(0,s*15,0),mat=BARK,parent=body)
    for i in range(3):
        gem(0.10,at=(s*(0.28+i*0.04),0.10,1.39+i*0.10),rot=(0,s*(45-i*10),0),scale=(0.4,0.22,1.4),mat=LEAF,parent=body)
for x,z in ((-0.12,1.34),(0.10,1.42),(0.17,1.10)):
    box((0.035,0.025,0.035),at=(x,-0.35,z),mat=BARK,parent=head)
