"""Original Atlas sprites. Native resolution is 24 pixels per map square."""
from PIL import ImageDraw
from random import Random
from math import sin,cos,pi

def draw(im,k,v):
    w,h=im.size
    x,y=w//2,h//2
    d=ImageDraw.Draw(im)
    rnd=Random(k).randrange
    ink='#241c24'; cream='#fff1c5'; dark='#633921'; brown='#a55b31'; gold='#e6a449'; pale='#ffdb78'
    metal='#747984'; silver='#ced4c9'; iron='#3c3f50'
    if v==2:
        dark,brown,gold,pale,metal,silver='#493637','#786152','#a68863','#d5bf8e','#795d50','#ada493'
    def R(c,a,b,i,j): d.rectangle((a,b,i,j),c)
    def O(c,a,b,r,t=None,e=None): t=r if t==None else t;d.ellipse((a-r,b-t,a+r,b+t),c,e)
    def L(c,*p,n=1): d.line(p,c,n)
    def P(c,*p,e=None): d.polygon(p,c,e)
    def beam(a,b,i,j,t=5,c=brown):
        L(ink,a,b,i,j,n=t+2);L(c,a,b,i,j,n=t)
        L(gold,a-1,b-1,i-1,j-1)
    def plank(a,b,i,j,c=brown):
        R(ink,a,b,i,j);R(c,a+1,b+1,i-1,j-1)
        L(gold,a+1,b+1,i-1,b+1);L(dark,a+1,j-1,i-1,j-1)
        for q in (a+2,i-2):d.point((q,b+2),ink)
    def stud(a,b):
        O(ink,a,b,2);O(pale,a,b-1,1)
    def blades(a,b,t):
        for u in range(-5,6,2):
            z=b-rnd(4,t+4)
            L(g[0],a,b,a+u,z,n=2);L(g[rnd(2,5)],a,b-2,a+u,z)
    def bloom(a,b,c):
        for u,z in ((0,2),(2,0),(-2,0),(0,-2)):O(c,a+u,b+z,1)
        O(dark,a,b,1);d.point((a,b-1),pale)
    def foliage(a,b,r,t=0):
        O(g[0],a,b,r,r-1)
        O(g[1+t],a,b-1,r-1,r-2);O(g[2+t],a-1,b-2,r-2,r-3)
        for _ in range(r*r):
            u,z=rnd(1-r,r),rnd(1-r,r)
            if u*u+z*z<(r-1)**2:
                c=g[min(6,max(1,2+t+rnd(-1,2)-round((u+z)*1.25/r)))]
                R(c,a+u,b+z,a+u+1,b+z+rnd(2))
        L(g[5+t],a-3,b-r+1,a,b-r+1)
    def moss(a,b,r):
        for _ in range(r*2):
            u=a+rnd(-r,r);z=b+rnd(4)
            O('#38573b',u,z,2);L('#95ac4e',u-1,z-1,u+1,z-1)
    def stone(a,b,r,t):
        def facet(c,*coords):
            P(c,*[a+int(q*r/10) if i%2==0 else b+int(q*t/10) for i,q in enumerate(coords)])
        facet(ink,-10,4,-8,-5,-2,-10,5,-9,10,-1,9,6,4,10,-6,9)
        facet(iron,-9,4,-7,-4,-2,-9,5,-8,9,0,8,5,4,9,-6,8)
        facet(metal,-9,3,-7,-5,-1,-8,5,-7,3,2,-5,7)
        facet('#979395',4,3,6,-5,8,0,6,5,3,7)
        facet(silver,-8,-3,-2,-9,5,-8,6,-5,1,0,-5,-1)
        facet(cream,-8,-3,-2,-9,4,-8,-2,-7)
        if v==1:moss(a-r//5,b-t//2,r//2)
        if v==2 and r>3:
            L(ink,a,b-t+2,a-2,b-2,a+1,b,a-1,b+t//2,n=2 if r>12 else 1)
            L(ink,a,b,a+r//3,b-2,a+r//2,b-1)
            L(silver,a+2,b+1,a,b+t//2)
    def flame(a,b,s):
        def tip(c,r,z):
            P(c,a-r,b-1,a-r,b-r*2,a-2,b-r,a,b-z,a+r-2,b-r,a+r,b-r*2,a+r-1,b,a,b+2)
        if v==2:
            for u in (-2,2): L('#aea091',a+u,b,a+u+2,b-4,a+u,b-7,a+u+1,b-9)
            O('#ce5731',a,b,2,1)
        else:
            tip('#a03220',s,s*3);tip('#ff7124',s-1,s*3-2);tip('#ffdb37',s-2,s*2)
            O(cream,a,b-1,1,2); d.point((a+3,b-s*3),pale)
    def wheel(a,b,r):
        O(iron,a,b,r,r,ink);O(metal,a-1,b-1,r-2,r-2,silver)
        O(iron,a,b,r//2,r//2,silver)
        for j in range(8):
            f=pi*j/4;L(iron,a+int(cos(f)*(r-3)),b+int(sin(f)*(r-3)),a+int(cos(f)*r),b+int(sin(f)*r))
        stud(a,b)
    seasons=[['#142d26','#254731','#426933','#629037','#91b445','#bcd758','#e5ed82'],
             ['#401f25','#733126','#ad4729','#d86c28','#ef972c','#ffcc57','#fff395'],
             ['#243140','#3c566c','#597d8b','#83adbc','#afcfd6','#dce8ed','#ffffff']]
    g=seasons[v]
    if not v and k=='nat-birch':g=['#23371f','#42502b','#6a8630','#88a23e','#adcb4c','#d8e766','#fdffa1']
    if not v and k in ['nat-willow','pine','nat-spruce']:g=['#162b28','#194036','#265e44','#378558','#64a861','#9acc64','#d8eb75']
    if k not in ('bridge','nat-stream','nat-stream-bend','nat-water-lilies','nat-stone-circle'):
        O('#17132164',x,h-1-h//6,x-2,h//6)
    if k in ('tree','nat-oak','nat-birch','nat-apple','nat-willow'):
        bark=cream if k=='nat-birch' else brown
        beam(x,h-4,x,y,x//4,bark)
        if k=='nat-birch':
            for z in range(h-13,h-4,4):L(ink,x-2,z,x+1,z)
        for u in [-1,1]:beam(x,h-12,x+u*(x//2),y,4,bark)
        if k=='nat-oak':
            for a in (16,29,46,57):
                beam(x,55,a,67,5)
                beam(x,60,a,38,7)
            beam(x,66,x,36,13)
            L(dark,39,55,38,64,41,68,n=3)
            O(ink,34,58,3,4,dark)
        for j in range(11):
            a=j*2*pi/11;r=int(x*.34)+rnd(3)
            u=x+round((x-r-2)*cos(a));z=y-3+round((x-r-5)*sin(a))
            if k=='nat-oak':z=y-8+int((z-y)*.56)
            if k=='nat-birch':z=y-5+int((z-y)*.80)
            if k=='nat-willow':
                for i in range(-4,5,2):
                    L(g[rnd(1,5)],u+i,z,u+i-1,h-rnd(3,16),n=2)
            foliage(u,z,r,0)
        for u,z in [(.22,.12),(-.28,.02),(.16,-.33),(-.23,-.4),(-.04,-.14)]:
            foliage(x+int(u*x),y+int(z*x)-3,rnd(x//3,x//2),1)
        if k=='nat-birch':
            R(ink,20,33,27,45); R('#fffbe9',21,34,26,44)
            L('#c2c7bc',26,34,26,44,n=2)
            for b in (34,39,43):L(ink,21,b,23,b)
            for b in (36,41):L(ink,24,b,26,b)
        if k=='nat-oak':
            for a,b in ((14,30),(53,28),(39,38)):
                foliage(a,b,12)
                for i in (-2,3):
                    O('#eaaf4a',a+i,b+5,2,3,ink)
                    L(dark,a+i-2,b+3,a+i+2,b+3,n=2)
        if v==2:
            for i in range(x//3):
                u=rnd(x//2,x*3//2);z=rnd(x//2,x)
                O(g[5],u,z,4,2);L(g[6],u-3,z-1,u+1,z-1)
        if k=='nat-apple':
            for _ in range(13):
                a,b=rnd(9,39),rnd(9,35);O('#bb2622',a,b,2,2,dark);d.point((a-1,b-1),cream)
    elif k in ('pine','nat-spruce'):
        beam(x,44,x,18)
        for j in range(4 if k=='pine' else 3):
            b=(39 if k=='pine' else 36)-j*8;r=(21 if k=='pine' else 14)-j*3
            P(g[0],x,b-14,x+r,b,x+6,b-1,x,b+4,x-6,b,x-r,b+1)
            P(g[1+j//2],x,b-13,x+r-2,b-1,x+6,b-3,x,b+2,x-5,b-2,x-r+2,b)
            P(g[3],x,b-13,x,b-1,x-5,b-4,x-r+3,b-2)
            for q in range(-r+3,r-2,4):
                L(g[4+(q<0)],x+q,b-4,x+q//2,b-10,n=2)
    elif k in ('bush','nat-berry-bush','nat-hedge','nat-thorn-bush'):
        for a in range(10,w,16):foliage(a,12,10)
        for a in range(13,w-5,15):foliage(a,9,7,1)
        if k=='nat-thorn-bush':
            for a in range(7,44,6):L(dark,a,17,a+2,10,a-1,5,n=2);L(cream,a+1,11,a+5,8)
        if k=='nat-berry-bush':
            for a,b in ((6,10),(15,7),(12,15),(18,12)):
                O('#ee3452',a,b,2,2,'#741531')
                L('#ffddba',a-1,b-1,a,b-1)
    elif k=='nat-fern':
        for u,z in ((-10,13),(10,14),(-9,5),(8,7),(0,2)):
            for j in range(1,9):
                a=x+u*j//8;b=21-(21-z)*j//8
                r=min(2,8-j)
                L(g[0],a-r,b-1,a,b+1,a+r,b-1,n=3)
                L(g[3+(u<0)],a-r,b-2,a,b,a+r,b-2)
                d.point((a,b),g[5])
        for u,z in ((-10,13),(10,14),(-9,5),(8,7),(0,2)):
            L(g[3],12,21,12+u,z,n=2)
            for j in (2,4,6):
                a=x+u*j//8;b=21-(21-z)*j//8
                L(g[4+(u<0)],a-2,b-2,a,b,a+2,b-2)
    elif k in ('nat-grass','nat-cattails','nat-reeds'):
        for a in range(6,w-4,4):
            blades(a,20,16 if k=='nat-grass' else 9)
        if k=='nat-grass':
            for a,b in [(3,6),(16,1),(21,9)]:
                P(g[3],12,21,a,b,(12+a)//2+2,13)
                L(g[5],12,20,a,b)
        elif k=='nat-cattails':
            for a,b in ((5,7),(12,4),(18,8)):
                L(g[5],12,20,a,b,n=2)
                O('#af6537',a,b,2,4,ink); L('#ffcf75',a-1,b-2,a-1,b+1)
                if v==2: O(g[6],a,b-3,2,1)
        else:
            for a in range(5,w-2,7):
                b=rnd(3,9)
                L(g[5],a-2,18,a,b)
                P(pale,a,b+4,a-1,b+1,a+3,b-3,a+3,b+1,e=dark)
                L(cream,a,b+1,a+3,b-3)
    elif k in ('flowers','nat-wildflowers','mushrooms'):
        for a in range(0,w,24):
            for b in range(0,h,24):
                for u,z in ((8,7),(17,12),(6,16)):
                    i=a+u;j=b+z
                    if k=='mushrooms':
                        R(cream,i-1,j,i+1,j+6); O(['#d74127','#eb9525','#5faad5'][v],i,j,7-u//6,3,ink)
                        L(cream,i-2,j-1,i,j-1);d.point((i+2,j),cream)
                        if v==2:O('#f2ffff',i-1,j-2,4,1)
                    else:
                        if k=='nat-wildflowers':
                            i+=rnd(-3,4);j+=rnd(-3,3)
                        blades(i,j+5,4)
                        color=[[cream,'#ff7490','#ffe74a','#cdb0ff'],['#ffa030','#ff5541','#fff275','#ffbf31'],['#defdff','#b5caff','#ffffff','#afd9ff']][v][rnd(4)]
                        if v==2:O('#88bbd2',i,j+3,5,2)
                        bloom(i,j,color)
                        if k=='nat-wildflowers':O(color,i+4,j+3,1)
    elif k=='beehive':
        for i in range(5):
            a=6+i; O(dark,x,5+i*3,a,3,ink);O([gold,brown,silver][v],x-1,4+i*3,a-1,2)
        for b in (8,11,14,17):
            L(dark,4,b,20,b);L(pale,6,b-1,14,b-1)
        if v==2:O('#fffaff',11,4,7,3)
        O(ink,x,16,3)
        for a,b in [(3,4),(19,2)]:
            L(ink,a-1,b,a+1,b,n=2);d.point((a,b),pale);d.point((a+1,b-1),cream)
    elif k=='nat-leaf-pile':
        for _ in range(36):
            a,b=rnd(3,21),rnd(6,20)
            P([seasons[1],seasons[0],seasons[2]][v][rnd(2,6)],a-3,b-1,a,b+2,a+2,b-2,e=dark)
    elif k in ('rock','nat-moss-rock','nat-flat-stone'):
        stone(x,y+2,x-3,y-5)
        if k=='nat-moss-rock':
            moss(16,14,10);moss(27,27,6);moss(12,35,6)
            blades(37,37,6)
    elif k=='nat-pebbles':
        for a,b,r in ((7,7,6),(17,8,4),(13,15,5),(4,17,3),(20,18,2)):
            O(iron,a,b,r,r-1,ink);O(metal,a,b-1,r-1,r-2)
            L(silver,a-r+2,b-r+2,a,b-r+2)
            if v==1 and r>=4:moss(a-1,b-3,2)
            if v==2 and r>=4:L(ink,a,b-r+1,a-1,b,a+2,b+2)
    elif k=='nat-boulders':
        for a,b,r in ((.36,.42,.24),(.72,.48,.18),(.11,.68,.09),(.52,.73,.16),(.81,.78,.08)):
            stone(int(a*w),int(b*h),int(r*w),int(.88*r*w))
    elif k=='nat-stone-circle':
        for j in range(10):stone(x+round(27*cos(j*pi/5)),y+round(24*sin(j*pi/5)),7,9)
    elif k=='nat-stone-arch':
        for a in [10,61]:
            for b in [37,25,17]:stone(a,b,10,10)
        for a in (21,50,36):stone(a,11,12,9)
    elif k=='stalagmites':
        for a,b,t in ((12,37,28),(30,40,37),(21,45,23),(38,44,15)):
            P(iron,a-8,b,a,b-t,a+8,b-1,a,b+2,e=ink)
            P(silver,a-6,b-2,a,b-t+3,a-1,b-6)
            if v==1:moss(a,b-4,4)
    elif k in ('stump','nat-hollow-stump'):
        O(dark,x,14,10,8,ink)
        for a in range(6,19,4):L(brown,a,12,a-2,19,n=2)
        O(gold,x,9,10,7,ink);O(pale,x,9,8,5,dark)
        O(ink if k!='stump' else gold,x,9,6,4,dark);O(dark,x,9,2,1)
        if v==1:moss(8,13,5)
    elif k in ('log','nat-fallen-log','woodpile'):
        for b in ([7,16] if k=='woodpile' else [12]):
            t=4 if k=='woodpile' else 8
            O(dark,w-8,b,6,t,ink)
            plank(7,b-t,w-8,b+t)
            R(brown,w-10,b-t+1,w-6,b+t-2)
            if v==2:
                L(ink,12,b-1,17,b,24,b-2,27,b-1,34,b-1,n=2)
                L(pale,24,b-1,30,b+1)
            for _ in range(15):
                a=rnd(9,w-9);z=b+rnd(-t+1,t);L([dark,gold][rnd(2)],a,z,a+5,z)
            O(pale,7,b,t-2,t,ink);O(gold,7,b,t-3,t-2,dark);L(dark,6,b,8,b)
            if v==1:
                if k!='woodpile':moss(x,b-t+1,8)
                if k=='woodpile':
                    for a in (14,36):L(ink,a,b-t,a,b+t,n=4);L(pale,a,b-t,a,b+t,n=2)
        if k=='nat-fallen-log':
            beam(x,10,x+8,1,4)
            for j in (-1,1):
                beam(60,12,67,12+j*9,3)
                L(dark,63,12+j*5,71,12+j*6,n=2)
            beam(24,16,20,22,3)
        if k=='woodpile' and v==2:beam(25,4,42,21,3)
    elif k in ('nat-roots','nat-dead-tree','nat-brushwood'):
        if k=='nat-dead-tree':
            beam(24,44,22,17,8)
            for i in (6,16,32,41):
                beam(24,34,i,43,3)
                L(dark,i,42,i-3,45,n=2)
        if k=='nat-roots':
            for j in range(10):
                a=j*pi/5;u=24+int(cos(a)*21);z=24+int(sin(a)*20)
                q=x+int(cos(a+.5)*12);t=y+int(sin(a+.5)*12)
                beam(x,y,q,t,6);beam(q,t,u,z,3)
                L(dark,u,z,u-5,z+4,n=2)
                L(dark,q,t,q-6,t-7,n=2)
        for j in range(10):
            a,b=rnd(3,w-3),rnd(2,h-3)
            if k=='nat-dead-tree':
                b//=2
                if j%2:a=47-a
                L(dark,a,b,a+3,b+4,a+2,b+8,n=2)
            u,z=(a+x)//2+rnd(-7,7),(b+y)//2+rnd(-4,5)
            beam(x,y,u,z,3);beam(u,z,a,b,2)
            L(dark,u,z,u-5,z-5,n=2)
        if v==1:
            moss(x,y,6)
            moss(x-7,y+5,5)
            if k=='nat-dead-tree':moss(x+4,h-7,7)
    elif k in ('nat-water-lilies','nat-spring','pond','nat-lily-pond','nat-stream-bend','nat-stream'):
        if k!='nat-water-lilies':
            for j,c in enumerate(('#253c40','#766751','#8ba36a','#58b2ae','#388ba5','#28618a')):
                r=(24 if k=='nat-stream-bend' else x)-1-j*2
                if k=='nat-stream':R(c,x-r,0,x+r,h)
                elif k=='nat-stream-bend':
                    d.arc((-36-r,-36-r,36+r,36+r),0,90,c,2*r)
                else: O(c,x,y,r,r)
            for _ in range(22):
                a,b=rnd(-x+5,x-6),rnd(-y+4,y-4)
                if im.getpixel((x+a,y+b))[2]>125:L('#a2e6d9',x+a,y+b,x+a+rnd(2,7),y+b)
            if k=='nat-spring':stone(22,12,16,10);L('#79dfe3',23,13,23,27,n=5);O(cream,23,27,7,2)
            if k in ('pond','nat-lily-pond'):
                for a,b in [(8,23),(5,34),(57,14),(62,21),(50,63),(40,67),(20,63)]:
                    stone(a,b,4+rnd(3),4)
                blades(55,61,10);blades(14,20,7);blades(65,36,6)
                for a,b in [(24,17),(38,54),(17,43)]:
                    d.arc((a-5,b-2,a+5,b+2),5,150,'#59b7c6')
            if k=='nat-stream-bend':
                for a,b in [(11,13),(44,36),(31,49)]:stone(a,b,4,3)
            if k=='nat-stream':
                for a,b in [(4,22),(43,52)]:stone(a,b,4,4)
            if v==1:
                moss(11,13,4)
                if k=='nat-stream':moss(40,35,5);moss(7,49,4)
                elif k=='nat-stream-bend':moss(46,31,6);moss(20,51,4)
                else:moss(x,y*2-8,7);moss(w-9,y,6)
            if v==2:
                stone(9,16,8,7)
                if k=='nat-stream':stone(39,43,7,6)
                elif k=='nat-stream-bend':stone(22,46,7,6)
                else:stone(w-10,y+7,8,7)
        if 'lil' in k:
            for a,b in ((x-9,y-9),(x+10,y-1),(x-3,y+11)):
                d.pieslice((a-10,b-7,a+10,b+7),55,387,['#549544','#417336','#968247'][v],ink)
                L('#bbd75a',a-7,b-3,a,b-5,a+4,b-4)
                if v==1:moss(a-3,b+2,4)
                if v==2:L(dark,a-6,b+4,a-4,b,a,b-2)
                bloom(a,b-3,[cream,'#ffa4bc','#ffcb69'][v])
    elif k in ('bridge','boat','wagon','cart'):
        if k in ('wagon','cart'):
            for a in (5,42):
                beam(a,4,a,59,3)
                for b in [23,51]:
                    R(ink,a-4,b-9,a+4,b+9)
                    R(dark,a-3,b-8,a+3,b+8)
                    for j in range(b-7,b+9,3):L(brown,a-3,j,a+2,j)
                    stud(a,b)
            R(ink,9,12,38,61)
        for b in range(0,72,6):
            if k in ('wagon','cart') and (b<12 or b>60):continue
            a={'bridge':1,'boat':max(6,21-min(b,66-b)//2),'cart':9,'wagon':9}[k]
            if k=='bridge' and v==2 and b==42:continue
            plank(a,b,w-a-1,b+5,brown if b%12 else '#90552e')
            L(dark,21+rnd(3),b+3,24+rnd(3),b+3)
        if k=='boat':
            for j in (-1,1):
                pts=[(x+j*r,z) for r,z in [(1,1),(10,13),(17,29),(16,48),(10,60),(1,70)]]
                d.line(pts,ink,6);d.line(pts,brown,4);d.line(pts,gold,2)
            for b in (24,44):plank(9,b,39,b+6)
            if v==2:
                P(ink,15,31,22,28,29,33,27,42,22,38,16,41)
                L(gold,16,33,26,38);L(dark,13,30,22,44,n=2)
            if v==1:
                beam(5,58,41,13,2);L(gold,4,60,11,51,n=5)
                O('#f3e0b1',24,33,6,4,dark)
        else:
            for a in ((4,43) if k=='bridge' else (11,36)):
                beam(a,0 if k=='bridge' else 12,a,71 if k=='bridge' else 66,4)
                for b in ([4,34,67] if k=='bridge' else [16,62]):
                    O(ink,a,b,4);O(gold,a,b-1,3);O(dark,a,b-1,1)
                    if v==1:O(silver,a,b-1,2)
            if k=='wagon':
                for b in [47,35,23,11]:
                    d.rounded_rectangle((8,b,39,b+15),6,dark,ink)
                    d.rounded_rectangle((9,b,37,b+12),5,'#c9a46b')
                    d.rounded_rectangle((11,b,32,b+10),4,'#ecce8d')
                    L(cream,14,b+1,29,b+1)
                    if v==2:L(dark,32,b+3,29,b+7,32,b+9)
            if k=='cart' and v==1:
                for a,b in [(18,28),(29,38),(21,46)]:O(gold,a,b,7,7,dark);O(brown,a,b,5,5,ink)
            if v==2 and k=='wagon':
                P(ink,13,24,19,26,22,20,24,29,30,32,26,36,19,31,15,33)
                L('#93734f',14,37,17,42,15,51,n=2)
                moss(28,56,6)
            if v==2 and k=='cart':
                beam(10,55,34,21,3)
                moss(24,54,7)
                for a,b in [(13,26),(35,45)]:L(ink,a-2,b-5,a+2,b,a,b+5,n=2)
            if k=='wagon' and v==1:
                for b in (19,44):beam(8,b,39,b,3,dark);stud(11,b);stud(36,b)
                P('#a93d41',19,28,31,28,31,36,25,42,19,36,e=dark)
                L(pale,25,29,25,39,n=2);L(pale,21,33,29,33)
            if k=='bridge' and v==1:
                R(dark,12,3,35,68)
                R('#8e2934',13,4,34,67)
                for a in (15,32):L(pale,a,4,a,67)
                for b in (15,35,55):
                    L(gold,24,b-7,29,b,24,b+7,18,b,24,b-7,n=2)
                    O(pale,24,b,2)
            if k=='bridge' and v==2:
                beam(8,41,31,49,4)
                moss(9,9,6);moss(37,60,6)
    elif k=='tent':
        P(ink,1,42,15,6,35,3,46,36,30,43)
        P([gold,'#44859c',brown][v],16,7,34,5,44,35,30,40)
        P(pale,15,8,34,5,34,8,17,11,29,40,4,40)
        P('#cb8448',6,39,15,14,25,38)
        P(ink,8,39,15,18,22,39)
        P(dark,20,13,30,39,41,35,30,35)
        L(cream,5,37,15,9,26,35)
        for a,b in [(2,39),(29,40),(44,34)]: beam(a,b-2,a,b+4,2)
        beam(15,3,15,9,2)
        if v==1:
            P('#da4440',16,2,29,5,16,8,e=ink);L('#a52b32',16,11,27,40,n=2)
            R(dark,28,15,35,22);R(pale,29,16,34,21);L(ink,31,16,31,21)
        if v==2:
            P(dark,27,15,34,17,33,23,29,26,e=ink);blades(26,43,5)
    elif k=='bedroll':
        d.rounded_rectangle((2,3,21,45),6,dark,ink)
        d.rounded_rectangle((4,6,19,42),4,['#a6403b','#437b7d','#756557'][v],ink)
        d.rounded_rectangle((3,2,20,12),3,'#e7c68e',ink)
        L(cream,5,4,17,4)
        for b in (15,24,34):L(dark,6,b,15,b-1,18,b)
        L(gold,5,15,5,38)
        if v==1:plank(2,35,21,41);stud(11,38)
        if v==2:L(ink,16,17,12,22,14,26)
    elif k in ('campfire','torch','forge','cauldron'):
        if k=='torch':
            beam(12,22,12,10,4);plank(7,10,16,15,iron)
            if v==1:
                O(pale,12,14,4,1)
                P('#b43837',9,14,4,15,2,21,8,19,e=ink)
        if k=='campfire':
            for i in range(10):stone(12+round(9*cos(i*pi/5)),16+round(5*sin(i*pi/5)),3,2)
            beam(6,19,17,13,2);beam(17,19,6,13,2)
            if v==1:
                for a in (3,20):beam(a,8,a,19,2)
                L(iron,1,8,22,8,n=2); O(brown,12,8,4,3,dark)
        if k=='forge':
            R(ink,6,24,42,43)
            for j in range(3):
                for a in range(6,36,12):plank(a,24+6*j,a+11,29+6*j,metal)
            O(iron,x,24,21,13,ink);O('#8b3330',x,24,17,9,ink)
            for a in range(12,37,4):O('#fb6529' if v!=2 else metal,a,26,3,2,ink)
            if v==1:
                beam(3,27,41,38,3,silver)
                O('#d29244',36,31,8,8,ink);O(dark,36,31,5)
                for j in range(0,360,45):
                    t=pi*j/180;L(pale,36,31,36+round(7*cos(t)),31+round(7*sin(t)))
                O(ink,36,31,3)
                L(dark,39,21,45,17,n=3)
        if k=='cauldron':
            O(iron,x,14,10,8,ink);O(metal,x,9,11,6,ink)
            O(['#407841','#8539a3','#292632'][v],x,9,9,4,ink)
            L(silver,4,14,6,17,9,18)
            if v!=2:
                for a,b in [(8,8),(15,5),(11,3)]:O('#d7ff96' if v==0 else '#ffb0ec',a,b,1)
        else:flame(x,26 if k=='forge' else 16 if k=='campfire' else 12,8 if k=='forge' else 5 if k=='campfire' else 4)
        if k=='campfire' and v==1:
            L(ink,1,6,22,6,n=2);L(silver,2,5,21,5)
            O('#b54425',11,6,5,3,ink)
            for a in (8,11,14):L('#ffbb75',a,5,a+1,6)
        if k=='cauldron' and v==1:
            L(pale,5,15,11,17,18,15)
            O('#de67ef',11,17,2,2,ink)
            L(gold,16,10,21,1,n=2)
    elif k in ('anvil','signpost'):
        if k=='signpost':
            beam(x,22,x,1,4)
            P(brown,2,4,17,4,22,8,16,12,2,12,e=ink)
            L(gold,3,5,17,5);L(dark,5,9,16,9);stud(11,8)
            if v==1:P('#b83e39',21,13,6,13,2,16,6,19,21,19,e=ink)
            if v==2:
                P(ink,4,4,8,4,6,9,8,12,2,12);moss(10,19,5)
        else:
            plank(4,15,19,21);P(iron,1,5,21,5,21,11,17,11,15,14,18,18,7,18,9,14,8,11,5,10,e=ink)
            P(metal,2,6,20,6,20,9,15,9,14,13,10,13,9,10,5,9)
            L(silver,3,6,20,6,n=2)
            if v==1:beam(6,16,16,8,2);L(iron,13,6,19,11,n=4)
            if v==2:L(ink,15,5,12,8,15,11,12,15,n=2);moss(15,18,3)
    elif k in ('millstone','grindstone'):
        plank(2,h-8,w-3,h-2)
        wheel(x,y,x-4)
        if k=='millstone':
            for j in range(12):
                a=j*pi/6
                L(iron,x+int(cos(a)*11),y+int(sin(a)*11),x+int(cos(a+.2)*18),y+int(sin(a+.2)*18))
            O(metal,x,y,8,8,silver);O(ink,x,y,5);O(dark,x,y+1,3)
            for _ in range(22):
                a,b=rnd(9,39),rnd(9,39)
                if 100<(a-x)**2+(b-y)**2<325:d.point((a,b),silver)
        if k=='grindstone':
            for a in (4,19):beam(a,19,x,12,2)
        if v==1:
            beam(x,y,w-4,y-4,3);stud(w-4,y-4)
            if k=='millstone':
                beam(x,y,w-7,y-7,5)
                beam(w-7,y-7,w-7,y-16,5)
                stud(w-7,y-16)
            else:
                L(cream,2,4,11,8,n=3);L(gold,3,3,0,2,n=3)
        if v==2:
            L(ink,x,y-1,x+1,y//2,x-3,5,n=2)
            if k=='millstone':
                L(ink,x+4,25,35,27,39,23,43,24,n=2)
                moss(12,36,8)
            else:moss(6,19,4)
    elif k=='palisade':
        for a in range(4,71,8):
            b=rnd(1,6)
            if v==2 and a in (20,28,52):b=13
            P(brown,a-4,b+6,a,b,a+3,b+6,a+3,22,a-4,22,e=ink)
            L(gold,a,b+2,a-2,b+7,a-2,20);L(dark,a+1,b+7,a+1,20)
        plank(1,13,70,18,metal if v==1 else dark)
        if v==1:
            for a in range(5,72,8):stud(a,15)
    elif k in ('trough','workbench','weapon-rack','wardrobe','bookcase'):
        for a in [5,42]:beam(a,3,a,22,5)
        R(ink,1,2,46,20)
        for b in [2,8,14]:plank(1,b,46,b+6)
        if k=='trough':
            R(ink,4,5,43,15);R('#438b9e' if v!=2 else dark,5,6,42,14)
            for _ in range(8):
                a,b=rnd(6,37),rnd(7,14);L('#a4dcd2' if v!=2 else brown,a,b,a+4,b)
            if v==1:O(metal,38,10,5,5,ink);O(iron,38,10,3)
        if k=='workbench':
            R('#e2c189',6,5,21,15);L(ink,9,7,15,7,15,11,10,12)
            beam(26,16,35,6,2);L(iron,31,4,39,9,n=5);L(silver,30,3,39,8)
            if v==1:
                O(metal,14,10,7,6,ink);O(iron,14,10,3)
                for a in range(24,32,3):O(pale,a,7,1)
                plank(35,10,45,19,'#a13b2e');stud(40,14)
            if v==2:
                L(ink,17,5,12,12,17,16,n=2);moss(34,17,7)
        if k=='weapon-rack':
            R(ink,7,2,40,19);plank(1,13,46,18)
            for a in (8,18,29,39):
                if v==2 and a==29:continue
                L(ink,a,22,a,4,n=5)
                if a in (8,29):
                    P(silver,a-2,15,a-2,6,a,1,a+2,6,a+2,15)
                    L(metal,a+1,6,a+1,13,n=2)
                    L(gold,a-4,15,a+4,15,n=2)
                else:
                    P(silver,a-5,2,a,4,a+4,2,a+4,11,a,8,a-5,11)
                    L(iron,a-3,5,a+3,5,n=2)
                    L(gold,a,1,a,15,n=2)
                L(brown,a,17,a,20,n=2)
                if v==1:stud(a,21)
            if v==1:
                O(silver,24,12,10,10,ink);O('#932c3c',24,12,8)
                L(pale,24,5,24,19,n=2);L(pale,17,12,31,12,n=2);stud(24,12)
        if k=='wardrobe':
            for a in [4,24]:
                plank(a,3,a+19,19);R(dark,a+3,5,a+16,17);R(brown,a+4,6,a+15,16)
                stud(a+15 if a<22 else a+4,11)
                if v==1:
                    for b in [6,14]:L(silver,a,b,a+19,b,n=2)
            if v==2:L(ink,12,5,16,8,10,10,15,16,n=2)
        if k=='bookcase':
            for b in [3,12]:
                R(ink,3,b,44,b+6)
                for a in range(4,44,4):
                    if v==2 and a in (12,16,32):continue
                    R([brown,'#bc3835','#46868a',gold,'#9460a7'][rnd(5)],a,b+rnd(3),a+2,b+6);L(pale,a,b+5,a+2,b+5)
            if v==1:
                for a in [4,42]:beam(a,3,a,19,3,metal)
                L(silver,3,10,44,10,n=2)
                for a in (5,23,42):stud(a,10)
            if v==2:L(gold,13,17,17,12,n=3)
    elif k=='loom':
        for a in [6,41]:beam(a,2,a,45,6)
        for a in range(10,39,2):
            L(cream,a,5,a,41)
        for b in [4,17,39]:plank(1,b,46,b+5)
        R('#973748',11,23,36,37)
        for b in [25,29,33]:L(pale,11,b,36,b)
        for a in range(12,36,5):L('#3b7589',a,23,a,37,n=2)
        if v==1:beam(6,30,37,13,3);stud(6,30)
        if v==2:
            P(ink,19,23,24,27,28,23,25,34,19,37,21,30)
            for a in (18,22,27):L(dark,a,23,a-5,10,n=2)
    elif k in ('hay','haystack'):
        if k=='haystack':
            P(brown,2,42,6,20,19,4,30,6,40,19,45,42,e=ink)
            for _ in range(120):
                b=rnd(8,38);a=x+rnd(-b//2,b//2)
                L([pale,gold,brown][rnd(3)],a,b,a+(2 if a>x else -2),b+5)
            if v==1:
                beam(5,44,29,14,3)
                for a in (0,4,8):L(silver,24+a,17+a,32+a,6+a,n=2)
                L(iron,24,17,32,25,n=3)
            if v==2:
                moss(12,38,7);moss(32,41,8)
                O(ink,24,33,5,6);L(brown,16,29,26,23,34,29,n=3)
        else:
            d.rounded_rectangle((2,3,45,20),6,gold,ink)
            for _ in range(60):
                a,b=rnd(3,38),rnd(4,20);L([pale,brown][rnd(2)],a,b,a+7,b)
            for a in (10,37):beam(a,3,a,20,3,dark)
            if v==1:plank(21,1,26,22,iron)
            if v==2:
                for a in (16,21,26,30):L(pale,a,13,a+6,23,n=2)
    elif k in ('chest','crate'):
        for b in [3,9,15]:plank(1,b,22,b+6)
        if k=='crate':
            beam(3,4,20,19,3);beam(3,19,20,4,3)
            for a in [3,20]:
                for b in [4,19]:stud(a,b)
        else:
            d.rounded_rectangle((1,2,22,12),3,dark,ink)
            R(brown,2,5,21,10);L(gold,3,4,20,4,n=2)
            L(ink,2,11,21,11,n=2)
            R(ink,8,9,15,15);R(gold,9,9,14,14);R(ink,11,11,12,13)
        for a in (3,18):
            R(metal if v==1 or k=='crate' else gold,a,3,a+2,20)
            L(silver if v==1 else pale,a,4,a,19)
            if v==1:
                for b in (5,10,17):stud(a+1,b)
        if v==2:
            L(ink,6,4,10,7,7,10,n=2)
            L(ink,16,14,13,17,17,20)
    elif k=='barrel':
        O(dark,12,14,9,8,ink);R(brown,3,8,21,15)
        for a in [4,8,12,16,20]:L(dark,a,8,a,17)
        for b in ([10,14,18] if v==1 else [17]):d.arc((3,b-5,21,b+2),0,180,silver if v==1 else metal,2)
        O(gold,12,8,9,6,ink);O(brown,12,8,7,4,dark)
        for a in [8,12,16]:L(dark,a,5,a,11)
        L(pale,6,5,10,3,14,3)
        if v==2:L(ink,14,3,11,7,16,9,12,13,n=2)
    elif k=='rope':
        for a,b,r in ((11,12,10),(10,12,7),(10,12,4)):
            d.arc((a-r,b-r,a+r,b+r),0,359,dark,4);d.arc((a-r,b-r,a+r,b+r),0,359,gold,2)
            d.arc((a-r,b-r,a+r,b+r),172,282,pale)
        L(brown,11,12,16,18,22,19,n=3)
        if v==1:
            beam(5,13,15,4,4,metal);beam(12,19,20,12,4,silver)
        if v==2:
            for a in (13,17,21):L(pale,17,17,a,22)
    elif k=='coins':
        for a,b in [(7,14),(15,9),(16,19),(6,19)]:
            for j in range(rnd(1,5)):
                O(gold,a,b-j*2,5,2,dark);L(pale,a-3,b-j*2-1,a+2,b-j*2-1)
        if v==1:O(silver,12,13,5,4,iron);O(pale,12,13,2)
        if v==2:
            O(metal,8,12,5,5,ink);L(dark,9,8,7,12,10,16,n=2)
    elif k=='sack':
        P(gold,5,2,18,2,15,8,21,14,19,21,4,21,2,14,9,8,e=ink)
        O(brown,12,16,9,6,dark);O(gold,10,14,7,5)
        L(pale,6,15,7,11,10,10)
        L(dark,7,7,16,7,n=2)
        if v==1:beam(6,6,18,20,3,metal)
        if v==2:
            R(dark,11,12,17,18)
            for a in (12,15):L(pale,a,11,a,13);L(pale,a,17,a,19)
    elif k=='anchor':
        O(iron,x,7,6,6,ink);O(silver,x,7,4);O(ink,x,7,3)
        L(ink,x,11,x,42,n=7);L(metal,x,11,x,42,n=5);L(silver,x-1,13,x-1,41)
        L(iron,3,17,21,17,n=5);L(silver,3,15,21,15)
        for j in [-1,1]:
            P(metal,x,44,x+j*9,37,x+j*11,27,x+j*3,33,x+j*6,34,x,39,e=ink)
        if v==1:
            for b in (19,24,29):L(gold,8,b,16,b+2,n=3)
        if v==2:L(dark,13,26,20,22,21,16,n=3)
    else:raise KeyError(k)
