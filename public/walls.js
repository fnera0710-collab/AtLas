// Keep a pending stroke separate from the saved map until pointerup.
const wallPen=(()=>{
 let box=false,erase=false
 function controls(add){
   add('<div class="wallModes"><button id="wallFree" title="Кисть (W)">Кисть</button><button id="wallBox" title="Прямоугольник (U)"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="3" width="14" height="10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 1"/></svg>Рамка</button><button id="wallErase" title="Стирать стены (X)">Стереть</button></div>')
   function sync(){
     for(const [id,on] of [['wallFree',!box],['wallBox',box],['wallErase',erase]]){
       $(id).classList.toggle('active',on);$(id).setAttribute('aria-pressed',String(on))
     }
     draw()
   }
   $('wallFree').onclick=()=>{box=false;sync()}
   $('wallBox').onclick=()=>{box=true;sync()}
   $('wallErase').onclick=()=>{erase=!erase;sync()}
   sync()
 }
 function clipped(p){
   return {...p,a:Math.max(0,Math.min(map.width,p.a)),b:Math.max(0,Math.min(map.height,p.b))}
 }
 function nearest(p){
   const v=Math.abs(p.a-Math.round(p.a))<Math.abs(p.b-Math.round(p.b))
   return [v?Math.round(p.a):p.x,v?p.y:Math.round(p.b),v]
 }
 function begin(p,shift){
   p=clipped(p)
   const stroke={box:shift||box,erase,layer,first:p,tiles:new Map(),last:p,moved:false}
   update(stroke,p)
   return stroke
 }
 function update(s,p){
   p=clipped(p)
   if(Math.hypot(p.a-s.first.a,p.b-s.first.b)>=.28)s.moved=true
   const cells=s.layer!=='walls'
   const put=(x,y,v=false)=>s.tiles.set((v?'v':'h')+x+','+y,{x,y,v})
   if(s.box){
     const l=Math.min(p.x,s.first.x),r=Math.max(p.x,s.first.x),t=Math.min(p.y,s.first.y),b=Math.max(p.y,s.first.y)
     s.tiles.clear()
     for(let x=l;x<=r;x++){
       put(x,t);put(x,cells?b:b+1)
       if(s.layer==='difficultTerrain')for(let y=t+1;y<b;y++)put(x,y)
     }
     for(let y=t;y<=b;y++){put(l,y,!cells);put(cells?r:r+1,y,!cells)}
     s.size=(r-l+1)+' × '+(b-t+1)
   }else if(cells){
     const {x,y}=s.last,n=Math.max(1,Math.abs(x-p.x),Math.abs(y-p.y))
     for(let i=1;i<=n;i++)put(Math.round(x+(p.x-x)*i/n),Math.round(y+(p.y-y)*i/n))
   }else{
     const tx=Math.max(0,Math.min(map.width,Math.round(p.a))),ty=Math.max(0,Math.min(map.height,Math.round(p.b)))
     if(!s.tip){
       if(!s.moved){put(...nearest(s.first));return}
       s.tiles.clear()
       // Snap both ends to vertices. Flooring only the starting point would
       // grow an extra segment when drawing backwards from an exact joint.
       const ax=Math.round(s.first.a),ay=Math.round(s.first.b)
       if(tx===ax&&ty===ay){
         // Short drag within one snap region: preview one edge along the
         // stroke, without anchoring future segments to a provisional edge.
         const dx=p.a-s.first.a,dy=p.b-s.first.b
         if(Math.abs(dy)>Math.abs(dx)){
           put(ax,Math.min(map.height-1,Math.floor((p.b+s.first.b)/2)),true)
         }else{
           put(Math.min(map.width-1,Math.floor((p.a+s.first.a)/2)),ay)
         }
         return
       }
       s.tip=[ax,ay]
     }
     let [x,y]=s.tip
     const nx=Math.abs(tx-x),ny=Math.abs(ty-y),sx=Math.sign(tx-x),sy=Math.sign(ty-y)
     let i=0,j=0
     while(i<nx||j<ny){
       const diff=(2*i+1)*ny-(2*j+1)*nx
       if(j===ny||i<nx&&(diff<0||diff===0&&sx>0)){
         put(Math.min(x,x+sx),y,false);x+=sx;i++
       }else{put(x,Math.min(y,y+sy),true);y+=sy;j++}
     }
     s.tip=[x,y]
     if(!s.tiles.size)put(...nearest(s.first))
   }
   s.last=p
 }
 function preview(c,u,p,s){
   const a=s||begin(p,false)
   c.save()
   c.strokeStyle=c.fillStyle=a.erase?'#ff786e':'#61ebd3'
   c.lineWidth=Math.max(2,u*.14);c.lineCap='round'
   c.beginPath()
   for(const {x,y,v} of a.tiles.values()){
     if(a.layer==='walls'){c.moveTo(x*u,y*u);c.lineTo((x+Number(!v))*u,(y+Number(v))*u)}
     else {c.globalAlpha=.58;c.fillRect(x*u,y*u,u,u)}
   }
   c.stroke();c.restore()
   if(s&&a.box){
     $('pos').textContent=a.size+' кл.'
     const w=map.width*u,h=map.height*u
     if(w<48||h<24)return
     c.save();c.font='bold 12px Arial';c.textAlign='center';c.textBaseline='middle'
     const half=Math.min(w/2,c.measureText(a.size).width/2+8)
     const x=Math.max(half,Math.min(w-half,(s.first.x+p.x+1)*u/2))
     const top=Math.min(s.first.y,p.y)*u
     const y=top>=27?top-15:Math.min(h-11,(Math.max(s.first.y,p.y)+1)*u+15)
     c.fillStyle='#181823';c.fillRect(x-half,y-10,2*half,20)
     c.fillStyle=a.erase?'#ff8c87':'#74f1dc';c.fillText(a.size,x,y,half*2-6);c.restore()
   }
 }
 function commit(s){
   const key=({x,y,v})=>(v?'v':'h')+x+','+y
   const single=!s.box&&!s.moved&&!s.erase&&s.tiles.size===1
   if(s.layer!=='walls'){
     const list=new Map(map[s.layer].map(o=>[key(o),o]))
     for(const [k,{x,y}] of s.tiles){
       if(s.erase||single&&list.has(k))list.delete(k)
       else list.set(k,{x,y})
     }
     map[s.layer]=[...list.values()];return
   }
   const edges=new Map()
   for(const w of map.walls){
     const v=w.x1===w.x2
     const x=Math.min(w.x1,w.x2),y=Math.min(w.y1,w.y2)
     const n=Math.abs(w.x2-w.x1)+Math.abs(w.y2-w.y1)
     for(let i=0;i<n;i++){
       const e={x:v?x:x+i,y:v?y+i:y,v}
       edges.set(key(e),e)
     }
   }
   let changed=false
   for(const [k,e] of s.tiles){
     if(s.erase||single&&edges.has(k)){if(edges.delete(k))changed=true}
     else if(!edges.has(k)){edges.set(k,e);changed=true}
   }
   if(!changed)return false
   // Coalesce only collinear neighbours, retaining gaps and doorways.
   const walls=[]
   for(const {x,y,v} of [...edges.values()].sort((a,b)=>a.v-b.v||(a.v?a.x-b.x||a.y-b.y:a.y-b.y||a.x-b.x))){
     const prev=walls[walls.length-1]
     if(prev&&(prev.x1===prev.x2)===v&&prev.x2===x&&prev.y2===y){
       if(v)prev.y2++;else prev.x2++
     }else walls.push({x1:x,y1:y,x2:x+Number(!v),y2:y+Number(v)})
   }
   map.walls=walls
   return true
 }
 function eraseEdge(p){
   p=clipped(p)
   const [x,y,v]=nearest(p)
   if(Math.abs(v?p.a-x:p.b-y)>.2+1e-9)return false
   const tiles=new Map([[(v?'v':'h')+x+','+y,{x,y,v}]])
   return commit({layer:'walls',erase:true,tiles})
 }
 return {eraseEdge,controls,begin,update,preview,commit}
})()
