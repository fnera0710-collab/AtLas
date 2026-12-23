"""Furniture, tableware and dungeon tiles. Coordinates in 24px grid units."""
from PIL import ImageDraw, Image
from math import sin,cos,pi
from random import Random

def draw(im,k,v):
    W,H=im.size
    X,Y=W//2,H//2
    d=ImageDraw.Draw(im)
    rng=Random(k)
    ink='#251c29'; shade='#523134'; honey='#d58942'; sun='#ffdb83'; cream='#fff6d8'
    gold='#ecac3b'; red='#ac3941'; fire='#ff7230'; leaf='#79ad43'
    deep,lo,mid,hi,pale=[
      ('#37303e','#594d59','#827882','#aca59d','#e0d6bb'),
      ('#242139','#453660','#61517b','#9b84b5','#dfc9ed'),
      ('#333833','#515044','#797760','#a7a075','#d9ce9f')][v]
    timber,plank,edge=[('#773d28','#b56732','#efab57'),('#653037','#9d4432','#ffbb51'),('#544039','#8a6650','#bca17a')][v]
    cloth,fold,lit=[('#a33338','#682335','#db5542'),('#30659a','#233660','#52a7bb'),('#7b734a','#49483d','#ae996a')][v]
    glow=['#ffb34d','#60fff3','#c4e16c'][v]
    def B(x,y,r,b,c,o=None):d.rectangle((x,y,r,b),c,o)
    def E(x,y,a,b,c,o=None):d.ellipse((x-a,y-b,x+a,y+b),c,o)
    def P(points,c,o=ink):d.polygon(points,c,o)
    def L(points,c,n=1):d.line(points,c,n)
    def gem(x,y,r,c):
        P([(x,y-r),(x+r,y),(x,y+r),(x-r,y)],c,ink if r>2 else None)
        B(x,y-r+1,x,y,cream)
    def bevel(x,y,r,b,colors=None):
        a,m,h=colors or (lo,mid,hi)
        B(x,y,r,b,a,ink)
        B(x+1,y+1,max(x+1,r-2),b-2,m)
        L([(x+1,b-2),(x+1,y+1),(r-2,y+1)],h)
    def wood(x,y,r,b):
        bevel(x,y,r,b,(timber,plank,edge))
        for j in range(y+5,b-1,5):
            L([(x+1,j),(r-1,j)],timber)
            L([(x+2,j+1),(r-3,j+1)],edge)
        for t in range(max(2,(b-y)*(r-x)//45)):
            a=rng.randint(x+2,r-4);z=rng.randint(y+2,b-2)
            L([(a,z),(a+2,z)],rng.choice([timber,edge]))
        for a in (x+2,r-2):
            for j in (y+2,b-2):B(a,j,a,j,shade)
        if v==1:
            d.rectangle((x+3,y+2,r-3,b-2),outline=gold)
            for a in range(x+6,r-4,7):gem(a,(b+y)//2,2,sun)
        if v==2:
            for a in range(x+4,r-3,13):L([(a,y),(a+2,y+3),(a+1,y+4),(a+2,y+6)],shade)
    def cushion(x,y,r,b):
        bevel(x,y,r,b,(fold,cloth,lit))
        for j in range(y+4,b-1,7):
            for i in range(x+4,r-1,7):
                if v==1:gem(i,j,2,gold)
                elif v==2:L([(i-1,j-2),(i+1,j),(i,j+2)],fold)
                else:B(i,j,i+1,j+1,fold);B(i,j,i,j,lit)
    def flame(x,y):
        P([(x-4,y),(x-5,y-5),(x-3,y-4),(x-1,y-11),(x+2,y-5),(x+4,y-8),(x+5,y-2),(x+2,y+1)], [red,'#2878d4','#588336'][v])
        P([(x-3,y),(x,y-7),(x+3,y),(x,y+1)],glow,None)
        B(x,y-3,x+1,y,cream)
    def ring(x,y,r,n=8):
        for i in range(n+1):
            a=2*pi*i/n
            yield (round(x+cos(a)*r),round(y+sin(a)*r))
    def rune(x,y,s=3):
        L([(x,y+s),(x,y-s),(x+s,y),(x,y+1),(x-s,y-2)],glow)
        B(x,y,x,y,cream)
    def skull(x,y):
        E(x,y,4,4,pale,ink);B(x-2,y+2,x+2,y+4,pale)
        for a in (-2,1):B(x+a,y,x+a+1,y+1,ink);B(x+a,y+4,x+a,y+4,lo)
        B(x,y+2,x,y+2,ink)
    if k in ('table','long-table','counter','bench','desk'):
        y=5 if k=='bench' else 2
        b=15 if k in ('counter','bench') else H-6
        for x in [4,W-9]:bevel(x,b-1,x+4,b+4,(shade,timber,plank))
        if k=='counter':
            B(3,11,W-4,21,shade,ink)
            for x in range(4,W-10,11):bevel(x,13,x+9,20,(shade,timber,plank))
        wood(1,y,W-2,b)
        if k=='desk':
            P([(14,4),(26,6),(23,16),(11,14)],cream,shade)
            for a in [7,9,11]:L([(15,a),(21,a+1)],plank)
            E(33,13,3,3,deep,ink);P([(32,11),(36,3),(41,2),(38,8)],pale)
        if k=='long-table':cushion(29,1,42,19)
        if k=='counter':
            for a in (8,15,56,62):
                B(a-2,5,a+2,12,['#537e40','#398994','#865638'][v],ink)
                B(a-1,2,a+1,5,ink);B(a,2,a,4,sun);B(a-1,7,a+1,9,cream)
            for x in (26,34,42):E(x,20,3,3,plank,ink);E(x,19,3,2,cloth,shade)
    elif k=='stool':
        for top,bottom in ((8,4),(16,20)):
            L([(top,10),(bottom,21)],ink,5)
            L([(top,10),(bottom,20)],plank,3)
            L([(top,11),(bottom,19)],edge)
        B(6,15,18,17,timber,ink)
        E(12,9,10,6,shade,ink);E(12,7,10,6,plank,ink)
        E(12,7,8,4,None,edge)
        for x in [7,16]:B(x,7,x+1,8,timber)
        if v==1:gem(12,7,4,gold)
        if v==2:L([(10,2),(13,6),(11,7),(12,10)],shade)
    elif k=='round-table':
        r=X-3
        E(X,Y+1,r,r,shade,ink);E(X,Y-2,r,r-1,plank,ink)
        E(X,Y-2,r-2,r-3,None,edge)
        for j in range(-r+5,r-3,5):
            a=int(((r-2)**2-j*j)**.5)
            L([(X-a,Y+j-2),(X+a,Y+j-2)],timber)
        if v==1:
            L(list(ring(X,Y-2,r-4)),sun);gem(X,Y-2,4,gold)
        if v==2:L([(X,1),(X+3,6),(X,10),(X+1,Y)],shade)
    elif k in ('bed','double-bed'):
        wood(2,1,W-3,46);B(4,5,W-5,41,cream,shade)
        for i in range(0,W,24):bevel(i+5,6,i+18,14,('#b99c81','#efdbb5',cream))
        cushion(3,16,W-4,40);B(4,17,W-5,19,lit);B(4,37,W-5,38,fold)
        for x in (2,W-5):B(x,1,x+2,5,edge,ink);B(x,41,x+2,46,edge,ink)
    elif k in ('chair','throne','sofa'):
        high=1 if k=='throne' else 3
        wood(3,high,W-4,19)
        cushion(5,high+1,W-6,11)
        cushion(4,11,W-5,20)
        for x in [1,W-6]:
            bevel(x,9,x+4,19,(shade,plank,edge))
            if k=='throne':gem(x+2,6,3,gold)
        if k=='throne':gem(12,5,5,gold);gem(12,5,2,red)
        if k=='sofa':
            B(23,5,24,19,fold)
            for a in (8,39):gem(a,11,5,edge)
        if k=='chair':
            B(4,1,19,4,plank,ink);B(5,2,18,2,edge)
            for a in [4,18]:B(a,4,a+1,11,timber)
            B(2,19,5,22,plank,ink);B(18,19,21,22,plank,ink)
    elif k=='rug':
        for i in range(3,46,3):L([(i,1),(i,70)],sun if v!=2 else edge,2)
        B(2,4,45,67,cloth,ink)
        for t,c in enumerate([sun,fold,lit,fold]):d.rectangle((4+t,6+t,43-t,65-t),outline=c)
        for y in (18,36,54):
            for r,c in [(10,fold),(8,lit),(5,cloth),(3,sun)]:gem(24,y,r,c)
        for x in (10,37):
            for y in range(11,64,7):gem(x,y,2,sun)
        if v==2:
            for i in (12,39,45):P([(0,i),(8,i+2),(0,i+5)],(0,0,0,0),None)
    elif k=='bathtub':
        d.rounded_rectangle((2,1,21,46),9,plank,ink)
        d.rounded_rectangle((4,3,19,43),7,edge,timber)
        d.rounded_rectangle((5,5,18,42),6,['#5fbabd','#388ac0','#689488'][v],ink)
        for x,y in [(9,12),(13,10),(8,19),(14,29),(11,35)]:
            E(x,y,2,2,None,cream)
        for j in [8,37]:B(1,j,3,j+2,lo);B(20,j,22,j+2,lo)
    elif k in ('oven','stove'):
        bevel(2,3,45,H-3)
        if k=='oven':
            E(24,21,19,19,mid,ink);E(23,20,16,16,None,hi)
            bevel(14,1,32,10);B(17,3,29,6,ink)
            for p in range(8,42,8):bevel(p,25,p+6,40)
            E(24,32,10,10,deep,ink);B(14,32,34,42,ink)
            for p in [19,28,23]:flame(p,40)
        else:
            for a in [11,25]:
                E(a,11,7,7,deep,ink);E(a,11,5,5,None,glow);E(a,11,3,3,None,hi)
            bevel(34,6,43,18);B(36,9,41,15,ink);B(38,11,39,14,fire)
    elif k in ('door','trapdoor','cage'):
        if k=='door':
            E(12,10,9,9,mid,ink);bevel(2,9,21,22)
            E(12,10,6,7,plank,ink);B(6,10,18,21,plank,ink)
            for x in [9,12,15]:L([(x,6),(x,20)],timber)
            for y in (10,17):
                B(5,y,11,y+1,deep);B(6,y,6,y,hi)
            E(16,14,2,2,gold,ink);B(15,13,15,13,cream)
            B(1,21,22,22,lo,ink)
        elif k=='trapdoor':
            wood(2,2,21,21)
            for a in (4,17):bevel(a,3,a+2,20)
            E(12,14,3,3,None,ink);E(12,13,3,3,None,sun)
        else:
            bevel(2,2,45,45);B(5,6,42,40,deep,ink)
            for x in range(6,44,6):bevel(x,4,x+3,42)
            for j in (7,33):bevel(3,j,44,j+4)
            bevel(18,18,29,29);E(24,23,2,2,ink);B(23,24,24,27,ink)
    elif k in ('coffin','sarcophagus','grave'):
        if k=='grave':
            for _ in range(100):
                x,y=rng.randint(5,18),rng.randint(10,43)
                E(x,y,2,2,rng.choice([shade,timber,plank]))
            E(12,9,8,8,mid,ink);bevel(4,8,20,21)
            B(11,4,13,15,deep);B(7,8,17,10,deep)
            bevel(2,19,21,24)
        else:
            for a,c in enumerate([ink,lo,hi,mid] if k=='sarcophagus' else [ink,shade,edge,plank]):
                P([(6+a,1+a),(17-a,1+a),(22-a,12),(17-a,46-a),(6+a,46-a),(1+a,12)],c,None)
            if k=='coffin':
                B(10,9,13,33,shade);B(5,15,18,18,shade);B(11,10,12,31,gold);B(6,16,17,17,gold)
            else:
                skull(12,11);B(8,17,15,35,deep,ink)
                for i in range(19,34,4):L([(8,i),(15,i+2)],gold,2)
    elif k in ('pillar','fallen-pillar'):
        if k=='pillar':
            bevel(2,6,21,22);E(12,12,9,9,mid,ink);E(12,9,9,8,hi,ink);E(12,9,6,5,mid,lo)
        else:
            bevel(4,4,66,19)
            for j in (6,11,15):L([(5,j),(65,j)],hi,2)
            for i in (1,6,60,65):bevel(i,2,i+5,21)
            L([(37,4),(33,11),(38,12),(31,19)],ink,2)
    elif k=='stairs':
        B(3,1,44,70,ink)
        for i in range(10):
            x=5+(9-i)//2;y=i*7+2
            bevel(x,y,47-x,y+5,(deep,lo,mid) if i<4 else None)
        for x in (1,42):
            for y in range(2,68,10):bevel(x,y,x+4,y+8)
    elif k in ('fountain','well'):
        r=X-3
        E(X,Y+2,r,r-1,lo,ink);E(X,Y-1,r,r-1,hi,ink)
        for a,b in zip(ring(X,Y,r),ring(X,Y,r-6)):L([a,b],lo,2)
        E(X,Y,r-6,r-6,'#19516a',deep);E(X,Y,r-9,r-9,'#3aa2b3',lo)
        if k=='fountain':
            for a,b in ring(X,Y,19):
                L([(a,b),(X,Y-10)],'#9beaed',2);E(a,b,4,2,None,cream)
            E(36,32,12,12,mid,ink);E(36,28,10,10,hi,ink)
            E(36,28,7,7,'#4fbfd1',lo);gem(36,25,6,cream)
        else:
            for x in (3,39):bevel(x,11,x+5,29,(shade,timber,plank))
            B(2,12,45,16,plank,ink);L([(24,16),(24,32)],sun,2)
            for a in range(17,30,3):B(a,11,a+1,17,edge)
            bevel(19,29,29,37,(shade,timber,plank));E(24,30,5,2,shade,ink)
    elif k=='altar':
        bevel(1,6,46,21);bevel(3,2,44,16);B(16,3,30,19,red,shade)
        gem(23,10,5,gold)
        for x in (8,39):E(x,11,3,3,lo,ink);B(x-1,5,x+1,10,cream);gem(x,4,2,fire)
    elif k=='candelabra':
        B(6,19,18,21,gold,ink);B(10,7,13,19,gold,shade)
        L([(4,9),(4,13),(12,16),(20,13),(20,9)],gold,2)
        for x,y in [(4,7),(12,4),(20,7)]:
            B(x-1,y,x+1,y+4,cream);gem(x,y-2,2,glow)
    elif k=='brazier':
        for a in (5,16):B(a,14,a+2,21,mid,ink)
        E(12,14,10,7,lo,ink);E(12,12,10,4,red,ink);flame(12,13);B(5,16,18,17,hi)
    elif k in ('statue','necromancer-grave','necromancer-temple'):
        if k=='statue':
            bevel(3,17,20,22);P([(4,18),(6,8),(17,8),(19,18)],mid)
            E(12,6,5,5,hi,ink);L([(11,6),(15,6)],lo)
            B(17,3,18,17,hi);P([(16,4),(18,0),(20,4)],pale)
            B(12,7,13,10,pale)
            P([(2,9),(8,8),(13,10),(11,16),(7,19),(3,16)],lo)
            L([(4,11),(10,11)],hi,2);L([(7,10),(7,16)],pale,2)
            B(15,11,19,12,pale,lo)
        elif k=='necromancer-grave':
            bevel(2,17,21,21);P([(5,17),(5,8),(12,1),(19,8),(19,17)],deep)
            skull(12,10);gem(12,17,2,glow)
        else:
            for i in range(4):bevel(2+i*3,48-i*4,69-i*3,69-i*3)
            for x in (9,48):
                P([(x,51),(x,18),(x+7,2),(x+14,18),(x+14,51)],deep)
                for i in range(3):bevel(x+1,18+i*10,x+13,26+i*10)
                gem(x+7,14,3,glow)
            bevel(22,23,49,55);E(36,34,10,10,deep,ink);B(26,34,46,55,deep)
            P([(14,27),(36,6),(57,27)],mid);skull(36,19)
            for x in (17,54):flame(x,56)
    elif k in ('magic-circle','portal','web'):
        r=X-3
        if k=='web':
            for a in ring(X,Y,r,9):L([(X,Y),a],pale,2)
            for i in (6,12,18):L(list(ring(X,Y,i,9)),pale)
        elif k=='portal':
            E(24,25,21,21,deep,ink)
            for j in range(6):
                c=['#d66535','#6c67d2','#61a243'][v]
                d.arc((6+j*2,6+j*2,42-j*2,42-j*2),j*50,j*50+260,glow if j%2 else c,2)
            for a,b in ring(24,24,20):gem(a,b,3,glow)
        else:
            for i in (r,r-4,16):E(X,Y,i,i,None,deep);E(X,Y-1,i,i,None,glow)
            pts=list(ring(X,Y,26,6))
            for i in [0,1]:L([pts[(i+j*2)%6] for j in range(4)],glow,2)
            for a,b in ring(X,Y,30):gem(a,b,3,glow)
            gem(X,Y,7,glow)
    elif k=='bones':
        for x in [4,19]:
            L([(x,6),(23-x,18)],ink,5);L([(x,6),(23-x,18)],pale,3)
            for y in [5,18]:E(x,y,2,2,pale,lo)
        skull(12,10)
    elif k=='chains':
        for x,y in [(5,18),(12,11),(19,4)]:
            E(x,y,4,4,mid,ink);E(x,y,2,2,ink,lo)
            L([(x-3,y),(x-2,y-2),(x,y-3)],pale,2)
            B(x+2,y+2,x+2,y+2,hi)
        for x,y in [(5,18),(12,11)]:
            L([(x+2,y-2),(x+5,y-5)],ink,4)
            L([(x+2,y-2),(x+5,y-5)],hi,2)
    elif k=='crystals':
        for x,y in [(6,8),(17,6),(11,1)]:
            P([(x,y),(x+4,y+5),(x+2,21),(x-3,19),(x-4,y+5)],['#7d51bf','#2684b6','#8a9854'][v])
            P([(x,y+1),(x,y+10),(x-3,y+5)],cream,None);L([(x,y+6),(x+1,18)],glow)
    elif k=='rubble':
        for _ in range(23):
            x,y=rng.randint(7,40),rng.randint(7,40)
            P([(x-5,y),(x-3,y-5),(x+4,y-3),(x+6,y+3),(x,y+5)],lo)
            P([(x-4,y),(x-3,y-4),(x+3,y-2),(x+4,y+1)],rng.choice([mid,hi,pale]),None)
    else:
        dishes(im,k,v)
        if k=='cutlery':outline(im)
        return
    if k in ('candelabra','magic-circle','web'):
        outline(im)
    if k in 'altar coffin door brazier candelabra cage well pillar bones crystals stairs trapdoor magic-circle grave necromancer-grave rubble web fallen-pillar portal sarcophagus statue fountain necromancer-temple chains'.split():
        if v==1:rune(X,Y+1)
        if v==2:
            for _ in range(W*H//35):
                a,b=rng.randrange(W),rng.randrange(H)
                if im.getpixel((a,b))[3]:B(a,b,a,b,rng.choice(['#829341','#555832','#b0bd57']))

def outline(im):
    from PIL import ImageFilter
    halo=im.getchannel('A').filter(ImageFilter.MaxFilter(3))
    layer=Image.new('RGBA',im.size,(36,23,44,0))
    layer.putalpha(halo.point(lambda a:int(a*.73)))
    layer.alpha_composite(im)
    im.paste(layer)

def dishes(im,k,v):
    d=ImageDraw.Draw(im)
    ink='#211826'; gold='#e6a643'; milk='#fff5d4'; wine='#ac233e'
    lo,base,rim,light=[('#9d6c49','#e8c390','#fff0ba','#fffcdd'),('#244184','#86c3ed','#2869ce','#ddfaff'),('#453247','#72536b','#e9ad59','#da94af')][v]
    def E(x,y,a,b,c,o=ink):d.ellipse((x-a,y-b,x+a,y+b),c,o)
    def B(x,y,r,b,c,o=None):d.rectangle((x,y,r,b),c,o)
    def L(pts,c,n=1):d.line(pts,c,n)
    def P(pts,c,o=ink):d.polygon(pts,c,o)
    def stripe(y,x=6,r=17):
        L([(x,y),(r,y)],rim,2)
        for i in range(x+1,r,4):B(i,y-1,i+1,y,v==1 and milk or light)
    if k in ['mug','tankard','jug','teapot']:
        E(17,12,5,5,None,ink);E(17,12,4,4,None,rim)
        if k in ('mug','tankard'):
            B(4,6,16,18,base,ink);B(5,7,7,17,light);B(14,7,15,17,lo)
            E(10,6,6,3,rim);E(10,6,4,2,'#583529',lo);stripe(14,5,15)
            if k=='tankard':
                for i in [6,9,12,14]:L([(i,9),(i,17)],'#814627',2)
                for y in (10,16):stripe(y,5,15)
                for i in [6,10,13]:E(i,5,3,2,milk,'#d4ba81')
                B(6,5,7,11,milk)
        else:
            if k=='teapot':P([(9,12),(5,11),(4,5),(0,5),(2,12),(6,18),(9,17)],base)
            E(11,14,7,7,base);E(8,12,2,3,light,None);stripe(16,5,17)
            if k=='jug':
                B(7,4,14,10,base);P([(4,4),(15,4),(14,8),(8,8)],rim);E(10,4,5,2,lo)
            else:
                E(11,8,6,2,rim);E(11,5,2,2,gold);B(0,5,4,6,light);L([(6,12),(9,10)],rim,2)
    elif k=='wine-glass':
        E(12,21,5,1,rim);B(11,11,13,20,light,ink)
        E(12,8,6,6,light);B(6,2,18,7,base,ink)
        E(12,9,5,4,'#862038',lo);E(12,7,5,2,wine,'#ec6181')
        B(7,3,17,4,rim);B(8,4,9,9,milk);B(10,10,10,11,milk)
    elif k=='goblet':
        metal=[gold,'#58ace3','#c38749'][v]
        for a in (5,18):
            E(a,8,4,4,None,ink);E(a,8,3,3,None,metal)
        P([(8,20),(10,16),(10,11),(14,11),(14,16),(17,20)],metal)
        B(6,19,18,21,metal,ink)
        P([(4,4),(20,4),(17,12),(12,16),(7,12)],metal)
        E(12,4,8,2,rim);E(12,4,6,1,lo,None)
        L([(7,7),(9,11)],milk,2)
        P([(12,7),(15,10),(12,13),(9,10)],['#ca2044','#193abc','#89316d'][v])
        B(12,9,12,9,milk)
    elif k=='wine-bottle':
        glass=['#35654d','#2c6993','#543951'][v]
        B(9,2,14,10,glass,ink);B(8,1,15,4,'#c88644',ink);B(9,5,10,8,rim)
        d.rounded_rectangle((6,8,17,21),3,glass,ink);B(8,9,9,18,light)
        B(7,12,16,17,base);stripe(16,7,16);B(11,12,13,14,wine);B(7,8,10,9,light)
    elif k=='cutlery':
        for x in [6,16]:
            B(x-1,8,x+1,20,lo,ink);B(x,11,x,18,light)
        B(3,7,9,10,base,ink)
        for x in [3,6,9]:L([(x,2),(x,8)],light,2)
        P([(15,12),(14,4),(17,2),(19,5),(19,12)],base)
        for x in [6,16]:B(x-1,16,x+1,18,rim)
    elif k=='bread-basket':
        E(12,14,10,7,lo);E(12,13,9,5,base)
        for x in [6,11,16]:
            E(x,10,3,7,'#e39a3c')
            for y in [6,9,12]:L([(x-1,y+1),(x+1,y)],milk)
        stripe(16,4,20)
        for x in range(6,19,3):L([(x,17),(x+1,19)],lo)
    elif k=='cheese-board':
        B(1,7,22,17,lo,ink);B(2,8,21,15,'#b7783d');stripe(16,2,21)
        P([(5,8),(13,4),(18,7),(18,14),(5,13)],gold)
        P([(5,8),(13,4),(18,7)],'#ffea80','#9d592f')
        for x,y in [(9,10),(15,11),(13,7)]:E(x,y,1,1,'#b66425',None)
    else:
        bowl=k in ('bowl','soup-bowl','bowl-stack','fruit-bowl','vegetable-salad','green-salad')
        assert bowl or k in ('plate','plate-stack','roast-fish','roast-platter'),k
        y=8 if k.endswith('stack') else 12
        if k.endswith('stack'):
            for t in [15,12]:E(12,t,9,5,base);E(12,t,8,4,lo,rim)
        if bowl:E(12,y+2,8,6,base);stripe(y+6,8,16)
        E(12,y,10,5 if bowl else 7,base)
        E(12,y,8,4 if bowl else 5,lo if bowl else light,rim)
        if v==1:
            for x in [8,12,16]:B(x,y-4,x,y-3,'#194380')
        elif v==2:B(7,y+3,16,y+3,rim)
        if k in ('plate','plate-stack'):
            E(12,y,6,4,None,lo)
            E(12,y,5,3,None,rim)
        if k=='fruit-bowl':
            B(10,16,14,21,base,ink);E(12,21,6,1,rim)
        if k=='soup-bowl':
            E(12,12,7,3,'#d95727',None)
            for x in [8,11,15]:B(x,11+x%2,x+1,12+x%2,milk)
            L([(8,7),(7,5),(9,3)],light)
            L([(13,7),(14,5),(12,3),(13,1)],light)
            L([(16,11),(21,5)],ink,3)
            L([(16,11),(21,5)],rim,2)
        if k=='roast-fish':
            P([(14,12),(21,7),(20,12),(21,17)],'#4f939d')
            E(10,12,7,4,'#6e9aa0');B(5,10,7,12,milk);B(5,11,6,12,ink);L([(11,8),(14,6),(14,9)],'#246370',2)
            for x in [10,13]:L([(x,10),(x-1,14)],milk)
        if k=='roast-platter':
            E(11,11,7,5,'#91442e');E(10,10,4,2,'#d87831',None)
            for x in [7,15]:
                E(x,12,3,3,'#b85728');L([(x,13),(x+2,16)],milk,2)
        if k=='green-salad':
            for x,y in [(4,6),(10,4),(17,5),(7,9),(15,9)]:
                P([(x-2,y+1),(x,y-2),(x+4,y),(x+3,y+5),(x+1,y+6)],'#439542','#244429')
                L([(x,y),(x+2,y+4)],'#bded6a')
        if k in ('fruit-bowl','vegetable-salad'):
            cols={'green-salad':['#50863b','#96ce47','#c6eb61'],'fruit-bowl':['#df4140','#ffc53f','#9460bb'],'vegetable-salad':['#e74a32','#8abe50','#f79031']}[k]
            for i,(x,z) in enumerate([(6,10),(11,7),(17,9),(9,11),(14,11)]):
                E(x,z,3,3,cols[i%3],'#433127');B(x-1,z-1,x,z-1,milk)
                if k=='fruit-bowl':B(x,z-4,x+1,z-3,'#629638')
                else:
                    if i in (1,3):E(x,z,2,2,'#d9f58e','#46733a')
                    if i==2:B(14,6,19,9,'#ffa423',ink)
            if k=='fruit-bowl':L([(4,5),(8,2),(14,4)],'#fbd455',2)
