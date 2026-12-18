# IcicleDrone — ice Support, common. A floating drone-frame with hanging icicle-spike weapons under the body. Single sensor-eye. Wings of frosted glass.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#6297b6','#b4dce8','#e0f3fa'))
dark, light = metal('#282932'), glow('#6efaff')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

body = joint('body',(0,0,.856))
head = joint('head',(0,0,1.114),body)
ball(.428,(0,0,1.026),mat=plate,parent=head,detail=2)
for r,y,m in [(.274,-.348,trim),(.215,-.416,dark),(.153,-.467,light)]:
    cyl(r,.091,(0,y,1.062),(90,0,0),m,head,sides=12)
for s,side in [(-1,'L'),(1,'R')]:
    a = joint('arm'+side,(s*.288,0,1.027),body)
    for k in range(5):
        gem(.39,(s*(.499+.028*k),0,1.384-.132*k),(0,s*(43+17*k),0),edge if k%2 else trim,a,scale=(.282,.23,1.481))
    l = joint('leg'+side,(s*.139,0,.822))
    for k in range(3):
        cone(.106,.703-k*.102,(s*(.058+k*.114),0,.494+.061*k),(180,0,0),trim,l)
for k in range(12):
    a = k*pi/6
    ball(.038,(.237*sin(a),-.434,1.062+.237*cos(a)),mat=plate,parent=head)
    gem(.122,(.367*sin(a),.369*cos(a),1.055),mat=trim,parent=head,scale=(.521,.521,1.927))
for z in (.811,1.29):
    torus(.326,.026,(0,0,z),mat=edge,parent=head)
