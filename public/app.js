'use strict'
const $=id=>document.getElementById(id), board=$('board'), ctx=board.getContext('2d'), stage=$('stage')
const icons={
 folder:'M2 19V5H9L12 8H22V19Z M2 11H22',pen:'M4 16L16 4L20 8L8 20H4Z M14 6L18 10',save:'M12 3V16M6 10L12 16L18 10M3 17V21H21V17',
 grid:'M3 3H21V21H3Z M9 3V21M15 3V21M3 9H21M3 15H21',fit:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 undo:'M9 5L3 11L9 17M3 11H14Q21 11 21 20',redo:'M15 5L21 11L15 17M21 11H10Q3 11 3 20',
 select:'M4 3L21 12L13 14L10 21Z',brush:'M9 13L19 3Q22 2 21 6L12 16M9 13Q5 12 5 17L2 20Q13 22 12 16Z',
 fill:'M3 13L12 4L21 13H3L12 22L21 13M5 2L13 10M21 17L20 20Q21 22 22 20Z',
 eraser:'M3 14L14 3L21 10L10 21H9Z M7 10L14 17M9 21H22',drop:'M4 20L5 15L16 4Q21 0 20 7L9 18Z M11 6L18 13',
 wall:'M2 5H22V19H2ZM2 12H22M12 5V12M7 12V19M17 12V19',
 object:'M3 7L12 2L21 7V17L12 22L3 17ZM3 7L12 12L21 7M12 12V22',
 mob:'M4 10L2 3L9 6H15L22 3L20 10V16L15 21H9L4 16ZM8 12L10 13M16 12L14 13M10 17H14',hazard:'M12 3L22 21H2ZM12 10V14M12 17V17.5',note:'M4 8V4H20V8M12 4V20M8 20H16',
 ruler:'M2 16L16 2L22 8L8 22ZM6 12L9 15M10 8L13 11M14 4L17 7',
 pan:'M12 2V22M2 12H22M8 6L12 2L16 6M8 18L12 22L16 18M6 8L2 12L6 16M18 8L22 12L18 16'
}
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const names={select:'Свойства объекта',brush:'Кисть',fill:'Заливка',eraser:'Ластик',drop:'Пипетка',object:'Объекты',wall:'Стены и рельеф',mob:'Мобы',hazard:'Опасность',note:'Подпись и заметка',ruler:'Линейка',pan:'Перемещение'}
let map=demo(),past=[],future=[],tool='brush',color='#71964d',radius=1,item=catalog.find(i=>i.kind==='tree'),variant=0,rotation=0,layer='walls',hazard='fire',grid=true,zoom=1,unit,dx=0,dy=0,drag=null,hover=null,timer
try{const s=localStorage.atlasDraft;if(s)map=validate(JSON.parse(s))}catch{}
function hint(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3400)}
let revision=0,loadRequest=0
function save(){
 revision++
 window.atlasProjects?.changed()
 try{localStorage.atlasDraft=JSON.stringify(window.atlasProjects?.draft() || map)}catch{hint('Черновик не сохранён. Скачайте JSON');return false}
 return true
}
function change(fn){
 const before=JSON.stringify(map)
 try{fn();map=validate(map)}catch(e){map=JSON.parse(before);hint(e.message);draw();return}
 let saved=true
 if(JSON.stringify(map)!==before){past.push(before);if(past.length>40)past.shift();future=[];saved=save()}
 draw()
 return saved
}
function historyStep(a,b){
 if(!a.length||drag)return
 const {width,height}=map
 b.push(JSON.stringify(map));map=JSON.parse(a.pop());save();hover=null
 if(map.width!==width||map.height!==height)fit()
 else draw()
}
for(const [k,name] of Object.entries({undo:'Отменить',redo:'Повторить',...names})){
 if(['select','object','ruler'].includes(k))$('tools').append(document.createElement('hr'))
 let b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);b.dataset.tool=k;b.id=k;b.innerHTML=icon(k)
 b.onclick=()=>k==='undo'?historyStep(past,future):k==='redo'?historyStep(future,past):choose(k)
 $('tools').append(b)
}
const palette=['#71964d','#416947','#ceaa72','#925d42','#4698aa','#347b9a','#756e75','#ece2c8','#bd5654','#292537']
function choose(k,open=true){
 finishGesture(true)
 tool=k;hover=null
 for(let key in names)$(key).classList.toggle('active',k===key)
 $('items').querySelector('.active')?.classList.remove('active')
 if(k==='object')$('items').querySelector('[data-kind="'+item.kind+'"]')?.classList.add('active')
 document.querySelector('aside').classList.toggle('show',open&&k==='object')
 const bar=$('options');bar.classList.remove('wallBar');bar.scrollLeft=0;bar.innerHTML='<b>'+names[k]+'</b><i></i>'
 const add=html=>bar.insertAdjacentHTML('beforeend',html)
 if(['brush','fill'].includes(k)){
 for(let c of palette)add('<button title="'+c+'" class="dot '+(color===c?'chosen':'')+'" style="background:'+c+'"></button>')
 add('<input id="custom" type="color" title="Свой цвет" value="'+color+'">')
 bar.querySelectorAll('.dot').forEach(b=>b.onclick=()=>{color=b.title;choose(k)})
 $('custom').onchange=e=>{color=e.target.value;choose(k)}
 if(k==='brush'){
 add('<i></i>Размер <input id="radius" type="range" min="1" max="9" value="'+radius+'"><span id="value">'+radius+'</span>')
 $('radius').oninput=e=>$('value').textContent=radius=+e.target.value
 }
 }else if(k==='object'){
 add('<b>'+item.name+'</b><button id="rotate">↻ '+rotation*90+'°</button><select id="variant">'+item.variants.map(v=>'<option>'+v+'</option>').join('')+'</select>')
 $('rotate').onclick=()=>{rotation=(rotation+1)%4;choose(k,false)}
 $('variant').selectedIndex=variant;$('variant').onchange=e=>setLook(e.target.selectedIndex)
 }else if(k==='mob'){encounters.bar(true,add)
 }else if(k==='wall'||k==='hazard'){
 let dict=k==='wall'?{walls:'Стена по грани',thickWalls:'Непроходимая клетка',difficultTerrain:'Сложный рельеф'}:{fire:'Огонь',lava:'Лава',acid:'Кислота',poison:'Яд',snare:'Капкан',spikes:'Шипы'}
 add('<select id="mode">'+Object.entries(dict).map(([a,b])=>'<option value="'+a+'">'+b+'</option>').join('')+'</select>')
 $('mode').value=k==='wall'?layer:hazard;$('mode').onchange=e=>k==='wall'?layer=e.target.value:hazard=e.target.value
 bar.classList.toggle('wallBar',k==='wall')
 if(k==='wall'){
   if(innerWidth<=480){
     for(const [i,label] of ['Грани','Блоки','Рельеф'].entries()){
       const opt=$('mode').options[i];opt.title=opt.text;opt.text=label
     }
   }
   wallPen.controls(add)
   $('mode').onchange=e=>{layer=e.target.value;e.target.blur();draw()}
 }
 if(k==='hazard')encounters.bar(false,add)
 if(k==='hazard')add('<label><input type="checkbox" id="triggered"> Сработала</label><span>Свойства (V) · описание и триггеры</span>')
 }else add(({ruler:'Протяните между клетками',select:'Нажмите на объект для изменения',pan:'Перетаскивайте карту',drop:'Выберите цвет на карте',note:'Выберите клетку',eraser:'Удаляет верхний элемент клетки'})[k])
 board.style.cursor=k==='pan'?'grab':'crosshair';draw()
}
const favorites='tree pine rock bush campfire tent chest barrel bridge nat-oak log mushrooms signpost flowers boat'.split(' ')
const ordered=[...favorites.map(k=>catalog.find(i=>i.kind===k)).filter(Boolean),...catalog.filter(i=>!favorites.includes(i.kind))]
for(let g of [...new Set(catalog.map(i=>i.group))].sort())$('group').add(new Option(g,g))
function setLook(index){
 variant=index
 if(tool==='object')$('variant').selectedIndex=index
 const scroll=$('items').scrollTop
 menu()
 $('items').scrollTop=scroll
 draw()
}
const looks=[...$('looks').querySelectorAll('button')]
looks.forEach((b,i)=>b.onclick=()=>setLook(i))
function menu(){
 looks.forEach((b,i)=>{
   b.classList.toggle('active',i===variant)
   b.setAttribute('aria-pressed',String(i===variant))
 })
 const list=$('items');list.textContent=''
 for(const i of ordered){
 if($('group').value&&i.group!==$('group').value||!(i.name+' '+i.kind).toLowerCase().replace(/ё/g,'е').includes($('search').value.trim().toLowerCase().replace(/ё/g,'е')))continue
 let b=document.createElement('button'),c=document.createElement('canvas')
 c.width=c.height=60;let p=c.getContext('2d'),s=56/Math.max(i.w,i.h)
 p.translate(Math.round(30-i.w*s/2),Math.round(30-i.h*s/2));drawObject(p,{kind:i.kind,variant,rotation:0},i.w*s,i.h*s)
 b.dataset.kind=i.kind
 b.classList.toggle('active',tool==='object'&&i===item)
 b.title=i.name+' · '+i.w+'×'+i.h+' · '+i.variants[variant];b.append(c);b.insertAdjacentHTML('beforeend','<span>'+i.name+'</span>')
 b.onclick=()=>{item=i;rotation=0;list.querySelector('.active')?.classList.remove('active');b.classList.add('active');choose('object',false)}
 const caption=document.createElement('em')
 caption.textContent=i.variants[variant]
 b.append(caption)
 list.append(b)
 }
 if(!list.children.length)list.textContent='Ничего не найдено'
}
$('group').onchange=$('search').oninput=menu;$('close').onclick=()=>document.querySelector('aside').classList.remove('show')
function fit(){hover=null;zoom=1;dx=dy=0;draw()}
function place(){
 const x=(stage.clientWidth-unit*map.width)/2,y=(stage.clientHeight-unit*map.height)/2
 dx=Math.max(-Math.abs(x),Math.min(Math.abs(x),dx));dy=Math.max(-Math.abs(y),Math.min(Math.abs(y),dy))
 board.style.left=x+dx+'px';board.style.top=y+dy+'px'
}
function sprite(o){
 let [w,h]=size(o),s=modelKinds.get(o.kind)
 ctx.save();ctx.translate((o.x+w/2)*unit,(o.y+h/2)*unit);ctx.rotate(o.rotation*Math.PI/2);ctx.translate(-s.w*unit/2,-s.h*unit/2)
 drawObject(ctx,o,s.w*unit,s.h*unit);ctx.restore()
}
function draw(){
 board.title=''
 $('game').hidden=!map.mobs&&!map.hazards.some(h=>h.kind==='custom'||h.description||h.triggers)&&!map.objects.some(o=>o.items?.length)
 $('undo').disabled=!past.length;$('redo').disabled=!future.length;$('titleText').textContent=map.name
 const {width:w,height:h}=map
 $('dims').textContent=w+' × '+h+' кл.';$('fit').textContent=Math.round(zoom*100)+'%'
 const u=unit=Math.min(84,(stage.clientWidth-40)/w,(stage.clientHeight-40)/h)*zoom
 if(u<=0)return
 const W=w*u,H=h*u,r=Math.min(devicePixelRatio,4096/Math.max(W,H))
 board.width=Math.ceil(W*r);board.height=Math.ceil(H*r);board.style.width=W+'px';board.style.height=H+'px';place();ctx.scale(r,r)
 ctx.fillStyle='#353641';ctx.fillRect(0,0,W,H)
 let seed=42;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let c=map.cells[x+','+y]?.toLowerCase(),X=x*u,Y=y*u
 if(c){
 ctx.fillStyle=c;ctx.fillRect(X,Y,u+.6,u+.6)
 // Seed each cell separately so editing one tile never changes the rest.
 seed= Math.imul(1+x+101*y,2654435761)
 if(u>9)for(let j=0;j<(w*h>2500?3:13);j++){
 ctx.fillStyle=j%2?'#14241420':'#fff8c62b'
 const grain=u*(c==='#347b9a'||c==='#4698aa' ? .22 : .074)
 ctx.fillRect(X+rnd()*(u-grain),Y+rnd()*u*.948,grain,u*.052)
 }
 }
 if(map.checkerboard&&(x+y)%2){ctx.fillStyle='#ffffff19';ctx.fillRect(X,Y,u,u)}
 }
 if(grid){ctx.strokeStyle='#10182235';ctx.lineWidth=1;ctx.beginPath()
 for(let x=1;x<w;x++){ctx.moveTo(x*u,0);ctx.lineTo(x*u,H)}
 for(let y=1;y<h;y++){ctx.moveTo(0,y*u);ctx.lineTo(W,y*u)}ctx.stroke()}
 for(const o of displayObjects())sprite(o)
 if(map.walls.length){
   ctx.save();ctx.beginPath();ctx.lineCap='square'
   for(const {x1,y1,x2,y2} of map.walls){ctx.moveTo(x1*u,y1*u);ctx.lineTo(x2*u,y2*u)}
   ctx.lineWidth=Math.max(2,u*.14)
   if(u>=9){ctx.lineWidth+=2;ctx.strokeStyle='#c5b4a7';ctx.stroke();ctx.lineWidth-=2}
   ctx.strokeStyle='#211e2c';ctx.stroke();ctx.restore()
 }
 function tag(x,y,t,bg){ctx.font='bold '+Math.min(16,u*.48)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';let a=Math.min(W/2,ctx.measureText(t).width/2+3),X=Math.min(W-a,Math.max(a,u*(x+.5))),Y=u*(y+.5);ctx.fillStyle=bg;ctx.fillRect(X-a,Y-u*.32,a*2,u*.64);ctx.fillStyle='white';ctx.fillText(t,X,Y,Math.max(1,W-6))}
 // Keep relief markers inside the cell at every zoom, matching the thumbnail.
 function terrain(list,text,bg){
   const side=Math.min(52,u*.78)
   ctx.font='bold '+Math.max(1,Math.floor(side*.55))+'px sans-serif'
   ctx.textAlign='center';ctx.textBaseline='middle'
   for(const {x,y} of list){
     const X=(x+.5)*u,Y=(y+.5)*u
     ctx.fillStyle=bg;ctx.fillRect(X-side/2,Y-side/2,side,side)
     if(side>=11){ctx.fillStyle='white';ctx.fillText(text,X,Y,side-2)}
   }
 }
 terrain(map.thickWalls,'■','#111122')
 terrain(map.difficultTerrain,'×2','#64451c')
 const occupiedTokens=new Set((map.mobs||[]).map(o=>o.y*w+o.x))
 const labelled=new Set(map.placeLabels.map(o=>o.y*w+o.x))
 for(let {x,y,kind,triggered} of map.hazards){
   if(occupiedTokens.has(y*w+x)||labelled.has(y*w+x))continue
   const marker=Math.min(52,u*.78),X=(x+.5)*u,Y=(y+.5)*u
   ctx.fillStyle=triggered?'#626272':'#b53727'
   ctx.fillRect(X-marker/2,Y-marker/2,marker,marker)
   if(marker>=11){
     ctx.font='bold '+Math.floor(marker*.55)+'px sans-serif'
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='white'
     ctx.fillText(({custom:'!',fire:'Ог',lava:'Л',acid:'К',poison:'Я',snare:'Кп',spikes:'Ш'})[kind],X,Y,marker-2)
   }
 }
 for(let {x,y,name} of map.placeLabels)if(!occupiedTokens.has(y*w+x))tag(x,y,name,'#181724dd')
 for(let key in map.cellNotes){let [x,y]=key.split(',');ctx.fillStyle='#ffcb57';ctx.fillRect(x*u,y*u,u*.25,u*.25)}
 encounters.paint(ctx,map,u)
 if(hover&&tool==='wall'){wallPen.preview(ctx,u,hover,drag?.stroke);return}
 if(hover){
 let {x,y}=hover
 if(tool==='object'){ctx.globalAlpha=.65;sprite({x,y,kind:item.kind,rotation,variant});ctx.globalAlpha=1}
 let n=tool==='brush'?radius:1
 let [nw,nh]=tool==='object'?size({kind:item.kind,rotation}):[n,n]
 ctx.strokeStyle='white';ctx.lineWidth=1.5;ctx.strokeRect(x*u,y*u,nw*u,nh*u)
 if(tool==='ruler'&&drag){let a=drag.start;ctx.beginPath();ctx.moveTo((a.x+.5)*u,(a.y+.5)*u);ctx.lineTo((x+.5)*u,(y+.5)*u);ctx.stroke();tag(x,y,Math.hypot(x-a.x,y-a.y).toFixed(1)+' кл.','#463269')}
 }
}
function point(e){
 let r=board.getBoundingClientRect(),a=(e.clientX-r.left)/unit,b=(e.clientY-r.top)/unit
 return {x:Math.max(0,Math.min(map.width-1,Math.floor(a))),y:Math.max(0,Math.min(map.height-1,Math.floor(b))),a,b}
}
function paint(x,y){
 for(let j=y;j<Math.min(map.height,y+radius);j++)for(let i=x;i<Math.min(map.width,x+radius);i++)map.cells[i+','+j]=color
}
function fill(x,y){
 // The reference accepts both cases of #RRGGBB. Preserve untouched JSON.
 const c=map.cells[x+','+y]?.toLowerCase(),stack=[[x,y]]
 if(c===color.toLowerCase())return
 while(stack.length){
 const [a,b]=stack.pop(),key=a+','+b
 if(a<0||b<0||a>=map.width||b>=map.height||map.cells[key]?.toLowerCase()!==c)continue
 map.cells[key]=color;stack.push([a+1,b],[a-1,b],[a,b+1],[a,b-1])
 }
}
// Draw overlays last without changing implicit IDs or JSON ordering.
function displayObjects(){
 const levels=[[],[],[]]
 for(const o of map.objects){
   const group=modelKinds.get(o.kind).group
   levels[group==='Декорации'?2:group==='Посуда'?1:0].push(o)
 }
 return levels.flat()
}
function at(x,y){
 for(const o of displayObjects().reverse()){
   const [w,h]=size(o)
   if(x>=o.x&&y>=o.y&&x<o.x+w&&y<o.y+h)return map.objects.indexOf(o)
 }
 return -1
}
function cellAction({x,y,a,b},objectOnly=false){
 const key=x+','+y,here=o=>o.x===x&&o.y===y,index=at(x,y)
 if(tool==='drop'){if(map.cells[key]){color=map.cells[key].toLowerCase();choose('brush')}else hint('Клетка пустая');return}
 if(tool==='note'){
 const label=map.placeLabels.slice().reverse().find(here)
 dialog('Клетка '+key,[['name','Подпись',label?.name||'',80],['note','Заметка мастера',map.cellNotes[key]||'',2000]],v=>{
 if(label){
   if(v.name.trim())label.name=v.name
   else map.placeLabels.splice(map.placeLabels.indexOf(label),1)
 }else if(v.name.trim())map.placeLabels.push({x,y,name:v.name})
 if(v.note)map.cellNotes[key]=v.note;else delete map.cellNotes[key]
 });return
 }
 if(!objectOnly&&encounters.click(x,y,here))return
 if(tool==='select'||objectOnly){
 let o=map.objects[index];if(!o)return hint('В этой клетке нет объекта')
 dialog(modelKinds.get(o.kind).name,[['x','X',o.x],['y','Y',o.y],['rotation','Поворот (0–3)',o.rotation],['variant','Вариант (0–2)',o.variant],['blocked','Блокирует проход',!!o.blocked],['storage','Хранилище',!!o.storage],['description','Описание',o.description||'',12000]],v=>Object.assign(map.objects[index],v),o);return
 }
 change(()=>{
 if(tool==='fill')fill(x,y)
 if(tool==='object'){map.objects.push({kind:item.kind,x,y,rotation,variant});stabilizeIds(map.objects)}
 if(tool==='hazard'){map.hazards=map.hazards.filter(o=>!here(o));map.hazards.push({...encounters.trap(),x,y,kind:hazard,triggered:$('triggered').checked})}
 if(tool==='wall')return wallPen.commit(wallPen.begin({x,y,a,b},false))
 if(tool==='eraser'){
 if(wallPen.eraseEdge({x,y,a,b}))return
 if(map.cellNotes[key]){delete map.cellNotes[key];return}
 for(let k of ['placeLabels','hazards','difficultTerrain','thickWalls']){let j=map[k].length-1;while(j>=0&&!here(map[k][j]))j--;if(j>=0){map[k].splice(j,1);return}}
 if(index>=0){map.objects.splice(index,1);stabilizeIds(map.objects)}else delete map.cells[key]
 }
 })
}
board.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
board.onpointerdown=e=>{
 if(drag||e.button!==0)return
 let p=point(e);hover=null
 if(!['wall','brush','pan','ruler'].includes(tool)){draw();return cellAction(p)}
 try{board.setPointerCapture(e.pointerId)}
 catch{hint('Не удалось начать жест. Нажмите на карту ещё раз.');return}
 drag={id:e.pointerId,start:p,last:p,left:e.clientX-dx,top:e.clientY-dy,
   dx,dy,old:tool==='brush'?JSON.stringify(map):null,mode:tool}
 if(tool==='wall')drag.stroke=wallPen.begin(p,e.shiftKey)
 if(tool==='brush')paint(p.x,p.y)
 hover=p;draw()
}
board.onpointermove=e=>{
 if(drag&&drag.id!==e.pointerId)return
 const p=point(e);$('pos').textContent='X '+p.x+'   Y '+p.y
 if(drag?.stroke){wallPen.update(drag.stroke,p);hover=p;draw();return}
 if(drag?.mode==='pan'){dx=e.clientX-drag.left;dy=e.clientY-drag.top;place();return}
 if(drag?.mode==='brush'){
 let {x,y}=drag.last,n=Math.max(Math.abs(x-p.x),Math.abs(y-p.y))
 for(let i=1;i<=n;i++)paint(Math.round(x+(p.x-x)*i/n),Math.round(y+(p.y-y)*i/n))
 drag.last=p
 }
 if(tool!=='wall'&&hover?.x===p.x&&hover?.y===p.y)return
 hover=p;draw()
 const here=o=>o.x===p.x&&o.y===p.y
 board.title=[map.mobs?.find(here),map.hazards.find(here)].filter(Boolean).map(encounters.summary).join('\n')
}
// Commit a stroke before a second touch activates another control. Cancellations
// restore its starting state without consuming an undo or dropping redo.
function finishGesture(commit){
 if(!drag)return
 const d=drag;drag=null;hover=null
 if(board.hasPointerCapture(d.id))board.releasePointerCapture(d.id)
 if(d.stroke){
   $('pos').textContent=''
   if(commit)return change(()=>wallPen.commit(d.stroke))
 }
 if(d.mode==='brush'){
   const next=map;map=JSON.parse(d.old)
   if(commit)return change(()=>map=next)
 }else if(d.mode==='pan'&&!commit){dx=d.dx;dy=d.dy}
 draw()
}
board.onpointerup=board.onpointercancel=board.onlostpointercapture=e=>{
 if(!drag||drag.id!==e.pointerId)return
 if(e.type==='pointerup'&&drag.mode!=='ruler')board.onpointermove(e)
 finishGesture(e.type==='pointerup')
}
for(const type of ['click','input'])document.addEventListener(type,e=>{
 if(drag&&e.target.closest('button,input,select'))finishGesture(true)
},true)
window.addEventListener('blur',()=>finishGesture(false))
board.onpointerleave=()=>{if(!drag){hover=null;draw()}}
function dialog(title,fields,fn,object){
 $('modal').classList.toggle("properties",!!object)
 $('heading').textContent=title;$('fields').textContent=''
 for(let [key,label,value,max] of fields){
 let l=document.createElement('label'),el=document.createElement(max>80?'textarea':'input')
 l.textContent=label;el.name=key
 if(typeof value==='boolean'){el.type='checkbox';el.checked=value}
 else{el.value=value;if(max)el.maxLength=max;else{el.type='number';el.required=true;if(['width','height'].includes(key)){el.min=1;el.max=100}}}
 l.append(el);$('fields').append(l)
 }
 const readItems=object?inventoryEditor(object):null
 $('form').onsubmit=e=>{
 e.preventDefault();let v={}
 for(let [key] of fields){let input=$('form').elements.namedItem(key);v[key]=input.type==='checkbox'?input.checked:input.type==='number'?+input.value:input.value}
 if(readItems){
   v.items=readItems()
   if(v.items===null)return
   try{
     const draft=JSON.parse(JSON.stringify(map))
     Object.assign(draft.objects[map.objects.indexOf(object)],v)
     validate(draft)
   }catch(err){$('inventoryError').textContent=err.message;return}
 }
 $('modal').close();change(()=>fn(v))
 }
 $('modal').showModal()
}
$('cancel').onclick=()=>$('modal').close()
$('create').onclick=()=>dialog('Новая карта',[['name','Название','Локация',80],['width','Ширина',30],['height','Высота',20],['checkerboard','Шахматная заливка',false]],v=>{v.name=v.name.trim()||'Локация';window.atlasProjects?.detach();map=validate(v);fit()})
$('rename').onclick=()=>dialog('Настройки карты',[['name','Название',map.name,80],['checkerboard','Шахматная заливка',map.checkerboard]],v=>{map.name=v.name.trim()||'Локация';map.checkerboard=v.checkerboard})
$('download').onclick=()=>downloadMap(false)
$('game').onclick=()=>downloadMap(true)
function downloadMap(game){
 try{
 let blob=new Blob([formatMap(map,game)],{type:'application/json;charset=utf-8'}),a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=(map.name.trim().replace(/[<>:"/\\|?*\x00-\x1F]/g,'_').replace(/[. ]+$/,'').replace(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?=\.|$)/i,'_$1')||'map')+(game?'-game':'')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch(e){hint(e.message)}
}
$('open').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value=''
 const request=++loadRequest,startRevision=revision
 try{
   if(f.size>2000000)throw Error('Файл больше 2 000 000 байт')
   const bytes=await f.arrayBuffer()
   if(request!==loadRequest)return
   if(drag||revision!==startRevision||document.querySelector('dialog[open]'))
     throw Error('Редактирование продолжается. Завершите правки и откройте файл ещё раз.')
   let text
   try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
   catch{throw Error('Сохраните JSON в кодировке UTF-8')}
   const next=validate(JSON.parse(text))
   hint('Карта открыта')
   window.atlasProjects?.detach()
   change(()=>map=next)
   fit()
 }catch(err){
   if(request===loadRequest)hint(err instanceof SyntaxError?'Неверный формат JSON':err.message)
 }
}
$('grid').onclick=()=>{$('grid').classList.toggle('active',grid=!grid);draw()}
$('fit').onclick=$('full').onclick=fit
function scale(n){if(drag)return;hover=null;zoom=Math.max(.5,Math.min(8,zoom*n));draw()}
$('minus').onclick=()=>scale(.8);$('plus').onclick=()=>scale(1.25)
stage.onwheel=e=>{e.preventDefault();if(e.deltaY)scale(e.deltaY>0?.8:1.25)}
const shortcuts={B:'brush',G:'fill',E:'eraser',I:'drop',H:'pan',V:'select',O:'object',M:'mob',D:'hazard',T:'note',L:'ruler'}
for(const [letter,id] of Object.entries({...shortcuts,W:'wall'})){
 $(id).title+=' ('+letter+')'
 if(id!=='wall')$('keyList').insertAdjacentHTML('beforeend','<kbd>'+letter+'</kbd><span>'+names[id]+'</span>')
}
$('keyList').insertAdjacentHTML('beforeend','<kbd>R</kbd>Повернуть объект<kbd>[ / ]</kbd>Размер кисти')
const helpButton=document.createElement('button')
helpButton.id='helpKeys';helpButton.title='Горячие клавиши (F1)';helpButton.textContent='?'
helpButton.setAttribute('aria-label',helpButton.title)
helpButton.onclick=()=>{$('shortcuts').showModal();$('shortcuts').scrollTop=0}
$('tools').append(helpButton)
document.onkeydown=e=>{
 if(e.defaultPrevented||e.isComposing||e.altKey)return
 const k=e.code
 const help=!e.ctrlKey&&!e.metaKey&&(k==='F1'||e.key==='?'||k==='Slash')
 if($('shortcuts').open&&help){
   e.preventDefault()
   if(!e.repeat)$('shortcuts').close()
   return
 }
 if(document.querySelector('dialog[open]'))return
 if(drag){
   if(k==='Escape')finishGesture(false)
   if((e.ctrlKey||e.metaKey)&&['KeyZ','KeyY','KeyS'].includes(k))e.preventDefault()
   return
 }
 if(e.target.isContentEditable||e.target.matches?.('textarea,input:not([type=range]):not([type=checkbox]):not([type=color])'))return
 if(e.ctrlKey||e.metaKey){
   if(['KeyZ','KeyY','KeyS'].includes(k)){
     e.preventDefault()
     if(!e.repeat||k!=='KeyS')$(k==='KeyS'?(e.shiftKey?'storeMap':'download'):k==='KeyY'||e.shiftKey?'redo':'undo').click()
   }
   return
 }
 if(help){e.preventDefault();if(!e.repeat)helpButton.click();return}
 // Keep native type-ahead while a drop-down has focus.
 if(e.target.matches?.('select'))return
 if(k==='BracketLeft'||k==='BracketRight'){
   if(tool==='brush'){
     e.preventDefault()
     radius=Math.min(9,Math.max(1,radius+(k==='BracketRight'?1:-1)))
     $('radius').value=$('value').textContent=radius
     draw()
   }
   return
 }
 if(['Equal','NumpadAdd','Minus','NumpadSubtract'].includes(k)){ $(k==='Equal'||k==='NumpadAdd'?'plus':'minus').click();return }
 if(e.repeat)return
 if(k==='KeyF')$('grid').click()
 if(k==='Digit0'||k==='Numpad0')fit()
 if(k==='KeyR'&&tool==='object'){
   const p=hover
   $('rotate').click()
   if(p){hover=p;draw()}
 }
 if(k==='KeyW'||k==='KeyU'){choose('wall');if($('wallErase').classList.contains('active'))$('wallErase').click();$(k==='KeyW'?'wallFree':'wallBox').click()}
 if(k==='KeyX'&&tool==='wall')$('wallErase').click()
 if(k==='Escape')choose('brush')
 if(/^Key[A-Z]$/.test(k)&&shortcuts[k[3]])choose(shortcuts[k[3]])
}
if(typeof pixels==='object' && typeof drawObject==='function' &&
   typeof inventoryEditor==='function' && getComputedStyle(document.querySelector('main')).display==='flex'){
 choose('brush');menu()
 new ResizeObserver(draw).observe(stage)
 window.atlasReady=true
}else document.onkeydown=null
