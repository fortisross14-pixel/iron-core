# Yuna: Voltspire hood.
from ironkit import *
COAT = matte('#4a2a2a'); ACCENT = metal('#7fd6ff'); DARK = matte('#292725')
SKIN = matte('#8e6552'); STEEL = metal('#777b7c'); LENS = glow('#7fd6ff')
body = joint('body', (0, 0, 0.96))
box((0.41, 0.32, 0.43), at=(0, 0, 1.23), bevel=0.045, mat=COAT, parent=body)
cyl(0.25, 0.54, at=(0, 0.02, 0.82), r2=0.20, mat=COAT, parent=body)
for s in (-1, 1):
    box((0.09, 0.04, 0.28), at=(s*0.10, -0.18, 1.28), rot=(0, s*20, 0), mat=DARK, parent=body)
    box((0.10, 0.04, 0.15), at=(s*0.16, -0.21, 0.85), bevel=0.01, mat=DARK, parent=body)
box((0.46, 0.36, 0.055), at=(0, 0, 1.02), mat=DARK, parent=body)
box((0.08, 0.04, 0.07), at=(0, -0.21, 1.02), mat=ACCENT, parent=body)
for z in (1.13, 1.23, 1.33):
    ball(0.015, at=(0, -0.18, z), mat=ACCENT, parent=body)
head = joint('head', (0, 0, 1.43), parent=body)
cyl(0.07, 0.10, at=(0, 0, 1.45), mat=SKIN, parent=head)
ball(0.16, at=(0, -0.015, 1.60), scale=(0.9, 0.85, 1.1), detail=2, mat=SKIN, parent=head)
ball(0.15, at=(0, 0.045, 1.67), scale=(1, 0.75, 0.65), mat=DARK, parent=head)
for s in (-1, 1):
    box((0.03, 0.022, 0.014), at=(s*0.06, -0.15, 1.62), mat=DARK, parent=head)
    box((0.045, 0.025, 0.017), at=(s*0.06, -0.145, 1.66), mat=DARK, parent=head)
ball(0.035, at=(0, -0.16, 1.58), scale=(0.7, 1, 1.1), mat=SKIN, parent=head)
for s, side in ((-1, 'L'), (1, 'R')):
    arm = joint('arm'+side, (s*0.235, 0, 1.35), parent=body)
    ball(0.125, at=(s*(0.235+0.015), 0, 1.31), mat=COAT, parent=arm)
    cyl(0.09, 0.34, at=(s*(0.235+0.04), 0, 1.10), mat=COAT, parent=arm)
    cyl(0.095, 0.055, at=(s*(0.235+0.04), 0, 0.94), mat=ACCENT, parent=arm)
    ball(0.075, at=(s*(0.235+0.04), -0.02, 0.87), mat=SKIN, parent=arm)
    leg = joint('leg'+side, (s*0.13, 0, 0.76))
    cyl(0.085, 0.51, at=(s*0.13, 0, 0.39), mat=DARK, parent=leg)
    box((0.19, 0.30, 0.16), at=(s*0.13, -0.045, 0.08), bevel=0.025, mat=DARK, parent=leg)
ball(0.20, at=(0, 0.07, 1.62), scale=(1.05, 0.8, 1.1), detail=2, mat=COAT, parent=head)
for s in (-1, 1):
    box((0.065, 0.09, 0.24), at=(s*0.16, -0.065, 1.61), rot=(0, -s*10, 0), mat=COAT, parent=head)
box((0.30, 0.11, 0.06), at=(0, -0.06, 1.79), mat=COAT, parent=head)
for x in (-0.13, 0, 0.13):
    gem(0.05, at=(x, -0.19, 1.27+abs(x)), scale=(0.7, 0.4, 1.2), mat=LENS, parent=body)
box((0.15, 0.04, 0.44), at=(0, 0.21, 1.13), mat=ACCENT, parent=body)
ball(0.09, at=(-0.29, -0.07, 0.92), mat=LENS, parent=body)
for s in (-1, 1):
    cone(0.04, 0.18, at=(s*0.15, 0.03, 1.84), rot=(0, s*20, 0), mat=STEEL, parent=head)
