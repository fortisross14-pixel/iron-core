# Bram's workshop — north-light roof, twin furnaces and a geared hoist.
from ironkit import *
from math import pi, sin, cos
wall, stone = matte('#5b4a3a'), matte('#514942')
roof, iron, steel, rust, brass = map(metal, ('#3b3b44','#26262c','#65656b','#99482b','#ca8b39'))
fire, sky = glow('#ff781c',3), glow('#76a3af',.52)
box((6.52,5.25,3.04),(0,.189,1.52),mat=wall)
box((6.73,5.43,.48),(0,.189,.24),mat=stone,bevel=.055)
for i in range(3):
    y = -1.69+i*1.84
    wedge((6.65,1.84,1.03),(0,y,3.54),(0,0,180),wall)
    box((6.87,2.1,.12),(0,y,3.62),(-29,0,0),roof)
    for k in range(-5,6):
        box((.061,2.10,.079),(k*.664,y,3.704),(-29,0,0),steel,bevel=.015)
        box((.528,.095,.663),(k*.572,y-.924,3.573),mat=sky)
    for x in (-2.29,0,2.29):
        box((1.094,.105,.704),(x,y-.978,3.573),mat=iron)
        for h in range(4):
            box((1.051,.117,.078),(x,y-1.042,3.35+h*.153),(-20,0,0),steel)
    for z in (3.16,4.028):
        box((6.85,.155,.16),(0,y-.95,z),mat=iron)
    for s in (-1,1):
        box((.17,2.11,.168),(s*3.37,y,3.63),(-29,0,0),rust)
        box((.185,.19,3.12),(s*3.267,y-.63,1.56),mat=iron)
        box((.123,1.28,1.58),(s*3.27,y+.225,1.677),mat=iron)
        for j in range(4):
            box((.085,1.056,.247),(s*3.323,y+.225,1.17+j*.337),mat=fire)
for s in (-1,1):
    for x in (s*1.32,s*3.16):
        box((.25,.29,3.14),(x,-2.504,1.57),mat=iron)
        for z in (.421,2.717):
            box((.32,.33,.25),(x,-2.506,z),mat=steel)
            cyl(.065,.07,(x,-2.69,z),(90,0,0),brass,sides=6)
    box((1.35,.18,1.54),(s*2.235,-2.467,1.62),mat=iron)
    for j in range(5):
        box((.192,.09,1.224),(s*2.235+(j-2)*.238,-2.553,1.62),mat=fire)
    box((1.43,.18,.092),(s*2.235,-2.584,1.62),mat=steel)
    box((1.15,.17,2.63),(s*.59,-2.512,1.315),mat=roof)
    for j in range(8):
        box((1.114,.078,.065),(s*.59,-2.63,.19+j*.318),mat=steel)
    box((.086,.099,2.55),(s*.085,-2.666,1.29),mat=rust)
    box((.135,.14,.386),(s*.235,-2.721,1.165),mat=brass,bevel=.028)
box((3.29,.69,.19),(0,-2.636,2.783),(8,0,0),iron,bevel=.039)
for x,h in [(1.81,5.53),(2.63,4.94)]:
    cyl(.385,h-3,(x,1.54,(h+3)/2),mat=rust,r2=.278,sides=12)
    for z,r,m in [(4.08,.389,iron),(h-.43,.34,steel),(h-.255,.314,fire),(h-.12,.345,iron),(h,.376,steel),(h+.071,.246,iron)]:
        cyl(r,.129,(x,1.54,z),mat=m,sides=12)
    cyl(.113,1.77,(x,.74,4.21),(90,0,0),brass)
    cyl(.113,.823,(x,-.146,3.808),mat=brass)
    ball(.139,(x,-.146,4.21),mat=iron)
for i in range(12):
    a = i*pi/6
    box((.13,.155,.175),(.48*sin(a),-2.815,3.47+.48*cos(a)),(0,30*i,0),brass)
    if i%2 == 0:
        box((.082,.116,.422),(.22*sin(a),-2.815,3.47+.22*cos(a)),(0,30*i,0),rust)
torus(.405,.083,(0,-2.815,3.47),(90,0,0),brass)
cyl(.179,.294,(0,-2.791,3.47),(90,0,0),iron)
cyl(.105,.05,(0,-2.955,3.47),(90,0,0),fire)
# Exhaust fans sunk into the left roof slope.
for x in (-2.55,-1.24):
    box((1.21,1.24,.34),(x,-.173,3.724),mat=iron,bevel=.052)
    cyl(.536,.12,(x,-.173,3.93),mat=rust,sides=16)
    cyl(.468,.07,(x,-.173,3.99),mat=iron,sides=16)
    for i in range(8):
        a = i*pi/4
        box((.153,.299,.054),(x+.269*sin(a),-.173+.269*cos(a),4.044),(0,18,-45*i),steel)
    cyl(.14,.14,(x,-.173,4.061),mat=brass)

# Stack catwalks with guard rails. Keep clear of the feed lines.
for x,h in [(1.81,5.53),(2.63,4.94)]:
    z = h-.78
    box((.806,.826,.079),(x,1.54,z),mat=iron,bevel=.027)
    for height in (.163,.324):
        torus(.394,.021,(x,1.54,z+height),mat=brass)
    for k in range(8):
        a = k*pi/4+pi/8
        cyl(.021,.343,(x+.394*sin(a),1.54+.394*cos(a),z+.17),mat=steel)
for x in (-2.55,-1.24):
    for r in (.261,.471):
        torus(r,.025,(x,-.173,4.133),mat=iron)
    for i in range(8):
        a = i*pi/4
        box((.028,.407,.029),(x+.265*sin(a),-.173+.265*cos(a),4.14),(0,0,-45*i),iron)
# Diagonal door struts, locking hubs and guards.
for s in (-1,1):
    for k in (-1,1):
        box((.109,.103,1.412),(s*.602,-2.726,1.28+k*.595),(0,s*k*34,0),rust,bevel=.021)
        cyl(.186,.125,(s*.997,-2.752,1.28+k*1.152),(90,0,0),iron,sides=12)
        cyl(.107,.154,(s*.997,-2.789,1.28+k*1.152),(90,0,0),brass)
        for i in range(3):
            ball(.043,(s*(.36+i*.236),-2.789,1.28+k*(.244+i*.349)),mat=steel)
        for x in (1.654,2.827):
            box((.119,.127,.651),(s*x,-2.643,1.629+k*.344),(0,s*k*24,0),iron)
    for i in range(3):
        y = -1.69+i*1.84
        for k in (-1,1):
            box((.135,.156,1.49),(s*3.405,y+.225,1.68),(k*48,0,0),rust,bevel=.021)
            for j in (-1,1):
                ball(.05,(s*3.47,y+.225+.492*j,1.68+k*j*.444),mat=brass)
# Workshop pressure beacon.
for z,r,h,m in [(4.13,.23,.144,iron),(4.25,.16,.12,brass),(4.39,.091,.21,steel),
                (4.525,.184,.097,iron),(4.685,.137,.234,fire),(4.83,.169,.073,brass),(4.903,.086,.086,iron)]:
    cyl(r,h,(0,-2.53,z),mat=m)
