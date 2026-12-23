// Execute with a disposable local draft. Only pointer capture is simulated.
(() => {
 const assert=(ok,why)=>{if(!ok)throw Error(why)}
 const click=id=>$(id).click()
 const pointer=(type,x,y)=>board.dispatchEvent(new PointerEvent(type,{
   pointerId:41,button:0,clientX:board.getBoundingClientRect().x+unit*x,
   clientY:board.getBoundingClientRect().y+unit*y
 }))
 const capture=board.setPointerCapture
 const check=validate
 const count=()=>Object.keys(map.cells).length
 try{
   map=validate({width:16,height:12,thickWalls:[{x:4,y:4}],difficultTerrain:[{x:4,y:4}]})
   past=[];future=[];fit()
   click('brush')
   board.setPointerCapture=()=>{throw Error('capture lost')}
   pointer('pointerdown',1.5,1.5)
   assert(!drag&&!count()&&!past.length,'failed capture modified draft')
   board.setPointerCapture=()=>{}
   pointer('pointerdown',1.5,1.5)
   pointer('pointermove',3.5,1.5)
   stage.dispatchEvent(new WheelEvent('wheel',{deltaY:-120}))
   assert(zoom===1,'zoom changed during stroke')
   click('eraser')
   pointer('pointerup',9.5,1.5)
   assert(!drag&&tool==='eraser'&&count()===3&&past.length===1,'switch during brush')
   click('undo')
   assert(count()===0,'undo switched stroke')
   click('brush')
   for(const ev of ['lostpointercapture','Escape','blur']){
     pointer('pointerdown',1.5,2.5)
     if(ev==='blur')window.dispatchEvent(new Event('blur'))
     else if(ev==='Escape')document.body.dispatchEvent(new KeyboardEvent('keydown',{code:ev,bubbles:true}))
     else pointer(ev,1.5,2.5)
     assert(!count()&&!drag&&!past.length&&future.length===1,ev+' rollback')
   }
   click('redo')
   assert(count()===3,'redo after cancellations')
   pointer('pointerdown',2.5,2.5)
   click('rename')
   assert(!drag&&$('modal').open&&count()===4,'dialog interrupts brush')
   $('form').elements.namedItem('name').value='Проверка'
   $('form').querySelector('.row .primary').click()
   pointer('pointerup',6.5,6.5)
   assert(count()===4&&map.name==='Проверка','late release modified dialog result')
   click('undo')
   assert(count()===4&&map.name!=='Проверка','edit and brush not separated')
   click('undo')
   assert(count()===3,'undo interrupted brush')
   const snapshot=JSON.stringify(map), index=past.length
   pointer('pointerdown',1.5,2.5)
   validate=()=>{throw Error('limit')}
   pointer('pointerup',7.5,2.5)
   validate=check
   assert(!drag&&JSON.stringify(map)===snapshot&&index===past.length&&$('toast').textContent==='limit','failed brush rollback')
   click('plus');click('plus');click('pan')
   pointer('pointerdown',7,5)
   pointer('pointermove',8,6)
   assert(dx||dy,'pan movement')
   pointer('pointercancel',8,6)
   assert(!dx&&!dy,'pan cancellation')
   pointer('pointerdown',7,5)
   pointer('pointerup',8,6)
   const view=[zoom,dx,dy].join()
   click('eraser');pointer('pointerdown',4.5,4.5)
   assert(!map.difficultTerrain.length&&map.thickWalls.length===1,'visible terrain erased first')
   click('undo')
   assert(map.difficultTerrain.length===1&&[zoom,dx,dy].join()===view,'undo kept view')
   click('redo')
   assert(!map.difficultTerrain.length&&[zoom,dx,dy].join()===view,'redo kept view')
   click('object')
   $('items').querySelector('[data-kind="chest"]').click()
   click('brush')
   assert(!$('items').querySelector('.active'),'stale menu selection')
   click('object')
   assert($('items').querySelector('.active').dataset.kind==='chest','selection restoration')
   console.error('PASS state '+innerWidth)
 }catch(e){console.error('FAIL state '+e+' '+e.stack)}
 finally{board.setPointerCapture=capture;validate=check}
})()
