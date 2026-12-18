from ironkit import *
from math import sin, cos, pi
iron, steel, rust = map(metal, ('#332e2c','#646166','#914727'))
wood, bark, rock = map(matte, ('#94633c','#432f26','#564f4d'))
from mathutils import Vector
from math import sin, cos, pi

def strut(p, q, r, m, j, tip=None, n=8):
    d = Vector(q) - Vector(p)
    o = cyl(r, d.length, (Vector(p)+Vector(q))/2, mat=m, parent=j, r2=tip, sides=n)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

p = (0,0,0)
for k in range(5):
    q = (.126*sin(4*k),.086*cos(4*k),.52*(k+1))
    strut(p,q,.237-.039*k,bark,None,.198-.039*k)
    p = q
for i in range(7):
    t = i*2.4
    x,y = sin(t),cos(t)
    strut((0,0,.285),(x*.528,y*.528,.057),.153,bark,None,.028)
    p = (0,0,1.03+i*.18)
    q = (.538*x,.538*y,p[2]+.445)
    strut(p,q,.114,bark,None,.067)
    for s in (-1,1):
        tip = (.812*x+s*.203*y,.812*y-s*.203*x,q[2]+.409+s*.154)
        strut(q,tip,.072,bark,None,.008)
        ball(.396,tip,mat=matte("#4b522d" if s>0 else "#323e24"),scale=(1.3,1,.74))
