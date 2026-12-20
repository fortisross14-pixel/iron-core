from ironkit import *

shell, spark = metal('#e9ab24'), glow('#ffec39')
black, steel, copper = metal('#242431'), metal('#8193a6'), metal('#b96737')
body = joint('body', (0,0,0.91))
head = joint('head', (0, -0.648, 1.051), parent=body)

def slab(p,m,x,y,z,w,d,h,r=(0,0,0),b=.026):
    box((w,d,h), at=(x,y,z),rot=r,bevel=b,mat=m,parent=p)
def orb(p,m,x,y,z,w,d,h,r=(0,0,0)):
    ball(1,at=(x,y,z),scale=(w,d,h),rot=r,mat=m,parent=p,detail=2)
def rod(p,m,x,y,z,a,h,t=None,r=(0,0,0)):
    cyl(a,h,at=(x,y,z),r2=t,rot=r,mat=m,parent=p,sides=10)
front = (90,0,0)
orb(body,black,0,0,.992,.334,.864,.294)
orb(body,steel,0,-.441,1.043,.414,.42,.424)
orb(head,black,0,-.898,1.284,.351,.427,.337)
slab(head,shell,0,-1.288,1.264,.391,.465,.212,b=.059)
slab(head,black,0,-1.49,1.26,.322,.144,.166)
slab(head,steel,0,-1.25,1.024,.306,.533,.094,(19,0,0))
gem(.078,at=(0,-1.378,1.09),mat=spark,parent=head)
for i in range(5):
    y=-.479+i*.243
    z=1.488-.041*i
    rod(body,copper,0,y,z,.139,.534,.03,(-32,0,0))
    for j in (0,1):rod(body,spark,0,y+.045*j,z+.076*j,.111-j*.02,.046,None,(-32,0,0))
for i in range(5):slab(body,shell if i%2 else spark,0,.762+.189*i,1.038+i*.09,.109,.301,.104,(48 if i%2 else -7,0,0))
for s,side in ((1,'R'),(-1,'L')):
    rod(head,shell,s*.214,-.774,1.583,.156,.441,.014,(-23,s*23,0))
    slab(head,spark,s*.204,-1.161,1.371,.24,.093,.062,(0,-s*19,s*39))
    rod(head,steel,s*.133,-1.415,1.101,.006,.173,.046)
    for end,y in (('F',-.493),('B',.535)):
        x=s*.324
        leg=joint('leg'+end+side,(x,y,.906))
        orb(leg,shell,x,y,.811,.211,.292,.313)
        rod(leg,steel,x,y,.528,.09,.506,.139,(-23,0,0))
        rod(leg,black,x,y-.021,.291,.097,.385,None,(25,0,0))
        slab(leg,black,x,y-.145,.113,.269,.427,.226,b=.054)
        for i in (-1,1): slab(leg,steel,x+i*.061,y-.317,.081,.109,.182,.147)
