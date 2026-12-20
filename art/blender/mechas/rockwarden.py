from ironkit import *

shell, spark = metal('#806242'), glow('#ffbf45')
black, steel, copper = metal('#242431'), metal('#8193a6'), metal('#b96737')
body = joint('body', (0,0,0.612))
head = joint('head', (0, 0, 1.421), parent=body)

def slab(p,m,x,y,z,w,d,h,r=(0,0,0),b=.026):
    box((w,d,h), at=(x,y,z),rot=r,bevel=b,mat=m,parent=p)
def orb(p,m,x,y,z,w,d,h,r=(0,0,0)):
    ball(1,at=(x,y,z),scale=(w,d,h),rot=r,mat=m,parent=p,detail=2)
def rod(p,m,x,y,z,a,h,t=None,r=(0,0,0)):
    cyl(a,h,at=(x,y,z),r2=t,rot=r,mat=m,parent=p,sides=10)
front = (90,0,0)
moss = matte('#698145')
for i in range(4):
    slab(body,shell if i%2 else steel,0,0,.68+i*.197,.737+i*.164,.716,.227,(0,0,i*7-13),.061)
    slab(body,moss,0,0,.786+i*.197,.669+i*.164,.697,.048,(0,0,i*7-13),.023)
orb(head,black,0,-.214,1.58,.448,.336,.323)
slab(head,shell,0,-.193,1.787,.886,.639,.239,(0,-5,0),.082)
for s,side in ((1,'R'),(-1,'L')):
    slab(head,spark,s*.169,-.527,1.578,.199,.092,.084,(0,-s*12,0))
    x=s*.31
    leg=joint('leg'+side,(x,0,.632))
    rod(leg,black,x,0,.399,.164,.462,.218)
    slab(leg,shell,x,-.094,.171,.524,.682,.342,b=.076)
    slab(leg,steel,x,-.082,.36,.434,.481,.167)
    x=s*.691
    arm=joint('arm'+side,(x,0,1.278),parent=body)
    slab(arm,steel,x,0,1.258,.513,.759,.459,(0,s*13,0),.109)
    rod(arm,black,x,0,.937,.173,.486)
    slab(arm,shell,x,-.154,.823,.423,.534,.519,b=.074)
    for j in range(3):
        x=s*(.16+.313*j)
        y=-.628+.067*j
        slab(body,black,x,y,.916,.348,.334,1.213,(0,0,s*12),.048)
        for i in range(3):
            slab(body,shell,x,y-.137,.519+i*.387,.331,.181,.372,(0,0,s*12),.039)
            rod(body,copper,x,y-.23,.519+i*.387,.045,.072,None,front)
        slab(body,copper,x,y,1.464,.357,.431,.135,(0,0,s*12))
        slab(body,spark,x,y-.243,.893,.047,.044,.703,b=.009)
slab(body,copper,0,-.928,.917,.5,.122,.5,(0,45,0))
slab(body,spark,0,-1,.917,.28,.061,.28,(0,45,0))
