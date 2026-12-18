# Worldfire — fire Mythic, god. A fire god-frame, body wreathed in eternal flame, no clear seams between armor and burning. Faceless inferno-helm. Spontaneous existence — nobody built this.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#b34425','#473533','#ed8531'))
dark, light = metal('#282932'), glow('#ff601b')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

w = 0.408
body = joint('body',(0,0,.72))
head = joint('head',(0,-.09,1.2719999999999998),body)
cyl(w*.58,.39,(0,0,.738),mat=dark,parent=body,r2=w*.73)
for h in (.635,.75):
    cyl(w*.63,.049,(0,0,h),mat=trim,parent=body)
box((w*1.95,w*1.47,.464),(0,0,1.021),mat=plate,parent=body,bevel=.079)
for r,m,y in [(.14,dark,.69),(.112,edge,.76),(.076,light,.82)]:
    cyl(r,.079,(0,-w*y,1.021),(90,0,0),m,body,sides=10)
box((.411,.369,.346),(0,-.11,1.392),mat=trim,parent=head,bevel=.062)
box((.369,.097,.123),(0,-.281,1.408),(0,0,0),dark,head,.028)
box((.294,.027,.041),(0,-.335,1.418),mat=light,parent=head)
box((.591,.145,.358),(0,-w*.729,1.011),mat=dark,parent=body,bevel=.051)
for i in range(-3,4):
    box((.048,.045,.231),(i*.074,-w*.729-.084,1.022),mat=light,parent=body)
for k in range(-4,5):
    link(body,(k*.082,.179,1.203),(k*.143,.481,.262+.054*abs(k)),.054,light if k%2 else plate,.078)
for s,side in [(-1,'L'),(1,'R')]:
    x = s*w*.6
    l = joint('leg'+side,(x,0,.71))
    y = s*.061
    link(l,(x,0,.725),(x*1.21,y-.066,.387),0.121,trim)
    ball(.113,(x*1.21,y-.066,.39),mat=dark,parent=l)
    cyl(.074,.049,(x*1.21,y-.156,.39),(90,0,0),edge,l)
    link(l,(x*1.21,y-.034,.371),(x*1.31,y,.099),.127,plate,.152)
    box((0.289,.394,.155),(x*1.31,y-.074,.0775),mat=dark,parent=l,bevel=.034)
    box((0.267,.22,.101),(x*1.31,y-.137,.135),(13,0,0),trim,l,.022)
    for i in range(6):
        gem(.289,(s*(.07+i*.088),-.023,1.642-.065*i),(0,s*(i*7),0),light if i%2 else plate,head,scale=(.393,.616,1.29))
    a = joint('arm'+side,(s*w,0,1.162),body)
    elbow = (s*(w+.184),-.04,0.864)
    hand = (s*(w+.133),-0.51,0.89)
    link(a,(s*w,0,1.16),elbow,0.099,dark)
    box((.293,.375,.258),(s*(w+.073),0,1.18),(0,s*17,0),plate,a,.052)
    ball(.104,elbow,mat=trim,parent=a)
    link(a,elbow,hand,.101,trim,.147)
    box((.245,.249,.232),hand,mat=dark,parent=a,bevel=.031)
    for k in (-1,0,1):
        box((.058,.063,.123),(hand[0]+k*.065,hand[1]-.117,hand[2]),mat=plate,parent=a,bevel=.011)
    for i in range(4):
        cone(.057,.312,(hand[0]+.084*sin(i*1.57),-.536+.081*cos(i*1.57),1.115),mat=light,parent=a)
