# Lio Strand: circuit fighter with helmet.
from ironkit import *
COAT = matte('#3a2f52'); ACCENT = metal('#ffe14a'); DARK = matte('#292725')
SKIN = matte('#bb9272'); STEEL = metal('#777b7c'); LENS = glow('#ffe14a')
body = joint('body', (0, 0, 0.96))
box((0.51, 0.32, 0.43), at=(0, 0, 1.23), bevel=0.045, mat=COAT, parent=body)
cyl(0.28, 0.54, at=(0, 0.02, 0.82), r2=0.20, mat=COAT, parent=body)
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
    arm = joint('arm'+side, (s*0.28, 0, 1.35), parent=body)
    ball(0.125, at=(s*(0.28+0.015), 0, 1.31), mat=COAT, parent=arm)
    cyl(0.09, 0.34, at=(s*(0.28+0.04), 0, 1.10), mat=COAT, parent=arm)
    cyl(0.095, 0.055, at=(s*(0.28+0.04), 0, 0.94), mat=ACCENT, parent=arm)
    ball(0.075, at=(s*(0.28+0.04), -0.02, 0.87), mat=SKIN, parent=arm)
    leg = joint('leg'+side, (s*0.13, 0, 0.76))
    cyl(0.085, 0.51, at=(s*0.13, 0, 0.39), mat=DARK, parent=leg)
    box((0.19, 0.30, 0.16), at=(s*0.13, -0.045, 0.08), bevel=0.025, mat=DARK, parent=leg)
ball(0.19, at=(0, 0.01, 1.74), scale=(1.05, 0.9, 0.65), detail=2, mat=STEEL, parent=head)
box((0.34, 0.13, 0.055), at=(0, -0.105, 1.73), mat=COAT, parent=head)
box((0.05, 0.20, 0.055), at=(0, 0.015, 1.85), mat=ACCENT, parent=head)
box((0.43, 0.06, 0.65), at=(0, 0.25, 1.07), bevel=0.02, mat=COAT, parent=body)
for s in (-1, 1):
    box((0.23, 0.34, 0.10), at=(s*0.30, 0, 1.43), bevel=0.02, mat=ACCENT, parent=body)
    cone(0.035, 0.15, at=(s*0.13, 0, 1.87), mat=ACCENT, parent=head)
cyl(0.07, 0.025, at=(0, -0.21, 1.27), rot=(90, 0, 0), mat=ACCENT, parent=body)
