from ironkit import *

shell = metal('#343941')
rim = metal('#8a6e48')
light = glow('#ffa020', 4)
for side in (-1, 1):
    z = .2 + side*.013
    cyl(.197, .046, (0, 0, z+side*.028), mat=rim, sides=16)
    cyl(.194 if side>0 else .156, .087, (0, 0, z+side*.09),
        mat=shell, r2=.156 if side>0 else .194, sides=16)
    cyl(.155 if side>0 else .064, .054, (0, 0, z+side*.16),
        mat=shell, r2=.064 if side>0 else .155, sides=12)
cyl(.188, .03, (0, 0, .2), mat=light, sides=16)
cyl(.065,.044,(0,-.178,.2),(90,0,0),shell,sides=12)
cyl(.049,.045,(0,-.194,.2),(90,0,0),rim,sides=12)
ball(.036,(0,-.221,.2),mat=light)
