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

# Layered boots, articulated gloves and collar.
import bpy
trim, hide, hair = metal('#7fd6ff'), matte('#332427'), matte('#281d2b')
for s, side in ((-1,'L'),(1,'R')):
    hand, boot = (bpy.data.objects[p+side] for p in ('arm','leg'))
    x, t = s*0.275, s*0.13
    cyl(.105,.22,(t,0,.215),mat=hide,parent=boot,r2=.114)
    for z in (.16,.31):
        cyl(.118,.034,(t,0,z),mat=STEEL,parent=boot)
    box((.192,.164,.094),(t,-.133,.102),mat=hide,parent=boot,bevel=.029)
    box((.132,.061,.125),(t,-.079,.405),mat=COAT,parent=boot,bevel=.026)
    ball(.09,(x,-.022,.867),mat=hide,parent=hand,detail=2,scale=(.92,1,1.16))
    for k in (-1,0,1):
        box((.038,.059,.078),(x+k*.041,-.082,.845),mat=hide,parent=hand,bevel=.011)
    ball(.045,(x-s*.066,-.066,.888),mat=hide,parent=hand)
    cyl(.105,.169,(x,0,1.056),mat=hide,parent=hand,r2=.098)
    for z in (.996,1.118):
        cyl(.109,.024,(x,0,z),mat=trim,parent=hand)
    box((.073,.039,.125),(x,-.097,1.058),mat=STEEL,parent=hand,bevel=.012)
    ball(.151,(x*.94,0,1.342),mat=COAT,parent=hand,detail=2,scale=(1,1.11,.62))
    cyl(.026,.031,(x*.94,-.153,1.344),(90,0,0),trim,hand)
    box((.093,.212,.129),(s*.113,0,1.412),(0,s*24,0),hide,body,.02)
    ball(.034,(s*.138,-0.015,1.588),mat=SKIN,parent=head)
    box((.127,.072,.088),(s*.143,-.205,.983),mat=hide,parent=body,bevel=.016)
    ball(.016,(s*.143,-.247,.983),mat=trim,parent=body)
    box((.029,.057,.226),(s*.147,-.127,1.602),(0,-s*11,0),trim,head,.009)
    gem(.057,(s*.092,-.161,1.426),(0,s*21,0),trim,body,scale=(.56,.36,1.4))

