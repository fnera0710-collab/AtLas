// Run in an isolated editor tab. Inspect pixels in the editor and library thumbnail.
;(()=>{
 const original=map
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 try{
   const mobs=['Гоблин','Волк','Скелет','Огр'].map((name,x)=>({x,y:0,name,hp:x===3?0:7,ac:11}))
   map=validate({width:4,height:1,mobs,placeLabels:[{x:2,y:0,name:'Форт'}],
     hazards:[{x:0,y:0,kind:'custom',name:'Яма',triggers:[{event:'enter'}]},{x:1,y:0,kind:'custom',name:'Яма',triggered:true,triggers:[{event:'exit'}]},
              {x:2,y:0,kind:'snare',triggers:[{event:'manual',condition:'Шум'}]}]})
   const before=JSON.stringify(map),canvas=document.createElement('canvas')
   function inspect(c,u,left,top){
     const pixel=(x,y)=>Array.from(c.getImageData(Math.floor(left+x*u),Math.floor(top+y*u),1,1).data).slice(0,3).join()
     check(pixel(.835,.15)==='255,207,72','active bolt')
     check(pixel(1.835,.15)==='199,199,212','spent bolt')
     check(pixel(2.835,.15)==='255,207,72','manual bolt')
     check(pixel(.625,.67)==='181,55,39','active hazard')
     check(pixel(1.625,.67)==='98,98,114','spent hazard')
     check(pixel(2.73,.465)==='181,55,39','label with hazard')
     check(pixel(2.03,.89)!==pixel(3.03,.89),'label under token')
     check(pixel(3.21,.50)==='69,68,83','zero hp')
   }
   fit()
   const scale=ctx.getTransform().a
   inspect(ctx,unit*scale,0,0)
   projectPreview(canvas,map)
   inspect(canvas.getContext('2d'),152,16,88)
   if(window.captureTokens)console.error('SHEET tokens '+canvas.toDataURL().split(',')[1])
   const c=canvas.getContext('2d')
   for(const u of [3,7.7,14,22,56,111]){
     c.clearRect(0,0,640,328)
     encounters.paint(c,map,u)
     const pixels=c.getImageData(0,0,640,328).data
     let painted=0
     for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
       const at=i>>2
       check((at%640)<Math.ceil(4*u)&&Math.floor(at/640)<Math.ceil(u),'out of bounds '+u+' @ '+(at%640)+','+Math.floor(at/640))
       painted++
     }
     check(painted>0,'empty tokens')
   }
   check(before===JSON.stringify(map),'drawing modified map')
   delete map.mobs
   draw()
   const rgb=(c,x,y)=>Array.from(c.getImageData(x,y,1,1).data).slice(0,3).join()
   check(rgb(ctx,unit*scale*2.26,unit*scale*.85)==='181,55,39','hazard behind caption')
   projectPreview(canvas,map)
   check(rgb(canvas.getContext('2d'),16+152*2.26,88+152*.85)==='181,55,39','preview with caption')
   check(rgb(canvas.getContext('2d'),16+152*.835,88+152*.15)==='255,207,72','trigger without mob')
   if(window.captureTokens)console.error('SHEET traps '+canvas.toDataURL().split(',')[1])
   console.error('PASS tokens')
 }catch(e){console.error('FAIL tokens '+e+' '+e.stack)}
 finally{map=original;fit()}
})()
