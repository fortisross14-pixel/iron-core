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

# Layered boots, articulated gloves and collar.
import bpy
trim, hide, hair = metal('#ffb000'), matte('#332427'), matte('#392827')
for s, side in ((-1,'L'),(1,'R')):
    hand, boot = (bpy.data.objects[p+side] for p in ('arm','leg'))
    x, t = s*0.34, s*0.16
    cyl(.105,.22,(t,0,.215),mat=hide,parent=boot,r2=.114)
    for z in (.16,.31):
        cyl(.118,.034,(t,0,z),mat=IRON,parent=boot)
    box((.192,.164,.094),(t,-.133,.102),mat=hide,parent=boot,bevel=.029)
    box((.132,.061,.125),(t,-.079,.405),mat=COAT,parent=boot,bevel=.026)
    ball(.09,(x,-.022,.867),mat=hide,parent=hand,detail=2,scale=(.92,1,1.16))
    for k in (-1,0,1):
        box((.038,.059,.078),(x+k*.041,-.082,.845),mat=hide,parent=hand,bevel=.011)
    ball(.045,(x-s*.066,-.066,.888),mat=hide,parent=hand)
    cyl(.105,.169,(x,0,1.056),mat=hide,parent=hand,r2=.098)
    for z in (.996,1.118):
        cyl(.109,.024,(x,0,z),mat=trim,parent=hand)
    box((.073,.039,.125),(x,-.097,1.058),mat=IRON,parent=hand,bevel=.012)
    ball(.151,(x*.94,0,1.342),mat=IRON,parent=hand,detail=2,scale=(1,1.11,.62))
    cyl(.026,.031,(x*.94,-.153,1.344),(90,0,0),trim,hand)
    box((.093,.212,.129),(s*.113,0,1.412),(0,s*24,0),hide,body,.02)
    ball(.034,(s*.138,-0.015,1.588),mat=SKIN,parent=head)
    box((.127,.072,.088),(s*.143,-.205,.983),mat=hide,parent=body,bevel=.016)
    ball(.016,(s*.143,-.247,.983),mat=trim,parent=body)
    cyl(.056,.045,(s*.139,0,1.627),(0,90,0),hide,head)
ball(.166,(0,.012,1.693),mat=hair,parent=head,detail=2,scale=(.99,1,.63))
for k in range(-2,3):
    gem(.073,(k*.052,-.092,1.72+.018*(k%2)),(17,-32,0),hair,head,scale=(.8,.71,1.18))

for k in range(4):
    box((.027,.018,.009),(.08+k*.025,-.246,.759),mat=trim,parent=body)
box((.13,.067,.14),(-.092,-.166,1.208),mat=PATCH,parent=body,bevel=.02)
