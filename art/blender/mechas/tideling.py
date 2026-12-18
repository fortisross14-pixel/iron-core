# Tideling: barnacled diving bell, three cyan portholes, raised water cannon.
from ironkit import *
BLUE = metal('#344e58', rough=0.72); AQUA = metal('#819c91'); DARK = metal('#272f30')
RUST = metal('#705033'); SILVER = metal('#8c9897'); CYAN = glow('#48e5eb')
body = joint('body', (0, 0, 0.76))
cyl(0.35, 0.62, at=(0, 0.02, 1.0), r2=0.29, mat=BLUE, parent=body)
ball(0.34, at=(0, 0.02, 1.25), scale=(1, 0.88, 0.9), detail=2, mat=AQUA, parent=body)
for z in (0.76, 1.04):
    torus(0.34, 0.025, at=(0, 0.02, z), mat=RUST, parent=body)
head = joint('head', (0, 0, 1.18), parent=body)
for x,z,r in ((0,1.34,0.095),(-0.21,1.23,0.052),(0.21,1.23,0.052)):
    cyl(r+0.025, 0.055, at=(x, -0.28, z), rot=(90, 0, 0), mat=DARK, parent=head)
    cyl(r, 0.02, at=(x, -0.32, z), rot=(90, 0, 0), mat=CYAN, parent=head)
    torus(r, 0.014, at=(x, -0.335, z), rot=(90, 0, 0), mat=SILVER, parent=head)
cyl(0.045, 0.23, at=(0.19, 0.19, 1.51), mat=DARK, parent=body, mirror=True)
box((0.43, 0.09, 0.23), at=(0, -0.28, 0.99), bevel=0.04, mat=AQUA, parent=body)
ball(0.035, at=(0, -0.34, 1.02), mat=CYAN, parent=body)
for s, side in ((-1,'L'), (1,'R')):
    arm = joint('arm'+side, (s*0.37, 0, 1.19), parent=body)
    cyl(0.13, 0.16, at=(s*0.37, 0, 1.19), rot=(0,90,0), mat=RUST, parent=arm)
    ball(0.16, at=(s*0.46, 0, 1.18), mat=BLUE, parent=arm)
    if s==-1:
        cyl(0.12, 0.48, at=(-0.52,-0.20,1.40), rot=(42,0,0), mat=BLUE, parent=arm)
        cyl(0.14, 0.08, at=(-0.52,-0.38,1.60), rot=(42,0,0), mat=SILVER, parent=arm)
        cyl(0.105, 0.015, at=(-0.52,-0.413,1.64), rot=(42,0,0), mat=DARK, parent=arm)
    else:
        cyl(0.09,0.35,at=(0.47,0,0.94),mat=SILVER,parent=arm)
        cyl(0.13,0.25,at=(0.49,-0.02,0.76),mat=BLUE,parent=arm)
        box((0.24,0.12,0.14),at=(0.49,-0.05,0.56),bevel=0.04,mat=AQUA,parent=arm)
        for x in (0.40,0.49,0.58):
            box((0.045,0.10,0.13),at=(x,-0.06,0.46),bevel=0.01,mat=DARK,parent=arm)
    leg = joint('leg'+side, (s*0.20,0,0.73))
    cyl(0.09,0.34,at=(s*0.21,0,0.54),mat=DARK,parent=leg)
    box((0.22,0.23,0.27),at=(s*0.22,0,0.28),bevel=0.03,mat=BLUE,parent=leg)
    box((0.27,0.40,0.13),at=(s*0.22,-0.09,0.065),bevel=0.03,mat=AQUA,parent=leg)
for x in (-0.23,0,0.23):
    ball(0.025,at=(x,-0.29,0.95),mat=RUST,parent=body)
