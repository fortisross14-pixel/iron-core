from ironkit import *

coat, trim, light = matte('#3d4452'), metal('#ffb000'), glow('#ffb000', strength=2)
skin, hair = matte('#cd895e'), matte('#392523')
boot, leather, brass, iron = matte('#211f29'), matte('#894833'), metal('#d69849'), metal('#637084')
width, hip = 0.325, 0.76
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
post(body,coat,0,0,0.2125+hip/2,width+.083,hip-0.425,width*.83)
post(body,trim,0,0,0.444,width+.084,.027)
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
roundel(head,iron,0,-.05,z+.126,.28,.272,.236)
post(head,trim,0,-.05,z+.1,.298,.061)
plate(head,boot,0,-.254,z+.004,.424,.129,.16,e=.04)
plate(head,light,0,-.322,z+.012,.334,.021,.033,e=.005)
for s in (-1,1):
    for i in range(2):
        post(body,iron,s*(width+.064),0,1.17+i*.106,.203,.122,.153)
        post(body,brass,s*(width+.064),0,1.127+i*.106,.207,.026)
torus(.089,.016,at=(-.215,-.332,.783),rot=(90,0,0),mat=brass,parent=body)
for x in (-.272,-.211,-.15):
    post(body,brass,x,-.343,.617,.016,.183)
    plate(body,brass,x+.019,-.343,.541,.052,.026,.048,e=0)
post(body,light,.237,-.341,.675,.084,.199)
for h in (.56,.79):post(body,boot,.237,-.341,h,.117,.052)
for x in (.184,.29):post(body,iron,x,-.411,.68,.012,.22)

# Uniform scale around the foot plane, including independent leg pivots.
for root in (body, *[o for o in __import__('bpy').context.scene.objects if o.name.startswith('leg') and not o.parent]):
    root.location *= 1.085
    root.scale *= 1.085
