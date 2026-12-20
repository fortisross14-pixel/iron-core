from ironkit import *

shell, spark = metal('#df9f20'), glow('#ff9725')
black, steel, copper = metal('#242431'), metal('#8193a6'), metal('#b96737')
body = joint('body', (0,0,0.869))
head = joint('head', (0, -0.694, 0.94), parent=body)

def slab(p,m,x,y,z,w,d,h,r=(0,0,0),b=.026):
    box((w,d,h), at=(x,y,z),rot=r,bevel=b,mat=m,parent=p)
def orb(p,m,x,y,z,w,d,h,r=(0,0,0)):
    ball(1,at=(x,y,z),scale=(w,d,h),rot=r,mat=m,parent=p,detail=2)
def rod(p,m,x,y,z,a,h,t=None,r=(0,0,0)):
    cyl(a,h,at=(x,y,z),r2=t,rot=r,mat=m,parent=p,sides=10)
front = (90,0,0)
orb(body,black,0,0,.911,.606,1.016,.631)
orb(head,shell,0,-.966,.88,.537,.571,.493)
slab(head,steel,0,-1.431,.754,.649,.426,.374,b=.109)
for i in range(5):
    y=-.538+i*.29
    z=1.492-.071*(i-2)**2
    slab(body,shell if i%2 else steel,0,y,z,1.017,.416,.239,(-14*(2-i),0,0),.076)
    slab(body,black,0,y,z+.124,.201,.341,.226,(-21,0,0))
for s,side in ((1,'R'),(-1,'L')):
    rod(head,black,s*.143,-1.636,.768,.119,.047,None,front)
    rod(head,spark,s*.143,-1.666,.768,.071,.036,None,front)
    slab(head,black,s*.279,-1.331,1.06,.298,.168,.184,(0,-s*19,s*28))
    slab(head,spark,s*.279,-1.411,1.06,.166,.075,.061,(0,-s*19,s*28))
    rod(head,copper,s*.407,-1.257,.622,.163,.339,.146,(55,s*29,0))
    rod(head,steel,s*.521,-1.527,.746,.147,.482,.093,(35,s*10,0))
    rod(head,steel,s*.531,-1.693,1.149,.104,.471,.005,(8,-s*10,0))
    for i in range(5):orb(body,copper,s*.492,-.538+i*.29,1.497-.071*(i-2)**2,.063,.062,.063)
    for end,y in (('F',-.493),('B',.535)):
        x=s*.324
        leg=joint('leg'+end+side,(x,y,.906))
        orb(leg,shell,x,y,.811,.211,.292,.313)
        rod(leg,steel,x,y,.528,.09,.506,.139,(-23,0,0))
        rod(leg,black,x,y-.021,.291,.097,.385,None,(25,0,0))
        slab(leg,black,x,y-.145,.113,.269,.427,.226,b=.054)
        for i in (-1,1): slab(leg,steel,x+i*.061,y-.317,.081,.109,.182,.147)
