// Execute in a disposable browser profile. Synthesized pointers need a capture stub.
(() => {
 const capture = board.setPointerCapture
 const text = ctx.fillText
 const assert = (ok, why) => { if (!ok) throw Error(why) }
 const click = id => $(id).click()
 const input = (id,v,event='change') => {
   $(id).value=v
   $(id).dispatchEvent(new Event(event))
 }
 const field = key => $('form').elements.namedItem(key)
 const submit = () => $('form').querySelector('.row .primary').click()
 const pointEvent = (action,x,y,id=11) => {
   const r=board.getBoundingClientRect()
   board.dispatchEvent(new PointerEvent('pointer'+action,{
     pointerId:id,button:0,clientX:r.x+x*unit,clientY:r.y+y*unit
   }))
 }
 const tap=(x,y)=>{ pointEvent('down',x,y); pointEvent('up',x,y) }
 const count=()=>Object.keys(map.cells).length
 try {
   board.setPointerCapture=()=>{}
   map=validate({width:12,height:10,objects:[{kind:'bed',x:2,y:2}],
     walls:[{x1:9,y1:7,x2:4,y2:7}]})
   past=[];future=[];fit()
   click('brush')
   input('custom','#aabbcc')
   input('radius',1,'input')
   pointEvent('down',.5,.5)
   pointEvent('move',5.5,.5,12)
   assert(count()===1,'foreign pointer')
   pointEvent('move',5.5,.5)
   pointEvent('up',5.5,.5)
   assert(count()===6 && map.cells['4,0'].toLowerCase()==='#aabbcc','brush interpolation')
   click('undo');assert(count()===0,'one undo per stroke')
   click('redo');assert(count()===6,'redo')
   input('radius',3,'input')
   tap(11.5,9.5)
   assert(count()===7,'brush clipped at corner')
   pointEvent('down',3.5,3.5);pointEvent('cancel',3.5,3.5)
   assert(count()===7,'cancel brush')
   input('custom','#223344')
   click('drop');tap(.5,.5)
   assert(tool==='brush' && color.toLowerCase()==='#aabbcc','eyedropper')
   click('wall');input('mode','walls')
   tap(6.5,7.05)
   assert(map.walls.length===2 && map.walls.some(w=>w.x2===6)
     && map.walls.some(w=>w.x1===7),'split reversed wall')
   tap(11.95,2.5)
   assert(map.walls.some(w=>w.x1===12 && w.x2===12),'right boundary wall')
   click('eraser');tap(11.95,2.5)
   assert(map.walls.length===2,'erase wall')
   click('wall')
   for (const mode of ['thickWalls','difficultTerrain']) {
     input('mode',mode); tap(1.5,4.5)
     assert(map[mode].length===1,mode)
     tap(1.5,4.5);assert(!map[mode].length,mode+' toggle')
   }
   click('hazard')
   for (const h of ['fire','lava','poison','acid','spikes','snare']) {
     input('mode',h);tap(4.5,4.5)
     assert(map.hazards.length===1 && map.hazards[0].kind===h,'hazard '+h)
   }
   click('triggered');tap(4.5,4.5)
   assert(map.hazards[0].triggered,'triggered')
   click('note');tap(4.5,4.5)
   field('name').value='Мост';field('note').value='Ключ в воде'
   submit()
   assert(map.cellNotes['4,4']==='Ключ в воде' && map.placeLabels[0].name==='Мост','notes')
   click('eraser');tap(4.5,4.5)
   assert(!map.cellNotes['4,4'] && map.placeLabels.length===1,'erase note')
   tap(4.5,4.5);assert(!map.placeLabels.length && map.hazards.length===1,'erase label')
   tap(4.5,4.5);assert(!map.hazards.length,'erase hazard')
   click('select');tap(2.5,3.5)
   field('rotation').value=1;field('variant').value=2;field('x').value=11
   submit()
   assert($('modal').open && map.objects[0].x===2,'invalid rotated bounds')
   field('x').value=5;field('description').value='Кровать';field('blocked').click()
   submit()
   const obj=map.objects[0]
   assert(obj.rotation===1 && obj.variant===2 && obj.blocked && obj.x===5
     && obj.description==='Кровать','edit object')
   tap(6.5,2.5);field('x').value=1;click('cancel')
   assert(map.objects[0].x===5,'cancel object')
   let labels=[]
   ctx.fillText=function(value,...args){labels.push(value);return text.call(this,value,...args)}
   click('ruler')
   const before=JSON.stringify(map)
   pointEvent('down',.5,.5);pointEvent('move',3.5,4.5)
   assert(labels.some(s=>String(s).includes('5.0')),'ruler')
   pointEvent('up',3.5,4.5)
   const old=unit
   click('plus');click('plus')
   assert(unit>old,'zoom in')
   click('pan')
   pointEvent('down',6.5,5.5);pointEvent('move',7.5,6.5);pointEvent('up',7.5,6.5)
   assert(dx!==0 || dy!==0,'pan')
   click('minus');click('full')
   assert(dx===0 && dy===0 && unit===old,'fit')
   assert(before===JSON.stringify(map),'view controls preserve data')
   map=validate({width:12,height:10,objects:[{kind:'chest',x:3,y:3,id:'object-2'}],
     walls:[{x1:3,y1:3,x2:5,y2:3}]})
   fit()
   click('brush');input('radius',1,'input')
   pointEvent('down',.5,.5);pointEvent('up',5.5,.5)
   assert(count()===6,'last pointerup position without intervening pointermove')
   click('object')
   const chest=[...$('items').children].find(b=>b.dataset.kind==='chest')
   chest.click()
   tap(7.5,6.5)
   assert(map.objects.length===2 && map.objects[0].id==='object-2'
     && map.objects[1].id!=='object-2','preserve explicit ID when adding second object')
   click('eraser');tap(3.5,3.48)
   assert(map.objects.length===1 && map.objects[0].x===7 && map.walls.length===1
     && map.walls[0].x1===3,'center eraser preserves adjacent wall')
   tap(3.5,3.05)
   assert(map.walls.length===1 && map.walls[0].x1===4,'edge eraser cuts wall')
   map=validate({width:4,height:1,cells:{'0,0':'#347b9a','1,0':'#347B9A','2,0':'#347b9a','3,0':'#FFFFEE'}})
   fit();past=[];future=[]
   click('drop');tap(1.5,.5)
   assert($('options').querySelector('.chosen')?.title==='#347b9a','mixed-case palette match')
   click('fill');tap(.5,.5)
   assert(past.length===0&&map.cells['1,0']==='#347B9A','equivalent fill preserves original spelling')
   input('custom','#ff8800');tap(.5,.5)
   assert([0,1,2].every(x=>map.cells[x+',0']==='#ff8800')&&map.cells['3,0']==='#FFFFEE','fill across hex case')
   click('undo')
   assert(map.cells['1,0']==='#347B9A','undo retains imported case')
   console.error('PASS tools '+innerWidth)
 } catch(e) {
   console.error('FAIL tools '+e+' '+e.stack)
 } finally {
   board.setPointerCapture=capture
   ctx.fillText=text
 }
})()
