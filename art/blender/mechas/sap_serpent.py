# SapSerpent — bio Sustain, uncommon. A serpent-frame with bark-textured armor and oozing sap-glow from joints. Long sinuous body. Fanged hood-head. Drips amber.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#476737','#695135','#93b850'))
dark, light = metal('#282932'), glow('#a6ff38')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

body = joint('body',(0,0,.202))
p = (.59,0,.18)
for k in range(1,26):
    t = k*.351
    r = .59-.013*k
    q = (r*cos(t),r*sin(t),.18+.018*k)
    link(body,p,q,.146+.002*k,plate if k%3 else trim)
    ball(.146+.002*k,q,mat=plate,parent=body)
    gem(.083,(q[0],q[1],q[2]+.148),(0,0,k*20),edge if k%3 else light,body,scale=(1,1,1.45))
    p = q
for k in range(7):
    q = (-.196+.28*sin(k*.39),.15-.062*k,.684+k*.126)
    link(body,p,q,.188,trim,.16)
    ball(.209,q,mat=plate,parent=body,scale=(1,1,.69))
    p = q
head = joint('head',p,body)
for s in (-1,1):
    for k in range(5):
        link(head,p,(p[0]+s*(.207+.063*k),-.099,1.059+k*.124),.083,edge if k%2 else plate,.058)
ball(.293,(p[0],-.379,1.489),mat=trim,parent=head,scale=(1,1.44,.798),detail=2)
for s in (-1,1):
    box((.147,.064,.062),(p[0]+s*.137,-.707,1.558),(0,-s*21,s*25),light,head)
    cone(.049,.24,(p[0]+s*.124,-.658,1.298),(182,0,0),edge,head)
    cyl(.089,.089,(p[0]+s*.135,-.69,1.592),(62,0,s*19),dark,head)
    cyl(.061,.054,(p[0]+s*.145,-.743,1.627),(62,0,s*19),light,head)
for i in range(7):
    gem(.057,(.21*sin(i),-.309,.691+i*.113),mat=glow('#ffac2a'),parent=body,scale=(.63,.67,1.55))
