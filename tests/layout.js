// Run after public/index.html in a disposable browser tab.
// Exercise at 320×568, 390×844, 780×320, 844×390 and 1366×768.
;(()=>{
 const errors=[]
 const check=(condition,label)=>{if(!condition)errors.push(label)}
 const elem=s=>document.querySelector(s)
 const bounds=s=>elem(s).getBoundingClientRect()
 const noOverflow=s=>{
   const el=elem(s)
   check(el.scrollWidth<=el.clientWidth+1,s+' horizontal overflow '+el.scrollWidth+' > '+el.clientWidth)
 }
 const inside=(a,b)=>{
   const child=bounds(a),parent=bounds(b)
   check(child.left>=parent.left-1 && child.right<=parent.right+1 &&
         child.top>=parent.top-1 && child.bottom<=parent.bottom+1 &&
         child.width>0 && child.height>0,a+' outside '+b)
 }
 try{
   const items=Array.from({length:21},()=>({name:'Щ'.repeat(160),quantity:999999}))
   map=validate({width:100,height:100,name:'Щ'.repeat(80),objects:[{kind:'chest',storage:true,x:0,y:0,items}]})
   fit()
   $('pos').textContent='X 99   Y 99'
   for(const s of ['html','header','footer','nav'])noOverflow(s)
   for(const id of ['projects','storeMap','create','open','game','rename','download'])inside('#'+id,'header')
   check(stage.clientHeight>=innerHeight*.5,'stage too short')
   inside('#board','#stage')
   $('tools').scrollTop=$('tools').scrollHeight
   inside('#pan','nav')
   choose('object')
   inside('aside','main')
   for(const id of ['looks','search','group','items'])inside('#'+id,'aside')
   check($('items').clientHeight>=92,'catalog too short')
   noOverflow('#items')
   item=catalog.reduce((a,b)=>a.name.length>b.name.length?a:b)
   for(const k of ['object','wall','hazard','mob','brush','fill']){
     choose(k,false)
     const bar=$('options')
     for(const el of bar.querySelectorAll('button,input,select')){
       const r=el.getBoundingClientRect(),b=bar.getBoundingClientRect()
       check(r.top>=b.top-1 && r.bottom<=b.top+bar.clientHeight+1,k+' clipped '+el.id)
     }
   }
   choose('select')
   cellAction({x:0,y:0})
   $('inventoryError').textContent='Д'.repeat(160)
   for(const s of ['dialog','#inventoryError','.inventory','#entries fieldset'])noOverflow(s)
   inside('.row .primary','dialog')
   $('modal').scrollTop=$('modal').scrollHeight
   inside('#cancel','dialog')
   $('cancel').click()
   if(errors.length)throw Error(errors.join(', '))
   console.error('PASS layout '+innerWidth+'×'+innerHeight)
 }catch(e){console.error('FAIL layout '+innerWidth+'×'+innerHeight+' '+e+' '+e.stack)}
})()
