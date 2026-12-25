;(()=>{
 try{
 const check=(v,t)=>{if(!v)throw Error(t)}
 const tap=(x,y)=>cellAction({x,y,a:x+.5,b:y+.5})
 const button=text=>Array.from(document.querySelectorAll('#options button,#encounter button')).find(b=>b.textContent===text).click()
 const edit=(name,description)=>{
   const f=$('encounter').querySelector('form')
   f.elements.namedItem('name').value=name
   f.elements.namedItem('description').value=description
   f.querySelector('.primary').click()
   check(!$('encounter').open,'save template')
 }
 if(!sessionStorage.encTest){
   map=validate({width:4,height:4})
   choose('mob');button('Создать копию');edit('Вождь','Проверка');tap(0,0)
   choose('hazard');button('+ Опасность');button('+ Триггер');edit('Шквал','Ветер');$('triggered').checked=true;tap(1,0)
   sessionStorage.encTest=formatMap(map)
   location.reload()
   return
 }
 check(sessionStorage.encTest===formatMap(map),'draft reload')
 choose('mob')
 const select=$('creature')
 select.value='entry4';select.onchange()
 check(select.title==='Проверка','mobile template reload')
 button('Изменить');edit('Вождь II','Другое');tap(2,0)
 check(map.mobs[1].name==='Вождь II'&&map.mobs[0].name==='Вождь','changed placed mob')
 choose('hazard');$('mode').value='entry0';$('mode').onchange()
 check($('mode').title==='Ветер','hazard reload')
 button('Изменить');edit('Вьюга','Снег');tap(3,0)
 check(map.hazards[1].name==='Вьюга'&&map.hazards[0].triggered&&map.hazards.every(h=>h.triggers[0].event==='enter'),'changed placed trap')
 for(const t of ['hazard','mob']){
   choose(t);button('Изменить');button('Удалить');button('Точно удалить?')
 }
 const saved=JSON.parse(localStorage.getItem('atlas.encounters.1'))
 check(!saved.mobs.length&&!saved.hazards.length&&map.mobs.length===2&&map.hazards.length===2,'template removal')
 console.error('PASS encounter-reload '+innerWidth)
 }catch(e){console.error('FAIL encounter-reload '+e+' '+e.stack)}
})()
