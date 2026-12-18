from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
box((.96,.96,.96),(0,0,.48),mat=bark)
for i in range(5):
    x = (i-2)*.19
    box((.182,.989,.963),(x,0,.483),mat=wood)
    box((.99,.182,.941),(0,x,.471),mat=wood)
for s in (-1,1):
    box((.093,1.028,1.004),(s*.367,0,.502),mat=iron,bevel=.012)
    box((1.019,1.021,.094),(0,0,.48+s*.377),mat=iron,bevel=.01)
    box((.092,.032,.876),(0,s*.507,.49),(0,42,0),bark)
    for k in (-1,1):
        for z in (.106,.854):
            cyl(.025,.028,(s*.366,k*.517,z),(90,0,0),steel,sides=6)
for r,y,m in [(.211,-.529,iron),(.153,-.567,glow('#ffb000')),(.082,-.595,rust)]:
    cyl(r,.044,(0,y,.52),(90,0,0),m,sides=6)
box((.12,.994,.029),(0,0,.978),mat=glow('#ffa327'))
