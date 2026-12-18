# FungalKraken — bio Sustain, rare. A nightmare bio-frame with fungal tentacles erupting from the body, decomposer aesthetic. Multiple eyes on the central torso. Lives off the dead.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#476737','#695135','#93b850'))
dark, light = metal('#282932'), glow('#a6ff38')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

body = joint('body',(0,0,.69))
head = joint('head',(0,-.23,.83),body)
ball(.513,(0,0,.824),mat=plate,parent=body,scale=(1,1,1.22),detail=2)
for y,r,m in [(-.419,.33,trim),(-.53,.264,dark),(-.602,.181,light)]:
    cyl(r,.14,(0,y,.945),(90,0,0),m,head,sides=12)
for k in range(6):
    t = k*pi/3+.51
    p = (.32*sin(t),.32*cos(t),.714)
    a = joint('arm'+str(k),p,body)
    for j in range(6):
        r = .48+.132*j
        q = (r*sin(t+.112*j),r*cos(t+.112*j),.127+.047*(j-3.6)**2)
        link(a,p,q,.132-.012*j,plate if j%2 else trim,.12-.012*j)
        ball(.102-.009*j,q,mat=dark,parent=a)
        p = q
    ball(.176,p,mat=edge,parent=a,scale=(1,1,.52),detail=2)
    ball(.071,(.35*sin(t),-.416,1.154+.129*cos(t)),mat=light,parent=head)
for k in range(6):
    ball(.164,(.288*sin(k),.288*cos(k),1.325),mat=trim,parent=body,scale=(1,1,.468),detail=2)
