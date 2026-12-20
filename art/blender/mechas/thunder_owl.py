from ironkit import *

shell, spark = metal('#e9ab24'), glow('#ffec39')
black, steel, copper = metal('#242431'), metal('#8193a6'), metal('#b96737')
body = joint('body', (0,0,0.419))
head = joint('head', (0, -0.076, 1.148), parent=body)

def slab(p,m,x,y,z,w,d,h,r=(0,0,0),b=.026):
    box((w,d,h), at=(x,y,z),rot=r,bevel=b,mat=m,parent=p)
def orb(p,m,x,y,z,w,d,h,r=(0,0,0)):
    ball(1,at=(x,y,z),scale=(w,d,h),rot=r,mat=m,parent=p,detail=2)
def rod(p,m,x,y,z,a,h,t=None,r=(0,0,0)):
    cyl(a,h,at=(x,y,z),r2=t,rot=r,mat=m,parent=p,sides=10)
front = (90,0,0)
orb(body,black,0,0,.828,.521,.483,.701)
orb(head,steel,0,-.162,1.468,.682,.478,.539)
rod(head,shell,0,-.617,1.295,.126,.308,.011,(145,0,0))
for i in range(-2,3):
    slab(body,steel if i%2 else black,i*.165,.622,.589,.215,.223,1.071,(56,-i*9,0),.064)
    orb(body,black,i*.195,.965,.361,.184,.259,.178)
for s,side in ((1,'R'),(-1,'L')):
    x=.277*s
    for m,y,r in ((copper,-.488,.321),(black,-.548,.282),(spark,-.627,.193),(black,-.689,.089)):
        rod(head,m,x,y,1.523,r,.12,None,front)
    slab(head,shell,s*.384,-.537,1.808,.615,.169,.114,(0,-s*22,0))
    arm=joint('arm'+side,(s*.439,0,1.156),parent=body)
    orb(arm,shell,s*.496,0,.878,.222,.414,.509)
    for i in range(4):orb(arm,steel if i%2 else black,s*.596,-.225+i*.179,.749,.123,.155,.473,(27,0,0))
    for i in range(3):slab(body,copper,s*.135,-.437,.951-i*.166,.296,.107,.099,(0,-s*27,0))
    leg=joint('leg'+side,(x,0,.47))
    rod(leg,copper,x,0,.26,.119,.433)
    for i in range(-1,2): slab(leg,shell,x+i*.096,-.128,.074,.086,.41,.148,(0,0,13*i))
