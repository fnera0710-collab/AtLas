// Contact sheets from actual rendered canvases in a disposable browser session.
(()=>{
 const groups={nature:['Природа','Хранение','Лагерь и ремесло'],stone:['Врата и стены','Пещеры'],decor:['Декорации'],interior:['Подземелье','Мебель','Посуда']}
 const sheets={}
 const ordered=Object.entries(groups).flatMap(([id,names])=>names.flatMap(g=>catalog.filter(i=>i.group===g)).map((i,n)=>({i,key:id+Math.floor(n/20),row:n%20})))
 choose('object');grid=true;hover=null
 for(let v=0;v<3;v++){
   looks[v].click()
   const objects=ordered.map(({i},j)=>({kind:i.kind,variant:v,rotation:0,x:j%17*5,y:Math.floor(j/17)*5}))
   const cells={}
   for(let y=0;y<85;y++)for(let x=0;x<85;x++)cells[x+','+y]=['#71964d','#89808a','#ceaa72'][v]
   map=validate({width:85,height:85,objects,cells})
   zoom=32/Math.min(84,(stage.clientWidth-40)/85,(stage.clientHeight-40)/85)
   draw()
   for(const [j,{i,key,row}] of ordered.entries()){
    if(!sheets[key]){
     const c=document.createElement('canvas');c.width=814;c.height=20*82
     sheets[key]=c
    }
    const p=sheets[key].getContext('2d'),x=251+v*187,y=row*82
    p.imageSmoothingEnabled=false
    if(!v){
     p.fillStyle='#191b25';p.fillRect(0,y,814,81)
     p.fillStyle='white';p.font='bold 14px sans-serif';p.fillText(i.name,8,y+24,237)
     p.font='12px sans-serif';p.fillStyle='#c3b8ee';p.fillText(i.kind,8,y+44)
     p.fillText(i.variants.join(' · '),8,y+65,237)
    }
    const card=$('items').querySelector('[data-kind="'+i.kind+'"]')
    p.fillStyle=getComputedStyle(card).backgroundColor;p.fillRect(x,y+5,70,70)
    p.fillStyle=getComputedStyle(card.querySelector("canvas")).backgroundColor;p.fillRect(x+5,y+10,60,60)
    p.drawImage(card.querySelector('canvas'),x+5,y+10,60,60)
    const {x:a,y:b}=objects[j],s=Math.min(32,104/i.w,76/i.h)
    p.drawImage(board,a*32,b*32,i.w*32,i.h*32,x+75+Math.floor((104-i.w*s)/2),y+Math.floor((81-i.h*s)/2),i.w*s,i.h*s)
   }
 }
 for(const [key,c] of Object.entries(sheets))console.error('SHEET '+key+' '+c.toDataURL().split(',')[1])
 console.error('PASS sheets '+ordered.length)
})()
