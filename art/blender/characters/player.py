# STYLE — Iron Core. Dark industrial fantasy after a world-ending Sundering.
# Chunky faceted forms; rusted iron, soot, worn plates, rivets and pipes.
# Warm amber furnace light against cold storm blue; no text or logos.
from ironkit import *
COAT = matte('#45464b'); PATCH = matte('#76614b'); IRON = metal('#484b50')
LEATHER = matte('#302820'); SKIN = matte('#b58d70'); AMBER = glow('#ffb000')
body = joint('body', (0, 0, 0.95))
cyl(0.25, 0.56, at=(0, 0.02, 0.83), r2=0.19, mat=COAT, parent=body)
box((0.38, 0.27, 0.37), at=(0, 0, 1.22), bevel=0.045, mat=COAT, parent=body)
for s in (-1, 1):
    box((0.14, 0.04, 0.32), at=(s*0.105, -0.16, 1.23), rot=(0, s*15, 0), mat=PATCH, parent=body)
    box((0.025, 0.03, 0.48), at=(s*0.03, -0.21, 0.81), mat=LEATHER, parent=body)
box((0.46, 0.33, 0.07), at=(0, 0, 1.02), bevel=0.02, mat=LEATHER, parent=body)
box((0.09, 0.04, 0.08), at=(0, -0.19, 1.02), mat=IRON, parent=body)
box((0.13, 0.08, 0.15), at=(-0.18, -0.15, 0.94), bevel=0.015, mat=PATCH, parent=body)
box((0.11, 0.035, 0.13), at=(0.12, -0.225, 0.71), rot=(0, 0, 8), mat=PATCH, parent=body)
for x in (-0.21, 0.21):
    cyl(0.018, 0.19, at=(x, -0.17, 0.97), mat=IRON, parent=body)
    box((0.065, 0.03, 0.045), at=(x, -0.17, 1.07), mat=IRON, parent=body)
head = joint('head', (0, 0, 1.40), parent=body)
cyl(0.065, 0.12, at=(0, 0, 1.43), mat=SKIN, parent=head)
ball(0.15, at=(0, -0.01, 1.59), scale=(0.87, 0.83, 1.1), detail=2, mat=SKIN, parent=head)
ball(0.151, at=(0, 0.025, 1.66), scale=(0.95, 0.85, 0.65), mat=LEATHER, parent=head)
box((0.28, 0.045, 0.065), at=(0, -0.125, 1.63), mat=LEATHER, parent=head)
for x in (-0.068, 0.068):
    cyl(0.052, 0.04, at=(x, -0.15, 1.63), rot=(90, 0, 0), mat=IRON, parent=head)
    cyl(0.035, 0.012, at=(x, -0.176, 1.63), rot=(90, 0, 0), mat=AMBER, parent=head)
for s, side in ((-1, 'L'), (1, 'R')):
    arm = joint('arm'+side, (s*0.23, 0, 1.34), parent=body)
    ball(0.12, at=(s*0.25, 0, 1.31), scale=(1, 1, 1.15), mat=COAT, parent=arm)
    cyl(0.085, 0.31, at=(s*0.29, 0, 1.13), rot=(0, -s*8, 0), mat=COAT, parent=arm)
    box((0.17, 0.19, 0.08), at=(s*0.31, -0.01, 0.97), bevel=0.02, mat=PATCH, parent=arm)
    ball(0.08, at=(s*0.31, -0.02, 0.88), scale=(0.85, 0.8, 1.2), mat=LEATHER, parent=arm)
    leg = joint('leg'+side, (s*0.12, 0, 0.81))
    cyl(0.084, 0.55, at=(s*0.12, 0, 0.44), mat=LEATHER, parent=leg)
    box((0.15, 0.08, 0.12), at=(s*0.12, -0.07, 0.37), bevel=0.02, mat=IRON, parent=leg)
    box((0.18, 0.30, 0.16), at=(s*0.12, -0.06, 0.08), bevel=0.025, mat=LEATHER, parent=leg)
