from ironkit import *

shell, spark = metal('#e9ab24'), glow('#ffec39')
black, steel, copper = metal('#242431'), metal('#8193a6'), metal('#b96737')
body = joint('body', (0,0,1.117))
head = joint('head', (0, 0, 1.983), parent=body)

def slab(p,m,x,y,z,w,d,h,r=(0,0,0),b=.026):
    box((w,d,h), at=(x,y,z),rot=r,bevel=b,mat=m,parent=p)
def orb(p,m,x,y,z,w,d,h,r=(0,0,0)):
    ball(1,at=(x,y,z),scale=(w,d,h),rot=r,mat=m,parent=p,detail=2)
def rod(p,m,x,y,z,a,h,t=None,r=(0,0,0)):
    cyl(a,h,at=(x,y,z),r2=t,rot=r,mat=m,parent=p,sides=10)
front = (90,0,0)
rod(body,black,0,0,1.536,.281,.836,.603)
for i in range(3):rod(body,copper,0,0,1.215+i*.123,.354+i*.063,.057)
orb(head,black,0,-.071,2.214,.358,.335,.392)
slab(head,spark,0,-.392,2.22,.509,.058,.068)
for i in range(-2,3):
    x=i*.181
    z=2.984-.148*abs(i)
    rod(head,black,x,0,(z+2.329)/2,.057,z-2.329)
    for j in range(4):rod(head,copper,x,0,z-.261+.071*j,.094,.035)
    orb(head,spark,x,0,z,.079,.079,.112)
for m,y,r in ((copper,-.482,.303),(black,-.531,.248),(spark,-.588,.179)):
    rod(body,m,0,y,1.768,r,.109,None,front)
gem(.128,at=(0,-.681,1.768),mat=glow('#fff9bf'),parent=body)
for s,side in ((1,'R'),(-1,'L')):
    slab(head,shell,s*.27,-.239,2.267,.101,.251,.433,(0,s*21,0))
    slab(head,shell,s*.131,-.368,2.329,.308,.112,.083,(0,-s*19,0))
    leg=joint('leg'+side,(s*.237,0,1.206))
    slab(leg,shell,s*.294,-.095,.947,.334,.38,.572,(-26,-s*11,0),.067)
    slab(leg,black,s*.347,.017,.527,.211,.221,.606,(38,0,0))
    slab(leg,copper,s*.347,.108,.258,.177,.202,.392,(-31,0,0))
    slab(leg,black,s*.347,-.083,.116,.351,.598,.232)
    for i in (-1,1):slab(leg,shell,s*.347+i*.092,-.304,.106,.157,.263,.173)
    arm=joint('arm'+side,(s*.562,0,1.871),parent=body)
    orb(arm,black,s*.674,0,1.864,.337,.357,.319)
    for i in range(3):
        slab(arm,shell if i!=1 else copper,s*(.865+i*.112),.047,2.234-i*.169,.195,.386,1.172-i*.134,(-18,s*(29+i*10),0),.057)
        slab(arm,spark,s*(.865+i*.112),-.153,2.234-i*.169,.033,.036,.945-i*.134,(-18,s*(29+i*10),0),.009)
    rod(arm,steel,s*.722,0,1.492,.143,.654)
    slab(arm,black,s*.711,-.355,1.312,.361,.776,.355,(17,0,0),.069)
    for i in range(3):slab(arm,copper,s*.711,-.261-i*.136,1.34-i*.041,.392,.062,.386,(17,0,0))
    slab(arm,shell,s*.526,-.692,1.212,.415,.315,.283)
    for i in range(3): slab(body,spark,s*(.244+i*.149),.442,1.27-i*.122,.049,.048,1.242, (26,s*(i-1)*11,0),.01)
