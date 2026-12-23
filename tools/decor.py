"""Small top-down details for the 24px atlas. All coordinates are local pixels."""
from PIL import Image, ImageDraw, ImageFilter
from math import sin, cos, pi
from random import Random


def draw(im,k,v):
    key=k.removeprefix('dec-')
    rng=Random(key)
    rand=rng.randint
    layer=Image.new('RGBA',(24,24))
    pen=ImageDraw.Draw(layer)
    dark='#251e29'
    bone='#ebd6a7'
    white='#fff5d9'
    gold='#e4a347'
    steel='#9bb6c8'
    wood='#96603d'
    ash='#5d5962'
    red='#cf263c'
    def line(c,*xy,w=1):
        pen.line(xy,fill=c,width=w)
    def box(c,*xy):
        pen.rectangle(xy,fill=c)
    def oval(c,x,y,rx,ry=None):
        if ry is None: ry=rx
        if rx==0 and ry==0: pen.point((x,y),c)
        else: pen.ellipse((x-rx,y-ry,x+rx,y+ry),fill=c)
    def ring(c,x,y,rx,ry=None,w=1):
        if ry is None: ry=rx
        pen.ellipse((x-rx,y-ry,x+rx,y+ry),outline=c,width=w)
    def poly(c,*xy):
        pen.polygon(xy,fill=c)
    def pt(a,r,x=12,y=12):
        return round(x+cos(a)*r),round(y+sin(a)*r)
    def spark(c,x,y):
        line(c,x-1,y,x+1,y)
        line(c,x,y-2,x,y+2)
        oval(white,x,y,0)
    def fleck(c,n,r=9):
        for _ in range(n):
            x,y=pt(rng.random()*2*pi,rand(3,r))
            pen.point((x,y),c)
    def metal(c,*xy):
        line(dark,*xy,w=3)
        line(c,*xy)
    def chip(c,x,y,r):
        poly(c,x-r,y,x-1,y-r,x+r,y-1,x+1,y+r,x-r+1,y+r-1)
        line(white,x-r+1,y,x-1,y-r+1)
        line(dark,x+1,y+r,x+r,y-1)
    pools={'blood-splatter':'#d52233','dried-blood':'#a94034','acid':'#b7e539',
           'blood-pool':'#b5122a','mud-puddle':'#915535','water-puddle':'#4aa5c9',
           'oil':'#393446','wine':'#af2767','paint':'#19b6ae','ink':'#493897',
           'ichor':'#401e49','slime':'#80b744','scorch':'#5d4444'}
    if key in pools:
        c=pools[key]
        rays=key in ('blood-splatter','acid','paint','ink','ichor','scorch')
        if key=='wine':
            oval(c,16,14,5,4)
            oval(c,10,13,5,3)
            line(c,4,7,8,11,13,14,w=2)
        elif key=='dried-blood':
            for x,y in ((5,8),(8,10),(11,9),(13,11),(16,11)):
                line(c,x,y,x+2,y+rand(4,8),w=3)
            oval(c,9,9,6,3)
        elif key=='ichor':
            oval(c,11,12,6,5)
            for a in range(5):
                line(c,*pt(a*1.257,4),*pt(a*1.257+.3,8),*pt(a*1.257+.8,9),w=2)
        elif rays:
            for i in range(9):
                a=i*.698+rng.random()*.4
                poly(c,*pt(a-.4,3),*pt(a,rand(6,10)),*pt(a+.4,3))
            oval(c,12,12,4)
        else:
            for _ in range(6):
                x,y=rand(7,16),rand(9,15)
                oval(c,x,y,rand(3,5),rand(2,4))
            oval(c,12,12,6,4)
        for _ in range(5):
            x,y=pt(rng.random()*6.28,rand(8,10))
            oval(c,x,y,rand(0,1))
        if key=='oil':
            line('#e3b769',5,11,7,9,11,8)
            line('#ca7bce',6,13,9,10,13,10)
            line('#4fd6c2',9,16,15,15,17,13,17,11)
            line('#8a80ec',12,17,16,16,19,13)
        elif key=='ichor':
            line('#cf79ca',6,11,9,8,12,9)
            line('#9a62c8',14,14,16,11,17,8)
            oval('#100e19',11,12,2)
            oval('#f7a6e4',10,11,0)
        elif key=='ink':
            line('#8376eb',6,14,8,10,11,8,15,9)
            line('#d6d1ff',7,12,8,10,10,9)
            oval('#261455',13,13,2)
            line('#8873e3',15,16,17,14)
        elif key=='acid':
            for x,y in ((7,8),(14,5),(16,13),(9,16)):
                oval('#51843e',x,y,2)
                oval('#dffd62',x,y,1)
                oval(white,x-1,y-1,0)
        elif key=='slime':
            for x,y in ((7,18),(11,20),(15,17)):
                line(c,x,14,x,y,w=3)
                line('#b8f354',x-1,14,x-1,y-1)
            line('#eaff99',6,12,8,10,12,10)
            line('#55742d',14,15,17,14,18,12)
        elif key=='scorch':
            oval('#2a1c26',12,12,5,4)
            for i in range(6):
                a=i*pi/3
                line('#b4562c',*pt(a,4),*pt(a,7))
                oval('#ff9e4a',*pt(a,5),0)
            fleck('#725355',8,4)
        elif key=='dried-blood':
            fleck('#5c1e29',19,6)
            line('#eb8762',5,8,7,7,10,7)
            line('#e77350',12,12,13,16)
        elif key=='water-puddle':
            line('#bdf9ff',6,12,9,10,14,10)
            line('#226b9b',8,14,12,15,16,14)
            spark(white,16,8)
        elif key=='wine':
            line('#ff8dc5',11,13,14,12,17,12)
            line('#741543',14,16,17,16,19,14)
            oval('#e465a2',6,9,0)
        elif key=='mud-puddle':
            line('#c38959',7,12,10,11,14,11)
            fleck('#5b3b2e',10,6)
        else:
            line('#ff8386' if 'blood' in key or key=='wine' else '#b6fff2',8,12,10,10,12,10)
            line(white,9,11,10,11)
            line(dark,13,15,16,14)
    elif key in ('blood-trail','water-drops','wax'):
        c={'blood-trail':red,'water-drops':'#419ccc','wax':'#f9d684'}[key]
        for x,y,r in [(6,18,2),(10,13,3),(14,8,1),(17,5,2),(17,14,1)]:
            oval(c,x,y,r)
            if key=='water-drops': poly(c,x-r,y,x,y-2*r,x+r,y)
            elif key=='wax': line(c,x,y,x,y-3,w=2)
            oval(white if key!='blood-trail' else '#f75e53',x-1,y-1,0)
        if key=='wax': oval('#ffedae',12,18,6,2)
    elif key in ('mud-prints','footprints','sand-prints'):
        c={'footprints':red,'mud-prints':'#995c38','sand-prints':'#edc480'}[key]
        for x,y,s in [(6,14,-1),(15,7,1)]:
            oval(c,x,y,2,3)
            oval(c,x-s,y+5,1)
            if key=='footprints':
                for i in (-2,0,2): oval(c,x+i,y-5+int(i==s*2),0)
                line('#ff7874',x-1,y-2,x-1,y)
            elif key=='mud-prints':
                for i in (-1,1): line(dark,x-2,y+i,x+2,y+i)
                line('#e79858',x-2,y-2,x+1,y-2)
                line('#e79858',x-s-1,y+4,x-s+1,y+4)
            else: line(white,x-1,y-1,x-1,y+1)
    elif key=='handprint':
        oval(red,11,14,5,4)
        oval(red,11,18,3,2)
        for x,y in ((5,6),(9,3),(13,2),(17,5),(21,11)):
            line(red,x,y,round((x+11)/2),14,w=2)
        line('#fb6864',6,6,7,11)
        line('#fb6864',9,4,10,10)
        line('#ff8481',8,14,10,12,12,12)
        fleck('#861628',9)
    elif key=='wheel-tracks':
        for x in (4,15):
            line('#5b4134',x,21,x+4,2,w=3)
            line('#cca169',x+2,21,x+6,2)
            for i in range(5):line(wood,x+i-1,20-i*4,x+i+1,20-i*4)
    elif key in ('floor-crack','sword-scratches','claw-marks','chipped-floor'):
        if key=='floor-crack':
            paths=[(2,17,7,15,9,11,14,11,16,6,21,3),(9,11,7,7,4,6),(14,11,17,15,17,19)]
        elif key=='claw-marks':
            paths=[(3+i,17+i//2,7+i,9+i//2,12+i,3+i//2) for i in (0,4,8)]
        elif key=='sword-scratches':
            paths=[(4,19,20,4),(4,4,18,18),(9,19,20,9)]
        else:
            paths=[(4,6,8,11,6,16,11,20),(8,11,14,10,19,5),(14,10,17,16,21,17)]
            chip(ash,11,14,3)
            chip(steel,14,6,2)
            chip(ash,4,13,1)
        for path in paths:
            line(bone,*[n+(i%2) for i,n in enumerate(path)])
            line('#36252c',*path)
    elif key.startswith('rune-') or key in ('scorch-ring','ritual-candles'):
        rune=key.removeprefix('rune-')
        c={'ward':'#60eaca','star':'#f5d25f','circle':'#ad92e9','ice':'#a8efff',
           'lightning':'#ffec78','eye':'#f997da','fire':'#ff7438','compass':'#e9c276',
           'death':'#b2e091','spiral':'#50dfd8','triangle':'#c792ff','arrow':'#ffb863',
           'scorch-ring':'#53383b','ritual-candles':'#b64340'}[rune]
        ring(c,12,12,9)
        if rune=='scorch-ring':
            ring('#af6338',12,12,8)
            for i in range(28):oval(rng.choice((ash,wood,dark)),*pt(rng.random()*6.28,rand(7,10)),0)
            for i in range(7):
                a=i*pi*2/7
                line('#e68443',*pt(a,8),*pt(a+.24,8))
                oval('#ffc15e',*pt(a,8),0)
        elif rune=='ritual-candles':
            for i in range(6):
                x,y=pt(i*pi/3,8,12,13)
                box(bone,x-1,y-2,x+1,y+1)
                line(white,x-1,y-2,x-1,y)
                oval('#fc7432',x,y-4,1,2)
                oval('#ffe857',x,y-4,0)
        else:
            for i in range(4):oval(white,*pt(i*pi/2,9),1)
            if rune=='ward':
                line(c,7,8,12,6,17,8,16,14,12,18,8,14,7,8)
                line(white,12,9,12,14)
                line(white,10,11,14,11)
            elif rune=='star':
                line(c,*[n for i in range(6) for n in pt(i*4*pi/5-pi/2,7)])
            elif rune=='circle':
                ring(c,12,12,6);ring(white,12,12,3);oval(c,12,12,0)
            elif rune=='ice':
                for i in range(6):
                    a=i*pi/3+pi/6
                    line(c,12,12,*pt(a,6))
                    for side in (-1,1):line(white,*pt(a,3),*pt(a+.36*side,5))
            elif rune=='lightning':
                poly(c,15,5,7,13,12,13,9,19,17,10,12,10)
                line(white,9,12,13,8)
            elif rune=='eye':
                line(c,5,12,9,9,15,9,19,12,15,15,9,15,5,12)
                oval(white,12,12,2);line(dark,12,11,12,13)
            elif rune=='fire':
                poly(c,12,5,16,11,17,9,17,15,14,18,10,18,7,15,8,10,10,12)
                poly('#ffe380',12,11,14,16,11,16)
            elif rune=='compass':
                for i in range(4):
                    a=i*pi/2
                    poly(c,12,12,*pt(a-.7,3),*pt(a,8),*pt(a+.7,3))
                    line(white,12,12,*pt(a,6))
            elif rune=='death':
                oval(c,12,11,5,4);box(c,10,14,14,17)
                for x in (10,14):oval(dark,x,11,1)
                for x in (11,13):line(dark,x,16,x,17)
            elif rune=='spiral':
                line(c,*[n for i in range(61) for n in pt(i*.2,1+i/11)])
            elif rune=='triangle':
                line(c,12,5,18,16,6,16,12,5)
                line(white,10,11,14,11,12,14,10,11)
            elif rune=='arrow':
                poly(c,6,11,12,11,12,7,19,12,12,17,12,13,6,13)
                line(white,7,11,13,11)
    elif key in ('animal-skull','skull'):
        if key=='animal-skull':
            for s in (-1,1):
                line('#ac885d',12+s*4,10,12+s*9,7,12+s*9,3,w=3)
                line(bone,12+s*4,9,12+s*9,6,12+s*9,3)
            poly(bone,6,8,18,8,14,20,10,20)
        else:
            box(bone,8,14,16,19)
            for i in (9,11,13,15):line(wood,i,18,i,19)
        oval(bone,12,10,6,6)
        line(white,7,9,9,6,13,5)
        for x in (9,15):oval(dark,x,11,2)
        poly(dark,12,13,11,15,13,15)
    elif key=='ribcage':
        line(white,12,4,12,20,w=2)
        for i in range(5):
            a=7-abs(i-2)
            for s in (-1,1):
                y=5+3*i
                line(bone,12,y,12+s*(a-2),y-1,12+s*a,y+1,12+s*(a-1),y+3)
    elif key=='skeleton':
        oval(bone,12,5,3)
        for x in (11,13): oval(dark,x,5,0)
        line(bone,12,8,12,15)
        for y in (9,11,13):line(bone,9,y,15,y)
        line(white,4,11,5,14,8,9,16,9,19,13,21,10)
        line(bone,6,21,8,17,10,15,14,15,17,18,18,21,w=2)
    elif key=='fishbones':
        poly(bone,2,8,7,12,2,16)
        line(white,5,12,20,12)
        for x in range(7,16,3):
            for s in (-1,1):line(bone,x,12,x-2,12+s*(x//4+1))
        poly(bone,16,8,21,12,16,16);oval(dark,18,11,0)
    elif key=='bones':
        for a,b,x,y in [(4,6,16,10),(6,19,13,13),(17,14,20,19)]:
            metal(bone,a,b,x,y)
            for u,t in [(a,b),(x,y)]:
                oval(white,u-1,t-1,1);oval(bone,u+1,t+1,1)
    elif key in ('spent-bolts','broken-arrow'):
        if key=='spent-bolts':
            for x,y in ((3,15),(6,19),(11,17)):
                metal(gold,x,y,x+8,y-10)
                poly(steel,x+5,y-10,x+9,y-12,x+9,y-8)
                line(red,x-1,y-1,x+1,y+1)
        else:
            metal(gold,4,19,10,13)
            metal(gold,12,10,19,5)
            poly(steel,15,4,21,3,20,8)
            line(white,16,4,21,3)
            line('#d7654e',3,15,7,19,w=2)
            line(white,4,14,8,18)
    elif key=='broken-sword':
        metal(wood,4,20,9,15)
        oval(gold,4,20,1)
        poly(steel,7,13,11,9,11,12,14,12,10,16)
        poly(steel,13,7,20,3,18,9,15,9)
        line(white,14,7,19,4);line(white,8,13,10,11)
        metal(gold,5,11,13,19)
        oval('#ed5241',9,15,1)
    elif key=='old-key':
        metal(gold,7,16,19,4)
        metal(gold,15,9,18,12)
        metal(gold,18,6,21,9)
        ring(gold,7,16,4,w=2)
        line(white,4,14,6,13,8,13)
        oval(gold,3,20,1)
    elif key=='broken-lock':
        line(steel,7,12,7,6,10,3,14,3,17,6,w=3)
        line(white,7,8,7,6,10,3,14,3)
        box(wood,5,10,18,19);box(gold,5,10,17,17)
        line(white,6,10,16,10)
        oval(dark,11,13,1);line(dark,11,14,11,16)
        line(dark,16,10,14,13,16,14,14,18)
    elif key in ('chain-links','rusty-chain'):
        rusty=key=='rusty-chain'
        for x,y in ([(4,16),(8,14),(12,11),(16,10),(19,7)] if rusty else [(6,16),(15,7),(18,16)]):
            ring(dark,x,y,4,3,w=2)
            ring('#bf6639' if rusty else steel,x,y,3,2)
            line(gold if rusty else white,x-2,y-2,x,y-2)
            if not rusty:box((0,0,0,0),x+2,y-1,x+4,y)
    elif key=='rope-coil':
        for a in (9,6,3):
            ring('#8b4726',10,10,a,a-1,w=2);ring(gold,10,10,a,a-1)
            for i in range(a):oval(bone,*pt(i*6.28/a,a,10,10),0)
        metal(gold,10,18,16,21,20,19,20,15)
        line(bone,16,21,19,19)
    elif key=='cut-rope':
        for coords in ((3,18,3,13,6,10,8,10),(16,13,19,13,21,10,21,5)):
            line(wood,*coords,w=4)
            line(gold,*coords,w=2)
        for x,y in ((2,14),(2,17),(5,10),(8,9),(16,12),(19,11),(20,8),(20,5)):
            line(bone,x,y,x+1,y+1)
        for i in range(3):
            line(bone,8,10,9+i,7+i*2)
            line(bone,16,13,13+i,12+i*2)
    elif key in ('corner-web','torn-web'):
        x,y=(2,2) if key=='corner-web' else (12,12)
        step=pi/8 if x==2 else pi/4
        for i in range(5 if x==2 else 8):
            a=step*i
            r=19 if x==2 else 10
            line(steel,x,y,*pt(a,r,x,y))
            if (x==2 and i==4) or (x==12 and i in (1,4,5)):continue
            for d in range(4,r+1,5):
                line(white,*pt(a,d,x,y),*pt(a+step/2,d-2,x,y),*pt(a+step,d,x,y))
    elif key=='broken-seal':
        poly(red,7,12,3,21,7,19,9,21,11,13)
        oval('#922d40',11,10,7);ring('#ee7255',11,10,5)
        line(gold,8,12,10,7,12,11,14,8)
        line(dark,14,4,11,9,13,11,10,17,w=2)
        chip(red,18,17,3)
    elif key=='chalk':
        for x in range(5,18,4):line(white,x,6,x-1,17,w=2)
        line(bone,3,15,20,8)
        fleck(white,8)
    elif key=='frost':
        for x,y in ((7,8),(16,14),(7,18),(17,5)):
            for i in range(6):line('#bce8ff',x,y,*pt(i*pi/3,4,x,y))
            spark(white,x,y)
        fleck(white,13)
    elif key=='wilted-flower':
        line('#779144',5,21,10,11,14,5,17,5,18,9,w=2)
        poly('#899746',8,15,3,13,4,9,7,11)
        poly('#a48a3a',9,15,14,14,13,17)
        for x,y in ((16,10),(20,11),(18,12),(17,18)):
            oval('#b24c68',x,y,1,2)
        line(gold,16,9,19,9)
        line('#e09abb',15,10,16,9)
        line('#aac749',6,19,10,10,13,6)
    elif key=='feathers':
        for x,y in ((9,3),(18,7)):
            poly(steel,x,y,x+2,y+5,x-3,y+11,x-7,y+12,x-5,y+5)
            line(white,x,y,x-7,y+14)
            line(dark,x-1,y+7,x+1,y+7)
    elif key in ('straw','splinters'):
        for _ in range(12 if key=='straw' else 7):
            x,y=rand(5,18),rand(5,18)
            a=rng.random()*pi
            if key=='straw':
                line(rng.choice((bone,gold,'#d09043')),*pt(a,3,x,y),*pt(a+pi,3,x,y))
            else:
                poly('#ac633b',*pt(a,4,x,y),*pt(a+2.6,4,x,y),*pt(a+3.6,4,x,y))
                line('#efab63',*pt(a,4,x,y),*pt(a+3.6,4,x,y))
    elif key=='trash':
        # Crumpled paper, a discarded green bottle and fruit peel.
        poly(bone,2,6,6,3,10,5,9,8,11,10,6,12,3,10)
        line(wood,4,6,7,8,9,6)
        line(white,6,11,5,9,7,8)
        line('#46714c',13,18,17,12,w=6)
        line('#83b168',12,16,16,11,w=2)
        line('#608d54',17,12,20,7,w=3)
        line(bone,13,13,17,16)
        line(gold,3,15,6,18,9,19,w=2)
        oval(red,15,4,1)
    elif key=='shells':
        for x,y in ((7,8),(16,16)):
            oval('#e48963',x,y,5,4)
            for i in (-4,-2,0,2,4):line(bone,x,y+4,x+i,y-3+abs(i)//2)
            line('#ffb099',x-2,y+4,x+2,y+4)
        ring(bone,18,5,2)
        ring(bone,6,18,1)
    elif key=='rags':
        poly('#b9475f',3,7,11,3,17,5,12,9,15,12,10,13,6,10,4,13)
        line('#fb9689',3,7,10,4,14,5)
        line('#692b49',5,9,10,7,9,10,12,11)
        poly('#7961ac',5,15,10,16,17,13,21,16,16,17,17,21,12,19,9,21)
        line('#e4adf0',7,16,11,17,17,14)
    elif key in ('paper','glass','pottery','eggshells','charcoal'):
        for x,y,r in [(7,8,4),(15,6,2),(16,15,4),(7,17,2)]:
            if key=='paper':
                poly(bone,x-r,y+2,x-r+1,y-r,x+r,y-r+1,x+r-1,y+r,x,y+2)
                line(white,x-r+1,y-r,x+r,y-r+1)
                line(wood,x-1,y-1,x+r-1,y)
            elif key=='glass':
                poly('#31b793',x-r,y+r,x+1,y-r,x+r,y+1)
                line('#bffedd',x-r,y+r,x+1,y-r)
            elif key=='eggshells':
                oval(bone,x,y,r)
                poly((0,0,0,0),x-r,y-r,x+r,y-r,x+r,y,x+1,y-1,x,y+1,x-r,y-1)
                line(white,x-r,y-1,x,y+1,x+1,y-1,x+r,y)
            else:
                c={'charcoal':'#4d4856','pottery':'#c56743'}[key]
                chip(c,x,y,r)
                if key=='pottery':line(gold,x-r+1,y,x+1,y+1,x+r-1,y)
                else:
                    line('#868594',x-r+1,y+1,x,y-r+2)
                    line('#252333',x,y-r+2,x+1,y+r-1)
    elif key in ('seeds','petals'):
        for _ in range(11):
            x,y=rand(4,19),rand(4,19)
            if key=='petals':
                oval(rng.choice(('#e76c91','#aa315b','#e56e60')),x,y,1,2)
                oval('#ffb7a1',x,y-1,0)
            else:
                line(wood,x,y,x+1,y+1,w=2);line(gold,x-1,y,x+1,y+1);oval(bone,x-1,y,0)
    else:
        c={'chalk-dust':'#c6d9dd','ash':'#887f86','dust':'#b59e81','flour':'#ecdcb3',
           'salt':'#e3efff','sand':'#daa553','soot':'#413d47'}[key]
        if key=='flour':
            oval(c,11,13,7,3);oval(c,12,11,4,3)
            line(white,8,11,12,8,15,10)
            line('#c59771',9,15,15,14,16,12)
        elif key=='sand':
            poly(c,3,16,9,11,14,7,20,16)
            poly('#98643e',14,8,15,13,12,16,20,16)
            line(bone,6,14,13,9)
            line(gold,12,16,20,16)
        elif key=='ash':
            oval(c,11,13,7,3)
            for x,y in ((7,12),(13,11),(10,15)):
                line('#47404b',x,y,x+3,y-2,w=2)
                line('#e1beb6',x,y-1,x+2,y-2)
                oval('#ff8a53',x+3,y-2,0)
        elif key=='soot':
            for a,b,x,y in ((3,7,13,4),(5,12,18,7),(4,17,20,12),(9,20,18,17)):
                line('#373443',a,b,x,y,w=3)
                line('#8d8491',a,b-1,x,y-1)
                line('#5a5261',a,b,x-1,y)
        elif key=='chalk-dust':
            line(steel,7,16,12,11,w=4)
            line(white,6,15,11,10,w=2)
        for _ in range(27 if key not in ('soot','ash','sand') else 13):
            x,y=pt(rng.random()*6.28,rand(1,10))
            if key=='dust': c=rng.choice((bone,'#b59e81','#966f59'))
            line(c,x,y,x+rand(0,1),y)
        if key=='salt':
            for x,y in ((6,10),(13,12),(17,6)):spark(white,x,y)

    # Reserve a narrow rim for dark materials. Retain the highlights in shade
    # instead of flattening them to the same value as the terrain or menu.
    rgb=layer.convert('RGB')
    mask=layer.getchannel('A')
    src=rgb.load()
    for y in range(24):
        for x in range(24):
            if not mask.getpixel((x,y)):continue
            sample=src[x,y]
            top=not y or not mask.getpixel((x,y-1))
            left=not x or not mask.getpixel((x-1,y))
            lum=sum(a*b for a,b in zip(sample,(.26,.62,.12)))
            light=0
            if lum<120 and sample!=(37,30,41):
                light=(.33 if top else .18 if left else 0)*(120-lum)/75
            if v==1:
                light+=.37*(1-light)
                tint=(235,229,244)
            elif v==2:
                sample=tuple(round(a*.71+b*.29) for a,b in zip(sample,(28,16,39)))
                tint=(207,181,237)
            else:
                tint=(255,224,203)
            src[x,y]=tuple(round(a*(1-light)+b*light) for a,b in zip(sample,tint))
    rgb.putalpha(mask)
    outline=Image.new('RGBA',layer.size,('#241b24','#453c48','#120f19')[v])
    outline.putalpha(mask.filter(ImageFilter.MaxFilter(3)).point(lambda a:a*0.82))
    outline.alpha_composite(rgb)
    im.alpha_composite(outline)
