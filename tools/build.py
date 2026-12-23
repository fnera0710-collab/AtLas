"""From repository root run python tools/build.py. Pillow required."""
from PIL import Image,ImageDraw,ImageFont
import nature,stone,decor,interior
from pathlib import Path
import json,base64,math,itertools,sys
groups={'Природа':nature,'Хранение':nature,'Лагерь и ремесло':nature,'Врата и стены':stone,'Пещеры':stone,'Декорации':decor,'Подземелье':interior,'Мебель':interior,'Посуда':interior}
rows=[]
for line in Path('map-format.md').read_text(encoding='utf8').splitlines():
 if not line.startswith('| ') or line.startswith('| kind'):continue
 k,name,dim,g,pack,var=map(str.strip,line.strip('|').split('|'))
 w,h=map(int,dim.split('×'))
 rows.append((k,name,w,h,g))
rows.sort(key=lambda r:list(groups).index(r[4]))
assert len(rows)==281
data={};seen={};sprites={}
for k,name,w,h,g in rows:
 for v in range(3):
    im=Image.new('RGBA',(w*24,h*24))
    groups[g].draw(im,k,v)
    assert im.getbbox(),k
    im=Image.alpha_composite(Image.new('RGBA',im.size),im)
    raw=im.tobytes()
    if (w,raw) in seen:raise ValueError((k,v,seen[w,raw]))
    seen[w,raw]=(k,v)
    sprites[k,v]=im
    pal={}
    runs=bytearray()
    for rgba,group in itertools.groupby(im.get_flattened_data() if hasattr(im,'get_flattened_data') else im.getdata()):
        idx=pal.setdefault(rgba,len(pal)); count=sum(1 for a in group)
        while count>0:
            runs.extend([min(255,count),idx]);count-=255
    data[k+str(v)]=base64.b64encode(bytearray(itertools.chain.from_iterable(pal.keys()))+runs).decode()
    data[k+str(v)]=[len(pal),data[k+str(v)]]
print(len(seen),'distinct RGBA sprites')
Path('public/pixels.js').write_text('const pixels='+json.dumps(data,separators=(',',':'))+';\n')
if '--sheet' in sys.argv:
 cols=4;n=math.ceil(len(rows)/cols);sheet=Image.new('RGB',(cols*418,104+n*72),'#10121b');d=ImageDraw.Draw(sheet)
 font=lambda n:ImageFont.truetype('DejaVuSans.ttf',n)
 d.text((18,9),'АТЛАС   /   281 объект     •     843 спрайта',fill='#cebaff',font=font(25))
 for i,(k,name,w,h,g) in enumerate(rows):
    x=i//n*418;y=100+i%n*72
    if i%n==0:
        for j in range(3):d.text((x+246+64*j,66),str(j+1),font=font(15),fill='#bbacff')
    d.rectangle((x+4,y,x+414,y+69),fill=('#242632' if i%2 else '#1c1e29'))
    f=font(14)
    while f.getlength(name)>200:f=font(f.size-1)
    d.text((x+12,y+12),name,font=f)
    d.text((x+12,y+38),g+'   '+str(w)+'×'+str(h),font=font(12),fill='#b7b6cc')
    for v in range(3):
        im=sprites[k,v].copy()
        r=58/max(im.size)
        im=im.resize(tuple(round(z*r) for z in im.size),Image.Resampling.NEAREST)
        sheet.paste(im,(x+250+v*64-im.width//2,y+35-im.height//2),im)
 sheet.save('sprites.png')
if '--png' in sys.argv:
 from zipfile import ZipFile,ZIP_DEFLATED
 from io import BytesIO
 with ZipFile('Atlas-PNG.zip','w',ZIP_DEFLATED) as archive:
    archive.write('map-format.md')
    for (k,v),img in sprites.items():
        b=BytesIO()
        img.save(b,format='PNG')
        archive.writestr(f'{k}/{k}-{v}.png',b.getvalue())
