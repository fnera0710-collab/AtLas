// Run on a disposable loaded page. Covers actual catalog canvases and board.
(()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const hash=bytes=>{
   let h=2166136261
   for(const value of bytes)h=Math.imul(h^value,16777619)
   return h>>>0
 }
 try{
  const menus=new Set(),boards=new Set()
  choose('object')
  grid=false;hover=null
  for(let v=0;v<3;v++){
   looks[v].click()
   const buttons=[...$('items').children]
   check(buttons.length===281,'count')
   check($('items').scrollWidth<=$('items').clientWidth+1,'menu overflow')
   for(const b of buttons){
    const k=b.dataset.kind,i=modelKinds.get(k),c=b.querySelector('canvas')
    check(b.querySelector('em').textContent===i.variants[v],'caption '+k)
    const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data
    check(data.some(value=>value),'menu empty '+k)
    const sig=hash(data)
    check(!menus.has(sig),'repeated menu '+k+v)
    menus.add(sig)
   }
   for(let rot=0;rot<4;rot++){
     // 17 by 17 padded cells, one slot per object. 24 screen pixels per tile.
     const objects=catalog.map((i,n)=>({kind:i.kind,variant:v,rotation:rot,x:5*(n%17),y:5*Math.floor(n/17)}))
     map=validate({width:85,height:85,objects})
     zoom=24/Math.min(84,(stage.clientWidth-40)/85,(stage.clientHeight-40)/85)
     draw()
     const factor=Math.min(devicePixelRatio,4096/(85*unit)),u=unit*factor
     const blank=ctx.getImageData(board.width-2,board.height-2,1,1).data
     for(const o of map.objects){
       const [w,h]=size(o)
       const pixels=ctx.getImageData(Math.round(o.x*u),Math.round(o.y*u),Math.round(w*u),Math.round(h*u)).data
       check(pixels.some((z,i)=>z!==blank[i%4]),'empty on map '+o.kind+' '+v+' '+rot)
       if(!rot){
         const sig=hash(pixels)
         check(!boards.has(sig),'repeat map '+o.kind+' '+v)
         boards.add(sig)
       }
     }
   }
  }
  $('items').firstElementChild.click()
  check(variant===2&&$('variant').selectedIndex===2,'placement variant')
  $('variant').selectedIndex=1;$('variant').onchange({target:$('variant')})
  check(looks[1].getAttribute('aria-pressed')==='true','sync')
  console.error('PASS sprites '+innerWidth+' menu '+menus.size+' map '+boards.size+' rotations '+boards.size*4)
 }catch(e){console.error('FAIL sprites '+e+' '+e.stack)}
})()
