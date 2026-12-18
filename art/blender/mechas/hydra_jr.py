# HydraJr — water Sustain, uncommon. A two-headed serpentine frame, both heads on long flexible necks rising from a central body. Each head has its own personality of helmet design. Eight short clawed feet.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#24517a','#75adb3','#c5d9d1'))
dark, light = metal('#282932'), glow('#40eaff')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

body = joint('body',(0,0,.41))
ball(.417,(0,0,.409),mat=plate,parent=body,scale=(1,1.51,.771),detail=2)
for s,side in [(-1,'L'),(1,'R')]:
    for i in range(4):
        y = -.37+i*.239
        l = joint('leg'+side+str(i),(s*.22,y,.391))
        link(l,(s*.22,y,.391),(s*.524,y,.062),.098,trim,.048)
        for k in (-1,1):
            cone(.048,.177,(s*.536,y+k*.046,.058),(0,s*61,0),edge,l)
    p = (s*.14,-.21,.61)
    j = joint('head'+side,p,body)
    for k in range(7):
        q = (s*(.21+.043*k),-.329+.083*sin(k),.689+k*(.106+s*.017))
        link(j,p,q,.119,trim)
        ball(.127,q,mat=plate,parent=j)
        p = q
    box((.347,.501,.244),(p[0],-.48,p[2]),mat=trim if s>0 else plate,parent=j,bevel=.061)
    for k in (-1,1):
        ball(.046,(p[0]+k*.084,-.724,p[2]),mat=light,parent=j)
        cone(.054,.237,(p[0]+k*.104,-.388,p[2]+.192),(-29,0,0),edge,j)
