from ironkit import *

roof, stone = metal('#5a2f22'), matte('#5d4c3d')
iron, brass, brick = metal('#30303a'), metal('#bc7539'), matte('#81422c')
lamp, fire = glow('#6af6d4',strength=2), glow('#ff792c')
w, d, h = (3, 2.5, 2.84)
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
    pipe(iron,s*2.114,.69,3.664,.543,1.341)
    pipe(lamp,s*2.114,.69,3.853,.559,.596)
    pipe(brass,s*2.114,.69,4.348,.588,.162,.477)
    for i in (-1,1):pipe(iron,s*2.114+i*.327,.242,3.853,.053,.822)
for z,r,t,m in ((3.28,1.47,1.39,iron),(3.62,1.382,1.014,roof),(3.99,1.014,.263,brass)):
    pipe(m,0,.27,z,r,.404,t)
pipe(lamp,0,.27,4.223,.281,.167)
panel(iron,0,-1.654,3.201,1.47,.412,1.417)
for w1,h1 in ((1.138,.32),(.32,1.138)):panel(lamp,0,-1.869,3.204,w1,.125,h1)
