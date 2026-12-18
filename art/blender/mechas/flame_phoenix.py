# FlamePhoenix — fire Skirmisher, rare. An avian frame with wide flame-feather wings outstretched, body covered in overlapping fire-plumed armor. Long crested head. Burning corona around the silhouette.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#b34425','#473533','#ed8531'))
dark, light = metal('#282932'), glow('#ff601b')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

body = joint('body',(0,0,.58))
head = joint('head',(0,-.115,.893),body)
ball(.337,(0,.082,.668),mat=plate,parent=body,scale=(1,1.11,1.24),detail=2)
ball(.305,(0,-.094,1.01),mat=trim,parent=head,detail=2)
cone(.104,.266,(0,-.417,.932),(105,0,0),edge,head)
for s,side in [(-1,'L'),(1,'R')]:
    for y,r,m in [(-.32,.157,plate),(-.373,.127,dark),(-.403,.089,light)]:
        cyl(r,.067,(s*.146,y,1.078),(80,0,s*13),m,head,sides=12)
    link(head,(s*.14,-.107,1.204),(s*.347,.015,1.455),.081,plate,.006)
    a = joint('arm'+side,(s*.229,0,.817),body)
    link(a,(s*.213,0,.826),(s*.717,.07,1.088),.104,trim,.055)
    for k in range(7):
        t = k/6
        p = (s*(.272+.399*t),.057,.832+t*.225)
        q = (s*(.68+.68*t),.27+t*.14,.334+.95*t)
        link(a,p,q,0.087,plate if k%2 else trim,.009)
        link(a,p,(q[0],q[1]-.05,q[2]),.026,light,.005)
    l = joint('leg'+side,(s*.141,0,.441))
    link(l,(s*.141,0,.434),(s*.188,-.078,.119),.096,dark,.068)
    for k in (-1,0,1):
        link(l,(s*.188,-.078,.119),(s*.188+k*.095,-.272,.017),.05,edge,.009)
    for k in range(3):
        gem(.143,(s*.117,-.235,.475+k*.113),(0,s*28,0),edge if k==1 else trim,body,scale=(.8,.39,1))
for i in range(5):
    gem(.197,(0,-.122+i*.071,1.331),(i*-14,0,0),edge if i%2 else light,head,scale=(.317,.466,1.57))
for k in range(-2,3):
    link(body,(0,.219,.501),(k*.197,1.06,.12+.084*abs(k)),.133,plate if k%2 else light,.004)
