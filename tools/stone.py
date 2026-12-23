"""Pixel artwork for masonry and subterranean scenery."""
from PIL import ImageDraw,Image
import random, math

def draw(im,k,v):
    w,h=im.size
    d=ImageDraw.Draw(im)
    R=random.Random(k).randint
    ink='#201b29'
    rock=['#433c50 #71687a #a59a99 #e6d5b6','#373745 #676476 #9d9e9d #f5e6cc','#453744 #786059 #af9078 #dbc7a3'][v].split()
    wood='#512c2b #90502e #c97a40 #ffc576'.split()
    metal='#252435 #444257 #827e8f #cdc6c7'.split()
    gold='#68382a #aa5929 #e6a43b #fff298'.split()
    a=wood if 'wood' in k else '#612b30 #9a4130 #cf6747 #faa474'.split() if 'brick' in k else rock
    def box(x,y,X,Y,c,b=None):d.rectangle((x,y,X,Y),c,b)
    def oval(x,y,r,s,c,b=None):d.ellipse((x-r,y-s,x+r,y+s),c,b)
    def line(p,c,n=1):d.line(p,c,n)
    def poly(p,c,b=ink):d.polygon(p,c,b)
    def brick(x,y,W=12,H=8,c=a):
        X,Y=x+W-1,y+H-1
        box(x,y,X,Y,c[0],ink)
        box(x+1,y+1,X-2,Y-2,c[1])
        line([x+1,Y-2,x+1,y+1,X-2,y+1],c[2])
        line([x+2,y+1,x+W//2,y+1],c[3])
        if W>6 and H>=6:
            u=R(x+2,X-4)
            line([u,y+3,u+2,y+3],c[0])
            if c==wood:line([x+3,Y-2,X-2,Y-2],c[2])
    def stone(x,y,r,s,c=rock):
        p=[(x-r,y),(x-r//2,y-s+1),(x+r//3,y-s),(x+r,y-s//4),(x+r-1,y+s//2),(x,y+s),(x-r+1,y+s//2)]
        poly(p,c[0])
        poly([p[0],p[1],p[2],p[3],(x+1,y+s//2),(x-r//2,y+1)],c[1],None)
        poly([p[0],p[1],p[2],(x,y-s//3)],c[2],None)
        line(p+[p[0]],ink)
        line([x-r//2,y-s+2,x,y-s+1],c[3])
    def gem(x,y,r,H,t,c):
        u=x+t
        poly([(x-r,y-2),(u-r//2,y-H+4),(u,y-H),(u+r//2,y-H+3),(x+r,y-4),(x,y)],c[0])
        poly([(x-r+1,y-3),(u-r//2+1,y-H+4),(u,y-H+2),(x,y-3)],c[2],None)
        line([u,y-H+2,x,y-3],c[3])
        line([x-r+1,y-3,x,y-1,x+r-1,y-4],c[1])
    if k.startswith('mod-') or k.startswith('cv-wall'):
        path={'side':'NS','straight':'WE','corner':'ES','tee':'WES','cross':'WNES','end':'W'}[k.split('-')[-1]]
        for dr in path:
            for i in (0,6):
                x,y={'N':(12,i+3),'S':(12,21-i),'E':(21-i,12),'W':(i+3,12)}[dr]
                if k.startswith('cv'):stone(x,y,5,5)
                elif dr in 'NS':brick(6,y-3,12,6)
                else:brick(x-3,6,6,12)
        if k.startswith('cv'):stone(12,11,6,6)
        else:
            # Continuous coping follows the wall, so turns read even at low zoom.
            for dr in path:
                X,Y={'N':(12,0),'S':(12,23),'E':(23,12),'W':(0,12)}[dr]
                line([12,12,X,Y],a[1],6)
                line([11,11,X-1,Y-1],a[2],3)
                line([11,11,X-1,Y-1],a[3])
            if len(path)!=2 or 'corner' in k:
                brick(8,8,8,8,gold if v==1 else a)
            if 'end' in k:brick(14,5,5,14,metal)
            if 'wood' in k:
                for dx,dy in [(0,0),(2,2)]:d.point((11+dx,11+dy),ink)
    elif k in ('gw-stone-wall','gw-brick-wall','gw-ruined-wall','gw-wall-corner','gw-watchtower','gw-stone-barricade'):
        for j in range(3):
            for x in range(-6*(j%2),w,12):
                if 'ruined' in k and abs(x-30)<(2-j)*13:continue
                if 'barricade' in k and j==0 and x%24:continue
                brick(x,2+j*7,12,7)
        if h==48:
            for x in ([0,36] if 'tower' in k else [0]):
                for y in range(12,48,9):brick(x,y,12,9)
            if 'tower' in k:
                for x in range(12,36,12):brick(x,39,12,9)
                box(10,10,37,37,ink)
                for y in range(11,37,6):brick(11,y,26,6,wood)
                # A little turret with a four-sided tiled roof.
                for i in range(4):
                    q=10+i*3
                    c=['#28283c','#364160','#476580','#628bb0'] if v!=2 else rock
                    box(q,q,47-q,47-q,c[0],ink)
                    poly([(q+1,q+1),(46-q,q+1),(24,24)],c[3],None)
                    poly([(q+1,q+1),(q+1,46-q),(24,24)],c[2],None)
                    line([q,q,24,24,47-q,q],c[1])
                brick(20,20,8,8,gold)
                for x in (0,35):
                    for y in (0,35):brick(x,y,13,13)
    elif k in ('gw-arch-gate','gw-ruined-gate','cv-arch'):
        oval(36,29,29,17,ink)
        box(12,31,59,46,ink)
        for i in range(15):
            x=36+int(math.cos(i*math.pi/14)*27)
            y=30-int(math.sin(i*math.pi/14)*22)
            if 'ruined' in k and 4<i<9:continue
            if k=='cv-arch':stone(x,y,8,7)
            else:brick(x-7,y-6,14,12)
        for x in (2,56):
            for y in (27,37):
                if k=='cv-arch':stone(x+7,y+4,8,6)
                else:brick(x,y,14,10)
        if k=='gw-arch-gate':brick(29,1,14,17,gold if v==1 else rock)
        if 'ruined' in k:
            for i in range(9):stone(R(18,54),R(36,42),6,5)
    elif k in ('gw-blue-brazier','gw-wall-torch'):
        brick(7,7,10,16,wood)
        brick(3,12,18,7,metal)
        c=('#165391','#1fbbff','#9ff8ff') if 'blue' in k else ('#cb3824','#ff9620','#fff577')
        for x,y in [(8,5),(14,4),(10,0)]:
            poly([(x,14),(x-3,y+5),(x,y),(x+4,12)],c[0])
            line([x,y+3,x+1,13],c[1],3)
            line([x+1,10,x+1,13],c[2])
    elif k.startswith('gw-') and 'column' in k:
        for r,y in [(11,14),(8,11),(10,8),(7,8)]:
            if 'round' in k:
                oval(12,y,r,r*2//3,rock[1],ink)
                d.arc((13-r,y-r*2//3+1,11+r,y+r*2//3-1),180,310,rock[3])
            else:brick(12-r,y-6,2*r,13)
        if 'broken' in k:
            im.paste((0,0,0,0),(0,0,24,8))
            stone(9,12,8,5);stone(17,14,5,5)
    elif k=='gw-stone-blocks':
        for i in range(14):brick(R(1,31),R(5,37),16,10)
    elif k.startswith('gw-'):
        iron='iron' in k or 'port' in k
        c=metal if iron else wood
        steel='#262739 #51566d #a2b4bc #edf4db'.split()
        if 'port' in k:
            for y in (1,9,16):brick(0,y,w,4,steel)
            for x in range(2,w,9):
                brick(x,0,5,20,steel)
                poly([(x-1,18),(x+2,23),(x+5,18)],steel[2])
                for y in (3,10,17):oval(x+2,y,1,1,gold[2],ink)
        elif iron:
            for x in range(1,w,8):
                y=0 if 'gate' not in k or x<12 or x>54 else int(5-abs(x-33)/6)
                box(x+1,y+3,x+4,22,steel[2],ink)
                poly([(x-1,y+5),(x+2,y),(x+6,y+5)],steel[3])
            for y in (8,17):brick(0,y,w,4,steel)
        else:
            for x in range(0,w,6):
                y=R(4,9) if 'barricade' in k else R(0,3)
                brick(x,y,6,23-y,wood)
                if 'barricade' in k:poly([(x,y),(x+2,y-5),(x+5,y)],wood[3])
                line([x+2,y+4,x+2,18],wood[2])
            if 'barricade' in k:
                for x in range(-4,w,12):
                    line([x,22,x+10,5],ink,6)
                    line([x,22,x+10,5],wood[2],3)
            for y in (6,17):brick(0,y,w,4,metal if 'gate' in k else wood)
        if 'gate' in k:
            for x in (0,w-10):
                brick(x,0,10,24,rock)
                brick(x-1,0,12,6,steel)
                brick(x-1,18,12,6,steel)
            step=(w-20)//2 if 'double' in k else w-20
            for x in range(10,w-10,step):
                y,Y=(19,4) if x==10 else (4,19)
                line([x,y,x+step-1,Y],ink,5)
                line([x,y,x+step-1,Y],steel[2] if iron else wood[3],2)
            if 'double' in k:
                line([48,0,48,23],ink,3)
                for x in (40,56):
                    oval(x,12,5,6,ink)
                    oval(x,12,4,5,None,gold[2])
                    oval(x,8,1,1,gold[3])
            else:
                brick(w//2-6,6,12,13,gold)
                oval(w//2,11,2,2,ink)
                line([w//2,12,w//2,15],ink,2)
    elif k=='cv-chasm':
        p=[(24+R(-7,7),y) for y in range(7,68,7)]
        for x,y in p:
            for i in (-11,11):stone(x+i,y,6,6)
        for n,c in [(16,ink),(8,'#0f0a19'),(3,'#05030a')]:line(p,c,n)
    elif k in ('cv-spring','cv-pool'):
        for i in range(22):
            t=i*.286
            stone(w//2+round((w//2-7)*math.cos(t)),24+round(17*math.sin(t)),6,5)
        for i,c in enumerate(['#143343','#267182','#40bcc0','#216681']):oval(w//2,24,w//2-6-i*3,17-i*3,c)
        for _ in range(12):
            x,y=R(14,w-18),R(16,32)
            line([x,y,x+3,y],'#abf7db')
        if 'spring' in k:
            stone(24,10,13,9)
            for i in range(3):line([20+i*3,9,20+i*3,25],['#274e6f','#49b8da','#d2ffff'][i],3)
            oval(23,26,10,3,None,'#e8ffff')
    elif 'crystal' in k or 'stal' in k or k=='cv-geode':
        c=rock
        for key,p in [('green','144843 148461 48df90 c2ffbc'),('red','781e48 c53150 ff7159 fff296'),('blue','252669 245fc7 38cbff daffff'),('violet','452061 7232be d87aff ffe6ff'),('field','174369 3779be 44e5db e3fffd'),('geode','462452 9c3791 e268d6 fce9ff')]:
            if key in k:c=['#'+u for u in p.split()]
        if 'geode' in k:
            stone(24,24,22,23)
            oval(24,25,17,16,ink,c[1])
        for x in range(7,w-5,14 if 'cluster' in k or 'field' in k else w):
            if 'cluster' not in k and 'field' not in k:x=w//2
            y=h-5
            cluster="cluster" in k or "field" in k
            gem(x,y,6 if w==24 or cluster else h//5,R(22,h-8) if cluster else h-8,0,c)
            for i in [-1,1]:gem(x+i*4,y+2,4 if cluster else h//7,R(h//3,h//2+3),i*4,c)
        for x in range(5,w-4,7):stone(x,h-4,4,2 if w==24 else 3)
        if 'stalactite' in k:im.paste(im.transpose(Image.Transpose.FLIP_TOP_BOTTOM))
    elif k=='cv-shelf-fungus':
        stone(24,10,23,10)
        for x,y,r in [(11,8,10),(34,10,12),(21,15,10)]:
            for n,color in enumerate([ink,'#f8de98','#a4481d','#e5923f','#763823']):
                d.pieslice((x-r+n,y-7+n,x+r-n,y+7-n),0,180,color)
    elif 'mushroom' in k:
        c=wood if 'glow' not in k else ['#183c66','#198eae','#40ffe5','#f1fffd']
        for x,y,r in ([(12,10,10)] if 'brown' in k else [(9,7,7),(16,14,6)]):
            brick(x-2,y,6,23-y,rock)
            oval(x,y,r,r//2,c[0],ink)
            oval(x,y-2,r-1,r//2,c[2],ink)
            oval(x-2,y-3,2,1,c[3])
    elif k=='cv-bones':
        for i in range(5):
            x,y=R(4,30),R(4,18)
            for n,c in [(5,ink),(3,'#dfcc99')]:line([x,y,x+12,22-y],c,n)
        oval(24,9,8,7,'#fff3be',ink)
        box(20,13,28,17,'#d5b989',ink)
        for x in (21,27):oval(x,10,2,2,ink)
    elif k=='cv-bat-roost':
        stone(12,5,11,4)
        for x,y in [(7,8),(16,10)]:
            oval(x,y+5,5,6,'#39273f',ink)
            line([x-3,y+3,x+2,y+7],'#815577')
            for i in [-2,2]:
                line([x+i,y+9,x+i*2,y+13],ink,2)
                d.point((x+i,y+8),'#ff8145')
    elif k in ('cv-boulder','cv-column','cv-cracked-slab','cv-ore-vein'):
        stone(24,h//2,22,h//2-2)
        if k=='cv-boulder':
            poly([(5,27),(23,19),(31,5),(29,20),(22,28)],rock[2],None)
            line([7,19,14,9,24,7],rock[3],2)
            for x,y in [(14,19),(34,25),(29,31),(20,15),(38,20)]:
                line([x,y,x+3,y-1],rock[0])
                d.point((x,y+1),rock[2])
            stone(9,37,7,5);stone(39,35,5,4)
        if 'column' in k:
            for i in range(4):stone(24,33-i*7,14,10)
            for x in (12,19,25,33):
                line([x,15,x-2,35],rock[0],3)
                line([x+1,14,x-1,34],rock[2])
            stone(24,10,16,9)
        if 'cracked' in k:
            im.paste((0,0,0,0),(0,0,w,h))
            poly([(2,16),(15,5),(43,7),(46,31),(34,41),(4,38)],rock[0])
            poly([(2,16),(15,5),(43,7),(44,24),(33,34),(3,31)],rock[2])
            line([5,16,16,7,40,9],rock[3],2)
            line([14,8,26,18,19,25,28,29,24,39],ink,3)
            line([26,18,33,18,40,12],ink,2)
            line([19,25,14,22,7,24],ink)
        if 'ore' in k:
            for i in range(6):stone(10+i*5,R(8,15),4,3,gold)
    else:
        for i in range(26):
            r=R(3,6 if h==48 else 5)
            stone(R(r,w-r-1),R(r,h-r-1),r,r)
    if k=='cv-moss' or v==1 and k.startswith('cv'):
        for i in range(w if k=='cv-moss' else w//3):
            x,y=R(3,w-4),R(4,h-4) if k=='cv-moss' else R(h-10,h-4)
            if k=="cv-bat-roost":y=R(3,6)
            if im.getpixel((x,y))[3]:
                oval(x,y,3,2,'#38532d',ink)
                line([x-2,y,x,y-1,x+1,y-1],'#a4cd4a' if v==1 else '#79983b')
    elif v==1 and k in ('gw-wall-torch','gw-blue-brazier'):
        brick(5,15,14,6,gold)
    elif v==1 and 'gate' in k and h==24:
        for x in (4,w-6):oval(x,11,3,4,'#32c3c9',gold[2])
    elif v==1 and k.startswith('mod-'):
        oval(12,12,3,3,gold[2],ink)
        oval(12,12,1,1,'#35dbda')
    elif v==1:
        for x in range(11,w,24):
            if im.getpixel((x,12))[3]:
                poly([(x,7),(x+4,12),(x,17),(x-4,12)],gold[2])
                oval(x,12,1,2,'#49d7db',ink)
    if v==2:
        # Desaturate weathered timbers, masonry and iron fittings.
        for y in range(h):
            for x in range(w):
                red,g,b,alpha=im.getpixel((x,y))
                if alpha and red>45:
                    mean=(red+g+b)//3
                    im.putpixel((x,y),((red+mean)//2,(g+mean)//2,(b+mean)//2,alpha))
        for _ in range(w//6):
            x,y=R(3,w-4),R(3,h-6)
            for i,j in [(0,0),(1,1),(0,2),(-1,3),(0,4)]:
                if im.getpixel((x+i,y+j))[3]:d.point((x+i,y+j),ink)
    alpha=im.getchannel('A').point(lambda a:a//2)
    shadow=Image.new('RGBA',im.size)
    shadow.paste((21,13,25,255),(1,2,w+1,h+2),alpha)
    im.paste(Image.alpha_composite(shadow,im))
