'use strict'

// Render a normalized project without touching the editor, undo history or zoom.
function projectPreview(canvas,map){
  canvas.width=640
  canvas.height=328
  const p=canvas.getContext('2d')
  const {width:w,height:h}=map
  const u=Math.min((canvas.width-32)/w,(canvas.height-32)/h)
  const px=n=>Math.round(n*u)
  const W=px(w),H=px(h)
  const left=Math.round((canvas.width-W)/2),top=Math.round((canvas.height-H)/2)
  function rect(color,x,y,width,height){
    p.fillStyle=color
    p.fillRect(x,y,width,height)
  }
  rect('#11121a',0,0,canvas.width,canvas.height)
  for(let y=8;y<canvas.height;y+=24)
    for(let x=8;x<canvas.width;x+=24)rect('#303141',x,y,2,2)

  p.save()
  p.translate(left,top)
  p.shadowBlur=14
  p.shadowOffsetY=5
  p.shadowColor='#0009'
  rect('#505161',-1,-1,W+2,H+2)
  p.shadowColor='transparent'
  p.beginPath()
  p.rect(0,0,W,H)
  p.clip()
  rect('#353641',0,0,W,H)

  // Shared rounded edges avoid fine seams when the grid has fractional pitch.
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const X=px(x),Y=px(y),dx=px(x+1)-X,dy=px(y+1)-Y
    const color=map.cells[x+','+y]?.toLowerCase()
    if(color){
      rect(color,X,Y,dx,dy)
      if(u>=12){
        let seed=Math.imul(1+x+101*y,2654435761)
        const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
        const grain=px(color==='#347b9a'||color==='#4698aa' ? .22 : .074)
        const size=Math.max(1,px(.052))
        for(let i=0;i<13;i++){
          rect(i%2?'#14241420':'#fff8c62b',X+Math.round(random()*(dx-grain)),
            Y+Math.round(random()*(dy-size)),grain,size)
        }
      }
    }
    if(map.checkerboard&&(x+y)%2)rect('#ffffff19',X,Y,dx,dy)
  }
  if(u>=7){
    for(let x=1;x<w;x++)rect('#10182240',px(x),0,1,H)
    for(let y=1;y<h;y++)rect('#10182240',0,px(y),W,1)
  }

  const layers=[[],[],[]]
  for(const o of map.objects){
    const group=modelKinds.get(o.kind).group
    layers[group==='Декорации'?2:group==='Посуда'?1:0].push(o)
  }
  for(const layer of layers)for(const o of layer){
    const [ow,oh]=size(o)
    const X=px(o.x),Y=px(o.y),dx=px(o.x+ow)-X,dy=px(o.y+oh)-Y
    const [sw,sh]=o.rotation%2 ? [dy,dx] : [dx,dy]
    p.save()
    p.translate(X+dx/2,Y+dy/2)
    p.rotate(o.rotation*Math.PI/2)
    p.translate(-sw/2,-sh/2)
    drawObject(p,o,sw,sh)
    p.restore()
  }
  // Stroke all edges together so corners and joints have no gaps.
  if(map.walls.length){
    p.save()
    const wall=Math.max(1,Math.min(12,px(.14)))
    const inset=wall/2
    p.lineCap='square'
    p.beginPath()
    for(const {x1,y1,x2,y2} of map.walls){
      const X=x=>Math.max(inset,Math.min(W-inset,px(x)+(wall%2)*.5))
      const Y=y=>Math.max(inset,Math.min(H-inset,px(y)+(wall%2)*.5))
      p.moveTo(X(x1),Y(y1));p.lineTo(X(x2),Y(y2))
    }
    if(u>=9){p.lineWidth=wall+2;p.strokeStyle='#c5b4a7';p.stroke()}
    p.lineWidth=wall;p.strokeStyle='#211e2c';p.stroke()
    p.restore()
  }

  p.textAlign='center'
  p.textBaseline='middle'
  const marker=Math.min(52,Math.max(2,px(.78)))
  p.font='bold '+Math.floor(marker*.55)+'px sans-serif'
  function mark({x,y},color,text){
    const X=px(x+.5),Y=px(y+.5)
    rect(color,X-(marker>>1),Y-(marker>>1),marker,marker)
    if(marker>=11){
      p.fillStyle='#fff'
      p.fillText(text,X,Y,marker-2)
    }
  }
  for(const o of map.thickWalls)mark(o,'#111122','■')
  for(const o of map.difficultTerrain)mark(o,'#64451c','×2')
  const hazards={custom:'!',fire:'Ог',lava:'Л',acid:'К',poison:'Я',snare:'Кп',spikes:'Ш'}
  const occupiedTokens=new Set((map.mobs||[]).map(o=>o.y*w+o.x))
  const labelled=new Set(map.placeLabels.map(o=>o.y*w+o.x))
  for(const o of map.hazards)if(!occupiedTokens.has(o.y*w+o.x)&&!labelled.has(o.y*w+o.x))mark(o,o.triggered?'#626272':'#b53727',hazards[o.kind])
  for(const key in map.cellNotes){
    const [x,y]=key.split(',').map(Number)
    const n=Math.min(24,Math.max(2,px(.25)))
    rect('#ffcb57',px(x),px(y),n,n)
  }

  // In dense scenes keep small location pins instead of overlapping captions.
  const font=Math.min(20,Math.max(14,px(.52))),boxH=font+8,labels=[]
  p.font='bold '+font+'px sans-serif'
  for(const {x,y,name} of map.placeLabels){
    if(occupiedTokens.has(y*w+x))continue
    const X=px(x+.5),Y=px(y+.5)
    const limit=Math.min(W,250)
    let title=name
    if(limit>=42 && H>=boxH){
      if(p.measureText(title).width+14>limit){
        const chars=Array.from(name)
        do{chars.pop();title=chars.join('')+'…'}while(chars.length&&p.measureText(title).width+14>limit)
      }
      const width=Math.ceil(p.measureText(title).width)+14
      const a=Math.max(0,Math.min(W-width,X-Math.round(width/2)))
      const b=Math.max(0,Math.min(H-boxH,Y-Math.round(boxH/2)))
      if(!labels.some(l=>a<l.end+2&&a+width>l.a-2&&Math.abs(l.b-b)<boxH+2)){
        labels.push({a,b,end:a+width,title})
        continue
      }
    }
    rect('#cdb8ff',X-3,Y-3,6,6)
  }
  for(const {a,b,end,title} of labels){
    rect('#181724e8',a,b,end-a,boxH)
    p.fillStyle='#fff'
    p.fillText(title,(a+end)/2,b+boxH/2)
  }
  if(typeof encounters!=='undefined')encounters.paint(p,map,u)
  p.restore()
}
