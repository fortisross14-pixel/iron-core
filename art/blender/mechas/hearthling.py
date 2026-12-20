from ironkit import *

shell, spark = metal('#c94420'), glow('#ff9723')
black, steel, copper = metal('#242431'), metal('#8193a6'), metal('#b96737')
body = joint('body', (0,0,0.43))
head = joint('head', (0, -0.045, 1.04), parent=body)

def slab(p,m,x,y,z,w,d,h,r=(0,0,0),b=.026):
    box((w,d,h), at=(x,y,z),rot=r,bevel=b,mat=m,parent=p)
def orb(p,m,x,y,z,w,d,h,r=(0,0,0)):
    ball(1,at=(x,y,z),scale=(w,d,h),rot=r,mat=m,parent=p,detail=2)
def rod(p,m,x,y,z,a,h,t=None,r=(0,0,0)):
    cyl(a,h,at=(x,y,z),r2=t,rot=r,mat=m,parent=p,sides=10)
front = (90,0,0)
orb(body,shell,0,0,.812,.574,.466,.544)
rod(body,black,0,0,.493,.395,.116,.488)
rod(body,copper,0,0,.543,.49,.038)
orb(head,black,0,-.098,1.295,.448,.393,.392)
orb(head,shell,0,-.081,1.41,.462,.402,.321)
rod(head,copper,0,-.054,1.687,.134,.065)
slab(body,black,0,-.416,.793,.589,.152,.398,b=.072)
slab(body,spark,0,-.501,.801,.466,.023,.264,b=.01)
for i in range(-2,3):slab(body,black,i*.093,-.521,.801,.042,.046,.319,b=.009)
slab(head,copper,-.171,-.322,1.576,.185,.054,.126,(-30,0,-17))
for s,side in ((1,'R'),(-1,'L')):
    x=.197*s
    rod(head,copper,x,-.444,1.334,.17,.126,None,front)
    rod(head,black,x,-.517,1.334,.143,.045,None,front)
    orb(head,spark if s>0 else glow('#ff7415',strength=2),x,-.543,1.336,.108,.054,.117)
    orb(head,glow('#fff2b0'),x-.035,-.59,1.386,.028,.021,.028)
    for i in range(3):orb(body,steel,s*.263,-.505,.682+i*.112,.019,.016,.019)
    x=s*.48
    rod(body,black,x,.117,1.288,.131,.483,.105)
    for z in (1.202,1.464,1.558):rod(body,copper,x,.117,z,.147,.055)
    rod(body,spark,x,.117,1.545,.112,.104)
    rod(body,black,x,.117,1.602,.072,.012)
    leg=joint('leg'+side,(s*.253,0,.452))
    rod(leg,steel,s*.253,0,.287,.115,.353)
    slab(leg,black,s*.253,-.069,.133,.375,.511,.266,b=.067)
    slab(leg,shell,s*.253,-.194,.197,.353,.295,.176,b=.045)
    arm=joint('arm'+side,(x,0,1.015),parent=body)
    orb(arm,shell if s>0 else copper,s*.589,0,.999,.233,.279,.229)
    rod(arm,black,s*.67,-.056,.748,.149,.38)
    rod(arm,copper,s*.67,-.092,.694,.218,.088)
    slab(arm,black,s*.67,-.153,.531,.404,.411,.321,b=.074)
    for i in range(3):slab(arm,steel,s*.67+.111*(i-1),-.354,.54,.093,.083,.176,b=.018)
