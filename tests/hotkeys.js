// Run with a disposable draft. Intercept only the two save buttons.
;(()=>{
 const check=(v,msg)=>{if(!v)throw Error(msg)}
 const press=(code,options={},target=document.body)=>{
   const e=new KeyboardEvent('keydown',{code,bubbles:true,cancelable:true,...options})
   target.dispatchEvent(e)
   return e.defaultPrevented
 }
 const save=$('storeMap').onclick,download=$('download').onclick
 try{
   map=validate({width:12,height:8});past=[];future=[];fit()
   for(const [letter,id] of Object.entries({B:'brush',G:'fill',E:'eraser',I:'drop',H:'pan',V:'select',O:'object',M:'mob',D:'hazard',T:'note',L:'ruler'})){
     press('Key'+letter)
     check(tool===id,'tool '+letter)
   }
   press('KeyW',{key:'ц'})
   check(tool==='wall'&&$('wallFree').classList.contains('active'),'Russian layout')
   press('KeyX');press('KeyX',{repeat:true})
   check($('wallErase').classList.contains('active'),'X repeat')
   press('KeyU')
   check($('wallBox').classList.contains('active')&&!$('wallErase').classList.contains('active'),'rectangle')
   press('Escape')
   check(tool==='brush','escape')
   hover={x:1,y:1}
   for(let i=0;i<12;i++)press('BracketRight',{},$('radius'))
   check(radius===9&&$('radius').value==='9'&&$('value').textContent==='9'&&hover?.x===1,'brush maximum and live preview')
   for(let i=0;i<12;i++)press('BracketLeft')
   check(radius===1,'brush minimum')
   press('KeyO',{},$('radius'))
   check(tool==='object','shortcut after slider')
   $('items').querySelector('[data-kind=bed]').click()
   hover={x:2,y:2}
   press('KeyR');press('KeyR',{repeat:true})
   check(rotation===1&&hover?.x===2,'rotation preview')
   press('KeyB',{},$('search'))
   press('KeyB',{isComposing:true})
   press('KeyB',{altKey:true})
   check(tool==='object','text entry or modified key changed tool')
   const old=grid
   press('KeyF');press('KeyF',{repeat:true})
   check(grid!==old,'grid')
   press('Equal');check(zoom>1,'zoom in')
   press('NumpadSubtract');check(zoom===1,'zoom out')
   press('Minus');check(zoom<1,'minus')
   press('Digit0');check(zoom===1,'fit')
   change(()=>map.cells['1,1']='#cc8844')
   check(press('KeyZ',{ctrlKey:true})&&!map.cells['1,1'],'undo')
   check(press('KeyZ',{metaKey:true,shiftKey:true})&&map.cells['1,1'],'Mac redo')
   press('KeyZ',{metaKey:true});press('KeyY',{ctrlKey:true})
   check(map.cells['1,1'],'redo')
   let saves=0,downloads=0
   $('storeMap').onclick=()=>saves++
   $('download').onclick=()=>downloads++
   check(press('KeyS',{ctrlKey:true}),'native save not cancelled')
   press('KeyS',{ctrlKey:true,repeat:true})
   press('KeyS',{metaKey:true,shiftKey:true})
   check(saves===1&&downloads===1,'save targets')
   check(press('F1')&&$('shortcuts').open,'help')
   check($('shortcuts').scrollWidth<=$('shortcuts').clientWidth+1,'help overflow')
   press('F1',{repeat:true});press('KeyB')
   check($('shortcuts').open&&tool==='object','modal shortcut isolation')
   check(press('Slash',{key:'?'})&&!$('shortcuts').open,'close help')
   console.error('PASS hotkeys '+innerWidth)
 }catch(e){console.error('FAIL hotkeys '+e+' '+e.stack)}
 finally{$('storeMap').onclick=save;$('download').onclick=download}
})()
