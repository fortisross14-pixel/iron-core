# Yggdra — bio Boss, legendary. A vast ancient tree-mecha, body part-trunk part-warrior. Walking slowly. Branches sprouting from the back, roots dragging behind. Speaks in growths.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#476737','#695135','#93b850'))
dark, light = metal('#282932'), glow('#a6ff38')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

w = 0.502
body = joint('body',(0,0,.72))
head = joint('head',(0,-.09,1.319),body)
cyl(w*.58,.39,(0,0,.738),mat=dark,parent=body,r2=w*.73)
for h in (.635,.75):
    cyl(w*.63,.049,(0,0,h),mat=trim,parent=body)
ball(w,(0,0,1.007),mat=plate,parent=body,detail=2,scale=(1,.85,1))
for r,m,y in [(.14,dark,.69),(.112,edge,.76),(.076,light,.82)]:
    cyl(r,.079,(0,-w*y,1.021),(90,0,0),m,body,sides=10)
ball(.247,(0,-.11,1.439),mat=trim,parent=head,detail=2)
box((.369,.097,.123),(0,-.281,1.455),(0,0,0),dark,head,.028)
ball(.046,(.094,-.334,1.459),mat=light,parent=head,mirror=True)
for k in range(12):
    t = k*pi/6
    p = (.453*sin(t),.453*cos(t),.184)
    link(body,(.136*sin(t),.136*cos(t),.771),p,.083,trim,.061)
    link(body,p,(.753*sin(t+.22),.753*cos(t+.22),.02),.063,plate,.007)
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
    p = (s*.485,.147,1.708)
    link(body,(s*.207,0,1.104),p,.101,trim,.072)
    for k in range(5):
        q = (s*(.29+.139*k),.161,2.068-.05*k+.121*sin(k))
        link(body,p,q,.041,trim,.018)
        for t in (-1,1):
            gem(.144,(q[0]+t*.077,q[1],q[2]+.067),(0,t*52,0),edge if k%2 else plate,body,scale=(.5,.33,1.21))
    a = joint('arm'+side,(s*w,0,1.162),body)
    elbow = (s*(w+.184),-.04,0.739)
    hand = (s*(w+.133),-0.24,0.25)
    link(a,(s*w,0,1.16),elbow,0.099,dark)
    ball(.17,(s*(w+.049),0,1.165),mat=plate,parent=a,detail=2)
    ball(.104,elbow,mat=trim,parent=a)
    link(a,elbow,hand,.101,trim,.147)
    box((.245,.249,.232),hand,mat=dark,parent=a,bevel=.031)
    for k in (-1,0,1):
        box((.058,.063,.123),(hand[0]+k*.065,hand[1]-.117,hand[2]),mat=plate,parent=a,bevel=.011)
    for k in range(3):
        link(a,hand,(hand[0]+(k-1)*.151,-.383,.049),.043,trim,.008)
