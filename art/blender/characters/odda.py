# Odda: seedkeeper hood, split green coat, shoulder foliage and seed satchel.
from ironkit import *
COAT = matte('#3f5a33'); HEM = matte('#263b2b'); GOLD = metal('#c9a65a')
SKIN = matte('#967254'); LEATHER = matte('#4c3628'); LEAF = matte('#6c863b')
body = joint('body', (0, 0, 0.95))
cyl(0.27, 0.64, at=(0, 0.025, 0.85), r2=0.19, mat=COAT, parent=body)
box((0.39, 0.28, 0.35), at=(0, 0, 1.23), bevel=0.045, mat=COAT, parent=body)
for x in (-0.07, 0.07):
    box((0.095, 0.035, 0.52), at=(x, -0.22, 0.82), mat=HEM, parent=body)
box((0.40, 0.31, 0.06), at=(0, 0, 1.03), mat=LEATHER, parent=body)
box((0.055, 0.04, 0.48), at=(0, -0.17, 1.22), rot=(0, -32, 0), mat=LEATHER, parent=body)
box((0.22, 0.14, 0.24), at=(0.23, -0.08, 0.88), bevel=0.035, mat=LEATHER, parent=body)
box((0.22, 0.15, 0.07), at=(0.23, -0.09, 0.99), bevel=0.02, mat=GOLD, parent=body)
for x in (-0.12, -0.04, 0.04):
    cyl(0.025, 0.11, at=(x, -0.20, 0.99), mat=GOLD, parent=body)
head = joint('head', (0, 0, 1.40), parent=body)
ball(0.21, at=(0, 0.025, 1.57), scale=(1, 0.9, 1.12), detail=2, mat=HEM, parent=head)
ball(0.155, at=(0, -0.10, 1.57), scale=(0.88, 0.58, 1.05), detail=2, mat=SKIN, parent=head)
# Hood rim frames the face without covering it.
for s in (-1, 1):
    box((0.06, 0.09, 0.23), at=(s*0.15, -0.09, 1.57), rot=(0, -s*12, 0), mat=COAT, parent=head)
    box((0.025, 0.018, 0.015), at=(s*0.058, -0.194, 1.60), mat=HEM, parent=head)
box((0.29, 0.10, 0.065), at=(0, -0.07, 1.74), bevel=0.02, mat=COAT, parent=head)
gem(0.038, at=(0, -0.18, 1.39), scale=(1, 0.4, 1.3), mat=GOLD, parent=body)
for s, side in ((-1, 'L'), (1, 'R')):
    arm = joint('arm'+side, (s*0.23, 0, 1.32), parent=body)
    ball(0.12, at=(s*0.25, 0, 1.30), mat=COAT, parent=arm)
    cyl(0.085, 0.35, at=(s*0.29, 0, 1.08), mat=COAT, parent=arm)
    cyl(0.09, 0.055, at=(s*0.29, 0, 0.92), mat=GOLD, parent=arm)
    ball(0.073, at=(s*0.29, -0.01, 0.85), mat=SKIN, parent=arm)
    leg = joint('leg'+side, (s*0.12, 0, 0.73))
    cyl(0.075, 0.49, at=(s*0.12, 0, 0.36), mat=HEM, parent=leg)
    box((0.17, 0.28, 0.15), at=(s*0.12, -0.045, 0.075), bevel=0.025, mat=LEATHER, parent=leg)
for i in range(4):
    gem(0.10, at=(-0.23+i*0.025, 0.02, 1.35+i*0.035), rot=(0, 30+i*20, 0), scale=(0.55, 0.3, 1.3), mat=LEAF, parent=body)
