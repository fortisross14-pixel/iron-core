# FeralGrub — bio Abandoned, common. An abandoned junkyard bio-frame, half-rotted, vines and fungal growths overrunning the armor. Hunched, snarling, wild-eyed. Forgotten and feral.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#476737','#695135','#93b850'))
dark, light = metal('#282932'), glow('#a6ff38')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

body = joint('body',(0,0,.52))
head = joint('head',(0,-.37,.66),body)
for k in range(5):
    y = .62-k*.197
    r = [.26,.385,.436,.413,.34][k]
    cyl(r,.237,(0,y,.55),(90,0,0),dark,body,sides=12)
    cyl(r+.018,.166,(0,y,.56),(90,0,0),plate if k%2 else trim,body,r2=r+.04,sides=12)
    for s in (-1,1):
        link(body,(s*r*.48,y,.55+r*.85),(s*r*.66,y,.55+r+.108),.056,edge,.004)
ball(.331,(0,-.552,.592),mat=plate,parent=head,scale=(1,1.28,1),detail=2)
box((.398,.159,.182),(0,-.823,.469),mat=dark,parent=head,bevel=.052)
for k in range(-3,4):
    cone(.027,.124,(k*.049,-.912,.524),(180,0,0),edge,head)
for s,side in [(-1,'L'),(1,'R')]:
    link(head,(s*.13,-.686,.796),(s*.278,-.818,1.19),.042,dark,.015)
    for y,r,m in [(-.843,.096,dark),(-.881,.071,trim),(-.906,.046,light)]:
        cyl(r,.053,(s*.158,y,.657),(71,0,s*21),m,head)
    for k in range(3):
        y = .47-.311*k
        l = joint('leg'+side+str(k),(s*.254,y,.542))
        p = (s*(.535+.064*k),y+.18-.135*k,.475)
        link(l,(s*.238,y,.572),p,.081,dark)
        ball(.103,p,mat=trim,parent=l)
        link(l,p,(s*(.739+.035*k),y+.29-.225*k,.002),.096,plate,.011)
    a = joint('arm'+side,(s*.272,-.346,.658),body)
    x = s*.56
    ball(.149,(s*.349,-.423,.637),mat=trim,parent=a,detail=2)
    link(a,(s*.33,-.391,.659),(x,-.711,.46),.081,dark)
    link(a,(x,-.709,.46),(x,-1.113,.321),.119,plate,.164)
    for k in range(3):
        cyl(.144+k*.012,.039,(x,-.807-k*.133,.427-k*.045),(109,0,0),trim,a)
    for k in (-1,1):
        p = (x+k*.137,-1.328,.248)
        link(a,(x+k*.071,-1.081,.342),p,.08,trim,.047)
        link(a,p,(x+k*.041,-1.501,.109),.051,plate,.002)
    for k in range(4):
        ball(.069,(s*.31,.108*k,.893-.032*k),mat=plate,parent=body,scale=(1,1,.62))
