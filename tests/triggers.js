;(()=>{
 try{
 const d=$('encounter'),q=s=>d.querySelector(s),check=(v,t)=>{if(!v)throw Error(t)}
 const press=t=>Array.from(document.querySelectorAll('#options button,#encounter button')).find(b=>b.textContent===t).click()
 const tap=x=>cellAction({x,y:0,a:x+.5,b:.5})
 const save=()=>{press('Сохранить');check(!d.open,'save '+d.innerText)}
 const add=(event,condition)=>{
   press('+ Триггер')
   const row=q('.trapRules>div').lastElementChild,s=row.querySelector('select')
   s.value=event;s.onchange()
   if(condition)row.querySelector('textarea').value=condition
 }
 map=validate({width:7,height:3})
 choose('hazard');tap(0);choose('select');tap(0)
 q('textarea').value='Вспышка 2к6';add('enter');add('manual','Нажать рычаг')
 check(d.scrollWidth<=d.clientWidth+1,'overflow')
 save()
 const before=formatMap(map)
 check(JSON.parse(before).hazards[0].triggers[1].condition==='Нажать рычаг','manual')
 const game=JSON.parse(formatMap(map,true)).hazards[0]
 check(game.kind==='fire'&&!game.triggers&&!game.description,'game')
 map=validate(JSON.parse(before))
 choose('mob');tap(0);check(map.hazards[0].triggered,'enter')
 $('undo').click();check(formatMap(map)===before,'undo')
 choose('hazard');press('+ Опасность')
 q('[name=name]').value='Камень';add('exit');save();tap(1)
 check(JSON.parse(localStorage.getItem('atlas.encounters.1')).hazards[0].triggers[0].event==='exit','catalog')
 choose('mob');tap(1);check(!map.hazards[1].triggered,'premature exit')
 tap(1);q('[name=x]').value=0;save()
 check(map.hazards.every(h=>h.triggered),'move')
 choose('select');tap(1);press('Взвести снова');check(!map.hazards[1].triggered,'reset')
 tap(1);press('Активировать вручную');check(map.hazards[1].triggered,'activate')
 tap(1);q('.trapRules>div button').click();save();check(!map.hazards[1].triggers,'remove')
 console.error('PASS triggers '+innerWidth)
 }catch(e){console.error('FAIL triggers '+e+' '+e.stack)}
})()
