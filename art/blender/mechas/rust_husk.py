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

plate, patina, steel = map(metal, ('#a0937e','#99431e','#69625b'))
iron, ochre, ember = metal('#29292a'), metal('#d59722'), glow('#ffbf42',1.4)
body = joint('body',(0,0,.89))
head = joint('head',(0,-.24,1.44),body)
shell(body,[(0,.05,.71,.178,.14),(0,.035,.94,.164,.153),(0,-.09,1.27,.39,.25),(0,-.04,1.47,.32,.21)],iron)
shell(body,[(0,-.145,1.025,.145,.19),(0,-.109,1.254,.35,.29),(0,-.048,1.43,.314,.21)],plate,8)
for z in [.806,.889,.972]:
    cyl(.189,.047,(0,.016,z),mat=steel,parent=body)
shell(head,[(0,-.445,1.293,.071,.079),(0,-.407,1.413,.146,.156),(0,-.343,1.578,.18,.179),(0,-.308,1.693,.122,.133),(0,-.30,1.72,.051,.065)],plate,10)
for s,side in [(-1,'L'),(1,'R')]:
    x = s*.079
    for y,r,m in [(-.517,.06,steel),(-.535,.047,iron),(-.55,.017,ember)]:
        cyl(r,.027,(x,y,1.47+s*.014),(86,0,s*18),m,head)
    strut((s*.125,-.335,1.538),(s*.198,-.335,1.538),.063,iron,head)
    strut((s*.26,-.18,1.41),(s*.225,.094,1.506),.062,steel,body)
    strut((s*.06,-.34,1.065),(s*.282,-.258,1.403),.04,steel,body)
    for i in range(3):
        ball(.017,(s*(.08+i*.079),-.36+.027*i,1.108+.108*i),mat=patina,parent=body)
    a = joint('arm'+side,(s*.355,0,1.345),body)
    x = s*.48
    ball(.175,(s*.39,0,1.35),mat=iron,parent=a,detail=2)
    shell(a,[(s*.482,0,1.216,.136,.171),(s*.46,0,1.398,.177,.222),(s*.41,0,1.53,.112,.155)],plate if s>0 else steel,8)
    box((.19,.032,.124),(s*.46,-.209,1.398),(0,0,0),ochre,a)
    for k in [-1,0,1]:
        box((.032,.013,.134),(s*.46+k*.061,-.231,1.398),(0,24,0),iron,a)
    z = .966+s*.045
    for k in [-1,1]:
        strut((x+k*.046,0,1.255),(x+k*.046,-.032,z),.041,steel,a)
    strut((x-.115,-.032,z),(x+.115,-.032,z),.091,iron,a)
    strut((x,-.036,z),(x,-.159,z-.313),.111,plate,a,.139)
    strut((x,-.146,z-.28),(x,-.191,z-.386),.134,patina,a,.093)
    box((.188,.152,.157),(x,-.195,z-.434),mat=iron,parent=a,bevel=.036)
    for k in [-1,0,1]:
        strut((x+k*.059,-.242,z-.465),(x+k*.059,-.27,z-.587),.032,steel,a,.026,6)
        strut((x+k*.059,-.27,z-.587),(x+k*.059,-.207,z-.623),.027,plate,a,.02,6)
    x,y = s*.192,-s*.135
    l = joint('leg'+side,(x,0,.81))
    strut((x,0,.825),(x,y-.073,.446),.138,steel if s<0 else plate,l,.103)
    strut((x-.132,y-.073,.446),(x+.132,y-.073,.446),.115,iron,l)
    box((.184,.12,.181),(x,y-.165,.449),mat=patina if s<0 else ochre,parent=l,bevel=.034)
    strut((x,y-.053,.39),(x,y+.018,.105),.106,plate,l,.126)
    box((.255,.425,.124),(x,y-.073,.062),mat=iron,parent=l,bevel=.027)
    box((.227,.294,.122),(x,y-.139,.128),(15,0,0),steel,l,.022)
