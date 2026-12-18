from ironkit import *

iron, steel, rust = map(metal, ('#33353c','#68686e','#805030'))
for x in (-.551,.551):
    for y in (-.237,.237):
        box((.07,.07,1.8),(x,y,.9),mat=steel,bevel=.01)
        box((.12,.11,.033),(x,y,.017),mat=iron)
    for z in (.19,.74,1.29):
        box((.065,.526,.061),(x,0,z),mat=rust)
    box((.045,.051,1.41),(x,.226,.905),(16,0,0),iron)
for z in (.16,.71,1.26,1.73):
    box((1.13,.525,.068),(0,0,z),mat=iron,bevel=.012)
    box((1.13,.039,.042),(0,-.27,z+.014),mat=steel)
for x,z,color in [(-.28,.21,'#d88b33'),(.27,.21,'#5d989b'),(-.14,.76,'#a4a860'),(.21,1.31,'#bb6632')]:
    cyl(.135,.05,(x,-.016,z+.025),mat=steel)
    ball(.132,(x,-.016,z+.146),mat=iron,detail=2)
    cyl(.13,.022,(x,-.016,z+.146),mat=glow(color,.7))
    cyl(.048,.04,(x,-.127,z+.151),(90,0,0),iron)
    ball(.029,(x,-.151,z+.15),mat=glow(color,.85))
