from ironkit import *

shell, spark = metal('#976442'), glow('#ffd456')
black, steel, copper = metal('#242431'), metal('#8193a6'), metal('#b96737')
body = joint('body', (0,0,0.65))
head = joint('head', (0, -0.186, 1.362), parent=body)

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
    k=1.69 if s>0 else 1
    x=s*(.592+k*.149)
    for i in range(3):
        slab(arm,shell if i!=1 else steel,x,-.206,.482+i*.151*k,.454*k,.533*k,.181*k,(0,0,i*8-11),.056)
        slab(arm,moss,x,-.223,.547+i*.151*k,.447*k,.512*k,.062)
        slab(arm,shell,x+(i-1)*.142*k,-.2-.262*k,.596+.055*k,.14*k,.184,.259*k,b=.049)
    for i in range(3):gem(.086,at=(x+i*.105-.112,-.083,1.496),mat=spark if i==1 else moss,parent=arm,scale=(1,1,1.68))
rod(body,copper,0,-.369,1.123,.207,.144,None,front)
rod(body,spark,0,-.453,1.123,.132,.055,None,front)
