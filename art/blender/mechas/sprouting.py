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

sage, moss, patina = map(metal, ('#989665','#495c32','#78663b'))
bark, leaf, sap = metal('#392f26'), matte('#8aba3c'), glow('#baff49')
body = joint('body',(0,0,.75))
head = joint('head',(0,-.14,1.12),body)
ball(.365,(0,.08,1.115),mat=bark,parent=body,detail=2,scale=(1,1.06,1.15))
shell(body,[(0,.12,.88,.32,.27),(0,.14,1.22,.396,.36),(0,.17,1.46,.29,.28),(0,.2,1.56,.14,.14)],moss)
shell(head,[(0,-.39,.93,.12,.12),(0,-.35,1.10,.23,.193),(0,-.27,1.31,.29,.25),(0,-.09,1.495,.22,.24),(0,.02,1.54,.10,.12)],sage)
for i in range(4):
    ball(.021,(0,-.518+i*.054,1.288+i*.059),mat=bark,parent=head)
for s,side in [(-1,'L'),(1,'R')]:
    for y,r,m in [(-.519,.092,bark),(-.55,.071,moss),(-.57,.05,sap)]:
        cyl(r,.041,(s*.096,y,1.135),(77,0,0),m,head,sides=10)
    strut((s*.19,-.29,1.205),(s*.276,-.29,1.205),.076,bark,head)
    for i in range(3):
        strut((s*(.04+i*.047),-.48,1.05),(s*(.042+i*.04),-.51,.92+.026*i),.018,moss,head,.006)
    a = joint('arm'+side,(s*.346,.016,1.19),body)
    ball(.155,(s*.39,0,1.19),mat=sage,parent=a,detail=2)
    strut((s*.41,0,1.19),(s*.553,0,1.19),.112,bark,a,.076)
    x = s*.565
    strut((s*.406,0,1.18),(x,-.07,.93),.075,bark,a)
    ball(.092,(x,-.07,.93),mat=patina,parent=a)
    strut((x,-.07,.92),(x,-.245,.635),.094,sage if s>0 else moss,a,.14)
    strut((x,-.22,.68),(x,-.28,.58),.137,bark,a,.086)
    for k in [-1,1]:
        strut((x+k*.053,-.265,.61),(x+k*.137,-.34,.462),.052,patina,a,.04)
        strut((x+k*.137,-.34,.462),(x+k*.052,-.385,.34),.04,bark,a,.005)
    x = s*.23
    l = joint('leg'+side,(x,0,.859))
    strut((x,0,.88),(x,-.15,.505),.127,moss,l,.09)
    strut((x-.12,-.15,.505),(x+.12,-.15,.505),.102,bark,l)
    for k in [-1,1]:
        strut((x+k*.055,-.148,.492),(x+k*.055,.025,.155),.04,patina,l)
    strut((x,-.09,.38),(x,.025,.155),.105,sage,l,.134)
    box((.267,.268,.14),(x,-.045,.109),mat=bark,parent=l,bevel=.03)
    for k in [-1,0,1]:
        box((.079,.245,.09),(x+k*.09,-.221,.064),(10,0,-k*8),sage,l,.014)
    # Hinged patella, telescoping tendons and clover at the hip.
    for r,offset,m in [(.084,.118,patina),(.059,.143,moss),(.027,.168,sage)]:
        strut((x+s*offset,-.15,.505),(x+s*(offset+.027),-.15,.505),r,m,l,n=10)
    for k in (-1,1):
        strut((x+k*.068,-.092,.823),(x+k*.068,-.21,.545),.023,patina,l)
        strut((s*.33,k*.052,1.24),(s*.31,k*.052,1.49),.034,patina,body)
    for i in range(3):
        gem(.075,(s*(.308+i*.04),-.065,.858-i*.034),(0,s*(56+i*15),0),leaf,l,scale=(.46,.27,1.4))
    x = s*.565
    torus(.12,.018,(x,-.234,.657),(149,0,0),patina,a)
    for i in range(3):
        t = 2*pi*i/3
        ball(.019,(s*.542,.078*cos(t),1.19+.078*sin(t)),mat=sage,parent=a)
        ball(.032,(x+(i-1)*.094,-.301,.576-.045*abs(i-1)),mat=moss,parent=a)
        y,z = -.096-i*.031,.878-i*.051
        strut((x,y,z),(x,y-.012,z-.02),.108+i*.009,bark,a)
        strut((s*.31,.052,1.396+i*.036),(s*.31,.052,1.417+i*.036),.046,sage,body,n=12)
    for i in range(4):
        ball(.066,(s*(.29+i*.038),-.032,1.308+.021*sin(i*2)),mat=moss,parent=a,detail=2,scale=(1,.94,.73))
        ball(.014,(s*(.128+i*.021),-.473+i*.055,1.27+i*.054),mat=patina,parent=head)
    seam = [(s*.13,-.47,1.24),(s*.174,-.423,1.321),(s*.189,-.26,1.449),(s*.106,-.082,1.512)]
    for p,q in zip(seam,seam[1:]):
        strut(p,q,.012,bark,head)
    for i in range(11):
        gem(.059,(s*(.26+i*.02),-.084,1.315+.032*sin(i*2)),(20,s*(i*13-42),0),leaf if i%3==0 else moss,a,scale=(.46,.27,1.35))
for x,y,z,h,j in [(-.39,0,1.29,.34,body),(.38,0,1.29,.28,body),(-.08,.14,1.48,.41,body),(.16,.18,1.46,.28,body)]:
    sign = 1 if x>0 else -1
    strut((x,y,z),(x+sign*.098,y,z+h),.018,moss,j,.007,5)
    for i in range(5):
        k = (-1)**i
        gem(.10,(x+sign*.098*(.20+.18*i)+k*.079,y,z+h*(.20+.18*i)+.055),(0,k*55,0),leaf if i%3 else moss,j,scale=(.48,.24,1.19))
