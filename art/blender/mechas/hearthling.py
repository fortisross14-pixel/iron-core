# Hearthling — fire starter. Round rusty-orange furnace body, big shoulder pads,
# chunky arms, stubby legs, two glowing eyes (one brighter), furnace grille, exhausts.
from ironkit import *

RUST  = metal('#b4522a')   # orange-red paint
DARK  = metal('#3a3330', rough=0.7)
STEEL = metal('#6d6a66', rough=0.45)
FIRE  = glow('#ff8a2a')
FIRE2 = glow('#ffb04a', strength=6)

body = joint('body', (0, 0, 0.62))
ball(0.36, at=(0, 0, 0.78), mat=RUST, parent=body, scale=(1, 0.85, 0.95), detail=2)    # belly
box((0.34, 0.06, 0.16), at=(0, -0.31, 0.72), mat=DARK, parent=body)                   # grille frame
for x in (-0.11, -0.055, 0, 0.055, 0.11):
    box((0.03, 0.02, 0.11), at=(x, -0.335, 0.72), mat=FIRE, parent=body)               # furnace glow
cyl(0.05, 0.22, at=(0.2, 0.18, 1.1), mat=DARK, parent=body, mirror=True)              # exhausts
cyl(0.035, 0.02, at=(0.2, 0.18, 1.215), mat=FIRE, parent=body, mirror=True)

head = joint('head', (0, -0.05, 1.02), parent=body)
ball(0.22, at=(0, -0.06, 1.14), mat=RUST, parent=head, scale=(1, 0.9, 0.85), detail=2)
box((0.3, 0.05, 0.03), at=(0, -0.22, 1.24), mat=STEEL, parent=head)                   # brow plate
cyl(0.055, 0.04, at=(-0.08, -0.24, 1.15), rot=(90, 0, 0), mat=DARK, parent=head, sides=10)
cyl(0.055, 0.04, at=(0.08, -0.24, 1.15), rot=(90, 0, 0), mat=DARK, parent=head, sides=10)
ball(0.04, at=(-0.08, -0.265, 1.15), mat=FIRE, parent=head)
ball(0.045, at=(0.08, -0.265, 1.15), mat=FIRE2, parent=head)                           # the brighter eye

for s, n in ((1, 'armR'), (-1, 'armL')):
    arm = joint(n, (0.4 * s, 0, 0.98), parent=body)
    ball(0.17, at=(0.42 * s, 0, 1.0), mat=RUST, parent=arm, scale=(1.1, 1, 0.8))       # shoulder pad
    cyl(0.08, 0.26, at=(0.46 * s, 0, 0.78), mat=STEEL, parent=arm)
    box((0.2, 0.2, 0.26), at=(0.47 * s, -0.02, 0.55), mat=RUST, parent=arm, bevel=0.02)  # forearm
    box((0.16, 0.16, 0.1), at=(0.47 * s, -0.04, 0.37), mat=DARK, parent=arm, bevel=0.02)  # fist

for s, n in ((1, 'legR'), (-1, 'legL')):
    leg = joint(n, (0.16 * s, 0, 0.42))
    cyl(0.07, 0.2, at=(0.16 * s, 0, 0.32), mat=STEEL, parent=leg)
    box((0.18, 0.2, 0.18), at=(0.16 * s, 0, 0.17), mat=RUST, parent=leg, bevel=0.02)
    box((0.2, 0.3, 0.08), at=(0.16 * s, -0.04, 0.04), mat=DARK, parent=leg, bevel=0.015)  # foot
