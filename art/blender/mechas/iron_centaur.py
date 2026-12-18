# IronCentaur — steel Skirmisher, rare. A four-legged combat frame with a humanoid upper torso on a quadruped lower body. Polished steel plates. Lance in one hand, shield in the other.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#606875','#a3a5a2','#e7ad30'))
dark, light = metal('#282932'), glow('#ffd23f')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

w = 0.379
body = joint('body',(0,0,.72))
head = joint('head',(0,-.09,1.287),body)
cyl(w*.58,.39,(0,0,.738),mat=dark,parent=body,r2=w*.73)
for h in (.635,.75):
    cyl(w*.63,.049,(0,0,h),mat=trim,parent=body)
box((w*1.95,w*1.47,.464),(0,0,1.021),mat=plate,parent=body,bevel=.079)
for r,m,y in [(.14,dark,.69),(.112,edge,.76),(.076,light,.82)]:
    cyl(r,.079,(0,-w*y,1.021),(90,0,0),m,body,sides=10)
box((.411,.369,.346),(0,-.11,1.407),mat=trim,parent=head,bevel=.062)
box((.369,.097,.123),(0,-.281,1.423),(0,0,0),dark,head,.028)
box((.294,.027,.041),(0,-.335,1.433),mat=light,parent=head)
ball(.346,(0,.445,.698),mat=plate,parent=body,detail=2,scale=(1,1.846,.961))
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
    rear = joint('legRear'+side,(x,.792,.736))
    link(rear,(x,.792,.736),(x*1.223,.937,.367),.124,trim)
    link(rear,(x*1.223,.937,.367),(x*1.323,.795,.067),.098,plate)
    box((.244,.316,.134),(x*1.323,.751,.067),mat=dark,parent=rear,bevel=.033)
    a = joint('arm'+side,(s*w,0,1.162),body)
    elbow = (s*(w+.184),-.04,0.864)
    hand = (s*(w+.133),-0.18,0.58)
    link(a,(s*w,0,1.16),elbow,0.099,dark)
    box((.293,.375,.258),(s*(w+.073),0,1.18),(0,s*17,0),plate,a,.052)
    ball(.104,elbow,mat=trim,parent=a)
    link(a,elbow,hand,.101,trim,.147)
    box((.245,.249,.232),hand,mat=dark,parent=a,bevel=.031)
    for k in (-1,0,1):
        box((.058,.063,.123),(hand[0]+k*.065,hand[1]-.117,hand[2]),mat=plate,parent=a,bevel=.011)
    if s < 0:
        x = hand[0]
        cyl(.037,.482,(x,-.29,.625),mat=dark,parent=a)
        box((.383,.084,.064),(x,-.29,.785),mat=edge,parent=a,bevel=.018)
        box((.142,.061,.754),(x,-.29,1.167),mat=trim,parent=a,bevel=.022)
        box((.031,.015,.731),(x,-.323,1.168),mat=light,parent=a)
        cone(.094,.228,(x,-.29,1.64),mat=trim,parent=a,sides=4)
    else:
        box((.452,.159,.657),(hand[0],-.367,.744),(0,7,0),plate,a,.049)
        for k in range(3):
            box((.396,.039,.088),(hand[0],-.45,.641+.132*k),(0,7,0),edge,a)
