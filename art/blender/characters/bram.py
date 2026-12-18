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

# Layered boots, articulated gloves and collar.
import bpy
trim, hide, hair = metal('#ffb000'), matte('#332427'), matte('#a9937e')
for s, side in ((-1,'L'),(1,'R')):
    hand, boot = (bpy.data.objects[p+side] for p in ('arm','leg'))
    x, t = s*0.38, s*0.16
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
    ball(.151,(x*.94,0,1.342),mat=STEEL,parent=hand,detail=2,scale=(1,1.11,.62))
    cyl(.026,.031,(x*.94,-.153,1.344),(90,0,0),trim,hand)
    box((.093,.212,.129),(s*.113,0,1.412),(0,s*24,0),hide,body,.02)
    ball(.034,(s*.138,-0.015,1.588),mat=SKIN,parent=head)
    box((.127,.072,.088),(s*.143,-.205,.983),mat=hide,parent=body,bevel=.016)
    ball(.016,(s*.143,-.247,.983),mat=trim,parent=body)
    cyl(.056,.045,(s*.139,0,1.627),(0,90,0),hide,head)
ball(.166,(0,.012,1.693),mat=hair,parent=head,detail=2,scale=(.99,1,.63))
for k in range(-2,3):
    gem(.073,(k*.052,-.092,1.72+.018*(k%2)),(17,29,0),hair,head,scale=(.8,.71,1.18))

for k in range(-2,3):
    gem(.092,(k*.049,-.156,1.513+.011*abs(k)),(0,k*7,0),hair,head,scale=(.68,.78,1.4))
