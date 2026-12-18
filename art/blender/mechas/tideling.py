from ironkit import *
from mathutils import Vector
from math import sin, cos, pi

def strut(p, q, r, m, j, tip=None, n=8):
    d = Vector(q) - Vector(p)
    o = cyl(r, d.length, (Vector(p)+Vector(q))/2, mat=m, parent=j, r2=tip, sides=n)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

def shell(j, rings, m, n=12):
    # Elliptical plate sections, swept forward from the spine.
    o = cyl(1, 1, mat=m, parent=j)
    mesh = o.data
    mesh.clear_geometry()
    v = [(x+w*sin(a), y-d*cos(a), z) for x,y,z,w,d in rings
         for a in [(i+.5)*2*pi/n for i in range(n)]]
    f = [(b+i,b+(i+1)%n,b+n+(i+1)%n,b+n+i)
         for b in range(0,len(v)-n,n) for i in range(n)]
    mesh.from_pydata(v, [], f+[tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
    mesh.materials.append(patina)
    for i in range(5,len(f),13):
        mesh.polygons[i].material_index = 1
    mesh.update()

blue, aqua, patina = map(metal, ('#24536a','#78a9a7','#476d69'))
iron, brass, light = metal('#202d34'), metal('#b08350'), glow('#22eafa')
body = joint('body',(0,0,.72))
head = joint('head',(0,0,1.18),body)
shell(body,[(0,0,.62,.19,.16),(0,0,.82,.34,.29),(0,0,1.07,.39,.34),(0,0,1.22,.31,.28)],blue)
shell(head,[(0,0,1.18,.32,.29),(0,0,1.41,.33,.31),(0,0,1.57,.24,.23),(0,0,1.65,.10,.10)],aqua)
for z,r,m in [(.74,.30,iron),(.83,.35,brass),(1.16,.355,iron),(1.20,.34,brass),(1.65,.09,iron)]:
    cyl(r,.045,(0,0,z),mat=m,parent=head if z>1.18 else body,sides=12)
for x,y,z,r,j in [(0,-.29,1.414,.113,head),(-.235,-.19,1.32,.067,head),(.235,-.19,1.32,.067,head),(0,-.33,1.01,.054,body)]:
    p = Vector((x,y,z))
    d = Vector((x,y,.085)).normalized()
    for a,b,k,m in [(-.045,.035,1.28,iron),(.035,.055,1.1,brass),(.055,.065,.89,iron),(.065,.075,.70,light)]:
        strut(p+d*a,p+d*b,k*r,m,j,n=12)
    u = d.cross(Vector((0,0,1))).normalized()
    for i in range(4):
        t = pi/4+i*pi/2
        ball(.107*r,p+d*.057+r*(u*cos(t)+d.cross(u)*sin(t)),mat=iron,parent=j)
torus(.077,.015,(0,0,1.674),mat=brass,parent=head)
for i in range(-3,4):
    ball(.019,(.35*sin(i*.4),-.35*cos(i*.4),.84),mat=iron,parent=body)
for s,side in [(-1,'L'),(1,'R')]:
    for z,r,h,m in [(1.39,.062,.49,iron),(1.61,.077,.06,brass),(1.65,.048,.02,iron)]:
        cyl(r,h,(s*.254,.195,z),mat=m,parent=body)
    a = joint('arm'+side,(s*.35,0,1.16),body)
    ball(.16,(s*.405,0,1.17),mat=blue,parent=a,detail=2)
    strut((s*.44,0,1.17),(s*.56,0,1.17),.117,brass,a,.083)
    elbow = Vector((-.64,-.10,1.26) if s<0 else (.59,0,.87))
    strut((s*.43,0,1.17),elbow,.097,iron,a)
    d = Vector((-.28,-.69,.66) if s<0 else (.14,-.24,-.96)).normalized()
    for lo,hi,r,t,m in [(0,.09,.11,.11,brass),(.09,.37,.114,.15,blue),(.36,.41,.16,.16,brass),(.41,.47,.128,.128,iron),(.47,.48,.077,.077,light)]:
        strut(elbow+d*lo,elbow+d*hi,r,m,a,t)
    for k in (-1,1):
        p = elbow+d*.41+Vector((k*.104,0,0))
        q = p+d*.155+Vector((k*.05,0,0))
        strut(p,q,.049,aqua,a,.038)
        strut(q,q+d*.115-Vector((k*.076,0,0)),.044,brass,a,.006)
    # Pressure seals and the two longitudinal guard rails.
    for h,r,m in [(.12,.124,iron),(.15,.127,brass),(.325,.15,iron)]:
        strut(elbow+d*h,elbow+d*(h+.018),r,m,a,n=12)
    rail = d.cross(Vector((1,0,0))).normalized()
    for k in (-1,1):
        strut(elbow+d*.109+k*rail*.112,elbow+d*.36+k*rail*.144,.016,aqua,a,n=11)
    for i in range(4):
        t = i*pi/2
        ball(.017,(s*.557,.065*cos(t),1.17+.065*sin(t)),mat=iron,parent=a)
    for i in range(3):
        box((.103,.034,.025),(s*.181,-.282,1.055-i*.046),(0,0,s*32),iron,body,.006)
        cyl(.074,.023,(s*.254,.195,1.57-i*.05),mat=brass,parent=body)
    for i in range(6):
        t = .24+i*.462
        ball(.015,(s*.337*sin(t),-.337*cos(t),1.201),mat=iron,parent=head)
    x = s*.223
    leg = joint('leg'+side,(s*.17,0,.73))
    strut((s*.17,0,.73),(x,-.06,.39),.106,iron,leg)
    for k in (-1,1):
        strut((s*.164+k*.055,-.068,.73),(x+k*.055,-.111,.48),.023,brass,leg)
    torus(.085,.014,(x,-.216,.46),(90,0,0),aqua,leg)
    cyl(.128,.21,(x,-.075,.46),(90,0,0),brass,leg)
    cyl(.088,.05,(x,-.19,.46),(90,0,0),blue,leg)
    cyl(.158,.31,(x,0,.275),mat=blue,parent=leg,r2=.121)
    cyl(.163,.047,(x,0,.164),mat=brass,parent=leg)
    box((.313,.46,.14),(x,-.083,.07),mat=iron,parent=leg,bevel=.035)
    for k in (-1,1):
        box((.14,.26,.12),(x+k*.073,-.19,.114),(12,0,0),aqua,leg,.026)
