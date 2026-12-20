from ironkit import *

coat, trim, light = matte('#3a3f4a'), metal('#ffe14a'), glow('#ffe14a', strength=2)
skin, hair = matte('#9c5d40'), matte('#392523')
boot, leather, brass, iron = matte('#211f29'), matte('#894833'), metal('#d69849'), metal('#637084')
width, hip = 0.237, 0.76
body = joint('body', (0,0,hip))
head = joint('head', (0,-.04,hip+.56), parent=body)
z = hip+.77
def plate(p,m,x,y,h,a,b,c,r=(0,0,0),e=.012):
    box((a,b,c), at=(x,y,h), mat=m, parent=p, rot=r, bevel=e)
def roundel(p,m,x,y,h,a,b,c,r=(0,0,0)):
    ball(1, scale=(a,b,c), at=(x,y,h), mat=m, parent=p, rot=r, detail=2)
def post(p,m,x,y,h,a,b,t=None,r=(0,0,0)):
    cyl(a,b,r2=t,at=(x,y,h),mat=m,parent=p,rot=r,sides=12)

post(body,coat,0,0,hip+.27,width*.79,.53,width)
post(body,boot,0,0,hip+.07,width*.89,.102)
plate(body,brass,0,-width*.88,hip+.07,.11,.034,.078)
post(body,leather,0,0,hip+.526,.227,.098,.256)
roundel(head,skin,0,-.063,z,.218,.204,.248)
roundel(head,hair,0,.002,z+.086,.238,.238,.216)
plate(head,skin,0,-.265,z-.038,.054,.06,.062)
plate(head,boot,0,-.246,z-.113,.072,.013,.012,e=0)
post(body,coat,0,0,0.295+hip/2,width+.083,hip-0.59,width*.83)
post(body,trim,0,0,0.609,width+.084,.027)
for s,side in ((1,'R'),(-1,'L')):
    x=s*width*.49
    leg=joint('leg'+side,(x,0,hip))
    post(leg,boot,x,0,hip*.6,.094,hip*.8,.118)
    plate(leg,boot,x,-.046,.102,.22,.343,.204,e=.045)
    post(leg,leather,x,0,.242,.117,.127)
    plate(leg,brass,x,-.116,.245,.068,.025,.045)
    roundel(head,boot,s*.085,-.25,z,.023,.016,.034)
    plate(head,hair,s*.086,-.253,z+.05,.084,.022,.021,(0,-s*9,0),0)
    roundel(head,skin,s*.211,-.046,z-.02,.046,.039,.068)
    plate(body,leather,s*width*.56,-width*.68,hip+.305,.069,.056,.425,(-6,s*8,0))
    plate(body,brass,s*width*.56,-width*.73,hip+.298,.08,.04,.055)
    x=s*(width+.077)
    arm=joint('arm'+side,(x,0,hip+.438),parent=body)
    roundel(arm,coat,x,0,hip+.392,.144,.158,.185)
    post(arm,coat,x,-.045,hip+.204,.106,.346,.13,(14,0,0))
    post(arm,trim,x,-.085,hip+.081,.12,.064,None,(14,0,0))
    plate(arm,boot,x,-.129,hip-.025,.182,.194,.191,e=.045)
    post(head,boot,s*.112,-.247,z+.151,.107,.079,None,(90,0,0))
    post(head,brass,s*.112,-.292,z+.151,.091,.029,None,(90,0,0))
    post(head,light,s*.112,-.309,z+.151,.067,.013,None,(90,0,0))
post(head,leather,0,0,z+.148,.245,.076)
for i in range(-1,2):
    x=i*.094
    post(body,iron,x,-.243,.803,.031,.246)
    post(body,light,x,-.243,.916,.041,.067)
    plate(body,leather,x,-.258,.816,.085,.057,.069)
p=__import__('bpy').data.objects['armR']
for h in (.821,1.173): roundel(p,iron,.34,-.065,h,.161,.156,.148)
for x in (.282,.398):
    post(p,brass,x,-.121,1,.04,.364)
    post(p,light,x,-.121,1,.045,.066)
for i in range(3):plate(p,iron,.264+i*.066,-.206,.713,.059,.084,.187,(17,0,0))
roundel(head,hair,0,.225,z+.24,.152,.153,.143)

# Uniform scale around the foot plane, including independent leg pivots.
for root in (body, *[o for o in __import__('bpy').context.scene.objects if o.name.startswith('leg') and not o.parent]):
    root.location *= 0.937
    root.scale *= 0.937
