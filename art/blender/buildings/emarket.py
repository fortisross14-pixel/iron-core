from ironkit import *

roof, stone = metal('#6b4a1f'), matte('#5d4c3d')
iron, brass, brick = metal('#30303a'), metal('#bc7539'), matte('#81422c')
lamp, fire = glow('#ffce65',strength=2), glow('#ff792c')
w, d, h = (3, 2.5, 2.71)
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
    for i in range(3):
        x=s*(1.421+i*.526)
        panel(brick if i%2 else brass,x,-2.059,2.268,.53,.894,.084,(21,0,0))
        panel(brick if i%2 else brass,x,-2.443,2.009,.524,.092,.247)
        panel(roof,x,-2.094,.701,.529,.661,.843)
        pipe(brass,x,-2.1,1.188,.192,.167,.235)
        for j in range(3):ball(.084,at=(x+j*.106-.104,-2.1,1.296),mat=brick if i else iron)
    for x in (1.177,2.773):pipe(iron,s*x,-2.379,1.119,.061,2.238)
    for j in range(9):panel(brick if j%2 else roof,(j-4)*.626,.18+s*1.064,3.491,.627,2.411,.156,(-s*23,0,0))
for i in range(-5,6):
    height=1.029-abs(i)*.163
    panel(roof,0,.18+i*.373,2.964+height/2,5.562,.38,height,e=.008)
panel(brass,0,.18,4.017,5.855,.223,.238)
stack(1.944,1.367,4.256,.239)
