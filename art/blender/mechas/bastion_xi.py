# BastionXI — steel Tank, epic. A walking fortress with multiple shield-walls deployed from shoulders and forearms. Heavy crown-helmet. Defensive stance. Banner of the faction draped on the chest.
from ironkit import *
from mathutils import Vector
from math import sin, cos, pi
plate, trim, edge = map(metal, ('#606875','#a3a5a2','#e7ad30'))
dark, light = metal('#282932'), glow('#ffd23f')
def link(j, p, q, r, m, tip=None):
    d = Vector(q)-Vector(p)
    o = cyl(r,d.length,(Vector(q)+Vector(p))/2,mat=m,parent=j,r2=tip)
    o.rotation_euler = d.to_track_quat('Z','Y').to_euler()

w = 0.498
body = joint('body',(0,0,.72))
head = joint('head',(0,-.09,1.303),body)
cyl(w*.58,.39,(0,0,.738),mat=dark,parent=body,r2=w*.73)
for h in (.635,.75):
    cyl(w*.63,.049,(0,0,h),mat=trim,parent=body)
box((w*1.95,w*1.47,.464),(0,0,1.021),mat=plate,parent=body,bevel=.079)
for r,m,y in [(.14,dark,.69),(.112,edge,.76),(.076,light,.82)]:
    cyl(r,.079,(0,-w*y,1.021),(90,0,0),m,body,sides=10)
box((.411,.369,.346),(0,-.11,1.423),mat=trim,parent=head,bevel=.062)
box((.369,.097,.123),(0,-.281,1.439),(0,0,0),dark,head,.028)
box((.294,.027,.041),(0,-.335,1.449),mat=light,parent=head)
for k in range(9):
    t = k*2*pi/9
    link(head,(.184*cos(t),-.095+.159*sin(t),1.515),(.295*cos(t),-.095+.264*sin(t),1.852+.097*cos(3*t)),.05,edge,.011)
    ball(.028,(.295*cos(t),-.095+.264*sin(t),1.852+.097*cos(3*t)),mat=light,parent=head)
box((.29,.059,.513),(0,-.398,.649),mat=metal('#8e3030'),parent=body)
gem(.113,(0,-.448,.653),mat=edge,parent=body)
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
    for i in range(3):
        box((.352,.356,.133),(x*1.29,y,.155+i*.124),mat=trim if i%2 else plate,parent=l,bevel=.023)
    box((.412,.582,.372),(s*w,.046,1.196),mat=plate,parent=body,bevel=.064)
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
    box((.458,.24,.788),(s*(w+.124),-.366,.801),mat=plate,parent=a,bevel=.048)
    for k in range(-2,3):
        box((.389,.055,.122),(s*(w+.124),-.482,.801+k*.14),mat=edge if k==1 else trim,parent=a,bevel=.018)
