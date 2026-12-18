# Bram: broad mechanic, leather apron, raised goggles and a heavy pipe wrench.
from ironkit import *
COAT = matte('#5a4636'); APRON = matte('#302822'); STEEL = metal('#73726a')
SKIN = matte('#bb8c68'); HAIR = matte('#80776b'); AMBER = glow('#ffb000')
body = joint('body', (0, 0, 0.94))
box((0.59, 0.35, 0.51), at=(0, 0, 1.18), bevel=0.07, mat=COAT, parent=body)
cyl(0.31, 0.48, at=(0, 0, 0.81), r2=0.27, mat=COAT, parent=body)
box((0.44, 0.05, 0.63), at=(0, -0.21, 0.97), bevel=0.02, mat=APRON, parent=body)
for x in (-0.17, 0.17):
    box((0.045, 0.04, 0.25), at=(x, -0.21, 1.32), rot=(0, x*45, 0), mat=APRON, parent=body)
box((0.56, 0.41, 0.065), at=(0, 0, 0.97), mat=APRON, parent=body)
box((0.12, 0.05, 0.09), at=(0, -0.26, 0.97), bevel=0.01, mat=STEEL, parent=body)
box((0.20, 0.04, 0.16), at=(-0.09, -0.25, 1.13), mat=COAT, parent=body)
for x in (-0.13, -0.05):
    cyl(0.015, 0.14, at=(x, -0.28, 1.20), mat=STEEL, parent=body)
head = joint('head', (0, 0, 1.43), parent=body)
cyl(0.10, 0.15, at=(0, 0, 1.45), mat=SKIN, parent=head)
ball(0.18, at=(0, -0.025, 1.62), scale=(1, 0.87, 1.08), detail=2, mat=SKIN, parent=head)
ball(0.16, at=(0, -0.06, 1.53), scale=(1, 0.85, 0.65), mat=HAIR, parent=head)
ball(0.17, at=(0, 0.025, 1.72), scale=(1, 0.85, 0.5), mat=HAIR, parent=head)
for x in (-0.075, 0.075):
    cyl(0.055, 0.035, at=(x, -0.125, 1.74), rot=(75, 0, 0), mat=STEEL, parent=head)
    cyl(0.036, 0.012, at=(x, -0.15, 1.75), rot=(75, 0, 0), mat=AMBER, parent=head)
    box((0.032, 0.02, 0.017), at=(x, -0.176, 1.64), mat=APRON, parent=head)
for s, side in ((-1, 'L'), (1, 'R')):
    arm = joint('arm'+side, (s*0.33, 0, 1.34), parent=body)
    ball(0.16, at=(s*0.34, 0, 1.29), mat=COAT, parent=arm)
    cyl(0.115, 0.24, at=(s*0.38, 0, 1.09), mat=COAT, parent=arm)
    cyl(0.12, 0.10, at=(s*0.38, 0, 0.96), mat=APRON, parent=arm)
    ball(0.105, at=(s*0.38, -0.02, 0.85), mat=SKIN, parent=arm)
    leg = joint('leg'+side, (s*0.17, 0, 0.76))
    cyl(0.11, 0.51, at=(s*0.17, 0, 0.40), mat=APRON, parent=leg)
    box((0.23, 0.33, 0.19), at=(s*0.17, -0.05, 0.095), bevel=0.03, mat=APRON, parent=leg)
    box((0.23, 0.12, 0.065), at=(s*0.17, -0.15, 0.15), mat=STEEL, parent=leg)
    if s == 1:
        box((0.055, 0.055, 0.38), at=(0.38, -0.08, 0.73), mat=STEEL, parent=arm)
        box((0.17, 0.07, 0.07), at=(0.42, -0.08, 0.54), mat=STEEL, parent=arm)
        box((0.055, 0.07, 0.12), at=(0.48, -0.08, 0.59), mat=STEEL, parent=arm)
