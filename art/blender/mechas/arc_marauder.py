from ironkit import *

shell, spark = metal('#e9ab24'), glow('#ffec39')
black, steel, copper = metal('#242431'), metal('#8193a6'), metal('#b96737')
body = joint('body', (0,0,0.652))
head = joint('head', (0, -0.431, 1.264), parent=body)

def slab(p,m,x,y,z,w,d,h,r=(0,0,0),b=.026):
    box((w,d,h), at=(x,y,z),rot=r,bevel=b,mat=m,parent=p)
def orb(p,m,x,y,z,w,d,h,r=(0,0,0)):
    ball(1,at=(x,y,z),scale=(w,d,h),rot=r,mat=m,parent=p,detail=2)
def rod(p,m,x,y,z,a,h,t=None,r=(0,0,0)):
    cyl(a,h,at=(x,y,z),r2=t,rot=r,mat=m,parent=p,sides=10)
front = (90,0,0)
orb(body,black,0,.016,1.132,.663,.554,.687,(23,0,0))
orb(head,steel,0,-.556,1.427,.303,.334,.291)
slab(head,black,0,-.821,1.43,.507,.178,.25,b=.068)
slab(head,spark,0,-.914,1.467,.427,.04,.05,b=.009)
for i in range(-2,3):rod(body,copper,i*.079,-.47,1.051,.029,.499,None,(24,i*5,0))
for s,side in ((1,'R'),(-1,'L')):
    x=.308*s
    leg=joint('leg'+side,(x,0,.765))
    rod(leg,steel,x,0,.521,.169,.626,.219)
    slab(leg,shell,x,-.139,.404,.37,.302,.383,(16,0,0))
    slab(leg,black,x,-.122,.132,.467,.611,.264)
    x=.716*s
    arm=joint('arm'+side,(x,0,1.447),parent=body)
    for i in range(3):slab(arm,shell if i!=1 else steel,x+i*.096*s,0,1.62-.11*i,.603,.781,.324,(0,21*s,0),.092)
    rod(arm,black,x+.119*s,-.202,1.107,.194,.713,.232,(-29,0,0))
    rod(arm,copper,x+.117*s,-.409,.877,.231,.322,None,front)
    for i in range(4):
        y=-.594-i*.294
        z=.815+.049*(i-1)**2
        slab(arm,steel,x+.121*s,y,z,.139,.422,.254-i*.041,((1-i)*18,0,0))
        slab(arm,spark,x+.121*s,y,z-.122+i*.02,.177,.421,.095,((1-i)*18,0,0))
