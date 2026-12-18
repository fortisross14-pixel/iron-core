# Ironhaven home — a patched clay roof over a timber frame.
from ironkit import *
wall, wood, oak, stone = map(matte, ('#6d5a48','#342526','#915636','#514b48'))
tile = list(map(matte, ('#5a2f22','#81402b','#713827','#984d30')))
iron, copper, fire = metal('#35343a'), metal('#bc7341'), glow('#ff9c37',2.4)
box((4.52,4.32,2.68),(0,.14,1.34),mat=wall)
box((4.67,4.45,.42),(0,.14,.21),mat=stone,bevel=.055)
for s in (-1,1):
    wedge((4.32,2.26,1.57),(s*1.13,.14,3.465),(0,0,s*90),wall)
    box((2.98,4.89,.16),(s*1.215,.04,3.425),(0,s*35,0),wood)
    for i in range(6):
        for k in range(8):
            box((.51,.597,.089),(s*(.209+i*.402),-2.085+k*.607,4.255-i*.281),(0,s*35,0),tile[(i*i+k*7+i*k)%4],bevel=.022)
    box((3.01,.16,.19),(s*1.21,-2.385,3.46),(0,s*35,0),oak)
    for y in (-1.96,.12,2.22):
        box((.20,.21,2.71),(s*2.22,y,1.355),mat=wood)
        for z in (.45,2.34):
            box((.25,.24,.16),(s*2.22,y,z),mat=iron)
    for y in (-.94,1.16):
        box((.12,1.18,1.08),(s*2.27,y,1.53),mat=wood)
        for k in (-1,1):
            box((.07,.46,.86),(s*2.312,y+.267*k,1.53),mat=fire)
        box((.17,1.28,.08),(s*2.32,y,1.55),mat=wood)
    cyl(.077,2.48,(s*2.385,-1.91,1.39),mat=copper)
    cyl(.075,4.76,(s*2.408,0,2.542),(90,0,0),iron)
    for z in (.47,1.89,2.495):
        cyl(.096,.095,(s*2.385,-1.91,z),mat=iron)
    x = s*1.46
    box((1.05,.17,1.27),(x,-2.045,1.52),mat=wood)
    for k in (-1,1):
        for h in (-1,1):
            box((.388,.055,.477),(x+k*.23,-2.126,1.52+h*.276),mat=fire)
    for z in (.88,2.17):
        box((1.19,.30,.12),(x,-2.12,z),mat=oak,bevel=.018)
    box((.16,.24,2.49),(s*.653,-2.083,1.245),mat=wood)
    box((.17,.16,1.21),(s*.59,-2.085,3.115),mat=wood)
box((.26,4.96,.20),(0,.01,4.334),mat=iron,bevel=.044)
box((4.59,.23,.17),(0,-2.046,2.59),mat=wood)
for r,y,m in [(.478,-2.125,wood),(.397,-2.18,copper),(.331,-2.237,fire)]:
    cyl(r,.095,(0,y,3.235),(90,0,0),m,sides=12)
for angle in (0,90):
    box((.069,.082,.73),(0,-2.303,3.235),(0,angle,0),iron)
for k in range(6):
    box((.181,.135,2.1),((k-2.5)*.19,-2.12,1.176),mat=oak if k%2 else tile[2])
for z in (.61,1.74):
    box((1.15,.062,.107),(0,-2.213,z),mat=iron)
    for x in (-.49,.49):
        ball(.039,(x,-2.253,z),mat=copper)
torus(.086,.022,(.34,-2.254,1.19),(90,0,0),copper)
box((1.76,.72,.13),(0,-2.127,2.373),(13,0,0),iron,bevel=.025)
box((1.62,.47,.153),(0,-2.246,.0765),mat=stone,bevel=.035)
for i in range(9):
    box((.55,.61,.167),(1.29,.81,3.35+i*.17),mat=tile[1+i%2],bevel=.014)
for z,w,m in [(3.83,.61,iron),(4.62,.61,iron),(4.81,.72,stone),(4.91,.45,wood)]:
    box((w,w,.113),(1.29,.81,z),mat=m)
# Porch lamps and slate ridge caps.
for s in (-1,1):
    box((.26,.14,.079),(s*.763,-2.179,1.948),mat=iron)
    cyl(.096,.241,(s*.82,-2.219,1.795),mat=fire,sides=6)
    for z in (1.666,1.926):
        cyl(.132,.063,(s*.82,-2.219,z),mat=copper,sides=6)
for i in range(7):
    box((.303,.104,.222),(0,-2.313+i*.77,4.334),mat=tile[1],bevel=.033)

# Cross gables, lintel pins and window herb troughs.
green, sage = matte('#465332'), matte('#838841')
for s in (-1,1):
    x = s*1.63
    box((1.12,1.03,.86),(x,-.61,3.42),mat=wall)
    for k in (-1,1):
        wedge((1.12,.515,.38),(x,-.61+k*.2575,4.04),(0,0,90+90*k),wood)
        box((1.59,.82,.112),(s*1.493,-.61+k*.313,4.049),(-k*36,0,0),tile[2],bevel=.018)
        box((.091,.818,.126),(s*2.299,-.61+k*.313,4.024),(-k*36,0,0),oak)
        for h in (-1,1):
            box((.058,.31,.249),(s*2.255,-.61+k*.19,3.49+h*.154),mat=fire)
    box((.091,.862,.734),(s*2.197,-.61,3.49),mat=wood)
    box((.236,1.06,.096),(s*2.22,-.61,3.117),mat=copper,bevel=.015)
    box((1.08,.358,.223),(s*1.46,-2.226,.734),mat=wood,bevel=.027)
    for k in (-1,1):
        box((.071,.38,.235),(s*1.46+k*.394,-2.226,.734),mat=copper)
    for i in range(9):
        gem(.132,(s*1.46+(i-4)*.104,-2.35,.907),(32,(-1)**i*42,0),green if i%3 else sage,scale=(.485,.3,1.32))
    for i in (-1,0,1):
        ball(.052,(s*1.46+i*.283,-2.385,.981),mat=tile[3])
    for i in range(6):
        ball(.039,(s*(.218+i*.4),-2.469,4.165-i*.28),mat=iron)
    for i in range(7):
        box((.122,.162,.29),(s*2.233,-1.68+i*.583,2.484),(0,-s*36,0),oak)
    for i in range(9):
        box((.173,.477,.367),(s*2.294,-1.854+i*.498,.206),mat=wall if i%3 else stone,bevel=.035)
        box((.498,.15,.367),((i-4)*.507,s*2.212+.14,.206),mat=stone if i%2 else wall,bevel=.033)
for i in (-1,1):
    cyl(.114,.276,(1.29+i*.135,.81,5.007),mat=iron,sides=12)
    for k in (-1,1):
        box((.052,.052,.345),(1.29+i*.248,.81+k*.248,5.043),mat=iron)
box((.75,.75,.109),(1.29,.81,5.228),mat=copper,bevel=.028)
