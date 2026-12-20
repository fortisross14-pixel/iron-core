from ironkit import *

roof, stone = metal('#2a2522'), matte('#3d3028')
iron, brass, brick = metal('#30303a'), metal('#bc7539'), matte('#81422c')
lamp, fire = glow('#ff7523',strength=2), glow('#ff792c')
w, d, h = (5, 3.5, 4.2)
def panel(m,x,y,z,a,b,c,r=(0,0,0),e=.035):
    box((a,b,c), at=(x,y,z), rot=r, mat=m, bevel=e)
def pipe(m,x,y,z,a,b,t=None,r=(0,0,0)):
    cyl(a,b,at=(x,y,z),mat=m,r2=t,rot=r,sides=12)
def stack(x,y,z,a):
    pipe(brick,x,y,z/2,a*1.35,z,a)
    for k in (.64,.87,.99):pipe(iron,x,y,z*k,a*1.31,.154)
    pipe(fire,x,y,z+.04,a,.098)
    pipe(iron,x,y,z+.093,a*.72,.024)

front = -d+.65
panel(iron,0,.19,.207,2*w-.33,2*d-.65,.414)
panel(stone,0,.19,h/2,2*w-.66,2*d-.92,h)
panel(iron,0,.19,h,2*w-.12,2*d-.43,.261)
panel(roof,0,.19,h+.201,2*w-.21,2*d-.54,.254)
panel(iron,0,front,1.26,1.849,.41,2.52)
for i in range(-2,3):panel(brick,i*.292,front-.22,1.16,.277,.11,2.071)
for z in (.52,1.72):panel(brass,0,front-.286,z,1.509,.081,.103)
for i in range(3):panel(stone,0,front-.22,.056+i*.095,2.17-i*.16,.839-i*.203,.112)
panel(lamp,0,front-.235,2.317,1.36,.097,.128)
for s in (-1,1):
    for y in (front,d-.32):panel(iron,s*(w-.351),y,h/2,.397,.387,h)
    panel(brass,s*.92,front-.135,1.253,.114,.34,2.505)
    panel(lamp,s*1.095,front-.195,1.893,.177,.195,.435)
    for i in range(3):
        y=front+.78+i*(d-.96)
        panel(iron,s*(w-.34),y,1.64,.173,.914,1.341)
        for j in (-1,0,1):panel(lamp,s*(w-.245),y+j*.226,1.658,.05,.151,.992,e=.014)
    for j in (-1,0,1):
        panel(iron,s*(w*.64+j*.271),front,1.476,.281,.189,1.267)
        panel(lamp,s*(w*.64+j*.271),front-.109,1.476,.192,.081,.965)
    for j in range(2):
        x=s*(2.482+j*1.46)
        stack(x,1.697,6.521+j*1.396,.633)
        pipe(iron,x,-1.053,4.969,.55,2.256)
        pipe(brass,x,-1.053,6.073,.618,.229)
        pipe(fire,x,-1.053,6.197,.486,.075)
        panel(iron,x,front-.044,2.071,.535,.447,4.142)
        panel(brass,x,front-.282,2.526,.216,.13,2.818)
    for z in (2.439,3.072,3.69):panel(fire,s*3.202,front-.095,z,1.017,.204,.259)
for z,a,b,m in ((4.73,2.307,.538,iron),(5.551,1.986,1.161,brick),(6.174,2.112,.276,brass),(6.417,1.821,.255,fire),(6.756,1.996,.497,iron),(7.029,1.755,.085,fire),(7.09,1.514,.067,brick)):
    pipe(m,0,0,z,a,b)
for m,y,a in ((brass,0,1.035),(iron,-.101,.896),(fire,-.221,.701)):
    pipe(m,0,front+y,3.546,a,.286,None,(90,0,0))
for i in range(-2,3):panel(iron,i*.259,front-.394,3.546,.103,.119,1.409)
