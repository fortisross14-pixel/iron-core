# IceArcher — ice Skirmisher, rare. A long-range frame with a crystalline bow in one hand, quiver of ice-arrows on the back. Lean refined silhouette. Hood of frost over the helmet.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#6297b6','#b4dce8','#e0f3fa'))
dark, light = metal('#282932'), glow('#6efaff')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

w = 0.261
body = joint('body',(0,0,.72))
head = joint('head',(0,-.09,1.282),body)
cyl(w*.58,.39,(0,0,.738),mat=dark,parent=body,r2=w*.73)
for h in (.635,.75):
    cyl(w*.63,.049,(0,0,h),mat=trim,parent=body)
box((w*1.95,w*1.47,.464),(0,0,1.021),mat=plate,parent=body,bevel=.079)
for r,m,y in [(.14,dark,.69),(.112,edge,.76),(.076,light,.82)]:
    cyl(r,.079,(0,-w*y,1.021),(90,0,0),m,body,sides=10)
box((.411,.369,.346),(0,-.11,1.402),mat=trim,parent=head,bevel=.062)
box((.369,.097,.123),(0,-.281,1.418),(0,0,0),dark,head,.028)
box((.294,.027,.041),(0,-.335,1.428),mat=light,parent=head)
for k in (-1,0,1):
    link(body,(.159,.097,.897),(.291+k*.072,.217,1.718),.021,edge)
    gem(.074,(.291+k*.072,.217,1.718),mat=trim,parent=body)
for s,side in [(-1,'L'),(1,'R')]:
    x = s*w*.6
    l = joint('leg'+side,(x,0,.71))
    y = s*.061
    link(l,(x,0,.725),(x*1.21,y-.066,.387),0.077,trim)
    ball(.113,(x*1.21,y-.066,.39),mat=dark,parent=l)
    cyl(.074,.049,(x*1.21,y-.156,.39),(90,0,0),edge,l)
    link(l,(x*1.21,y-.034,.371),(x*1.31,y,.099),.077,plate,.099)
    box((0.195,.394,.155),(x*1.31,y-.074,.0775),mat=dark,parent=l,bevel=.034)
    box((0.18,.22,.101),(x*1.31,y-.137,.135),(13,0,0),trim,l,.022)
    for k in range(3):
        gem(.189,(s*.193,.077+k*.088,1.372-k*.039),(-51,s*23,0),edge,head,scale=(.199,.622,1.708))
    a = joint('arm'+side,(s*w,0,1.162),body)
    elbow = (s*(w+.184),-.04,0.864)
    hand = (s*(w+.133),-0.51,0.89)
    link(a,(s*w,0,1.16),elbow,0.067,dark)
    box((.293,.375,.258),(s*(w+.073),0,1.18),(0,s*17,0),plate,a,.052)
    ball(.104,elbow,mat=trim,parent=a)
    link(a,elbow,hand,.066,trim,.089)
    box((.153,.172,.175),hand,mat=dark,parent=a,bevel=.031)
    for k in (-1,0,1):
        box((.058,.063,.123),(hand[0]+k*.065,hand[1]-.117,hand[2]),mat=plate,parent=a,bevel=.011)
    if s<0:
        for k in (-1,1):
            link(a,hand,(hand[0],-.31,.89+k*.597),.063,trim,.025)
            link(a,(hand[0],-.31,.89+k*.597),(hand[0],-.27,.89),.009,light)
import bpy
bow = bpy.data.objects['armL']
for k in (-1,1):
    link(bow,(-.394,-.514,.89),(-.773,-.601,.89+k*.337),.062,trim,.032)
    link(bow,(-.773,-.601,.89+k*.337),(-.394,-.31,.89+k*.597),.032,edge,.006)
link(bow,(-.763,-.611,.89),(-.143,-.387,.89),.017,light)
