;(async()=>{
 try{
 const check=(v,t)=>{if(!v)throw Error(t)}
 const click=t=>Array.from(document.querySelectorAll('button')).find(b=>b.textContent===t&&b.closest('#options,#encounter')).click()
 const edit=(values)=>{
  const f=$('encounter').querySelector('form')
  for(const [k,v] of Object.entries(values))f.elements.namedItem(k).value=v
  f.querySelector('.primary').click()
  check(!$('encounter').open,'form '+f.innerText)
 }
 const tap=(x,y)=>cellAction({x,y,a:x+.5,b:y+.5})
 map=validate({width:10,height:8})
 $('mob').click();click('+ Моб')
 edit({name:'Змей',book:'Болота',hp:22,ac:14,description:'Укус <b>2d6</b>'})
 tap(1,1);tap(2,2);tap(1,1);edit({hp:5,x:3})
 check(map.mobs[0].hp===5&&map.mobs[1].hp===22,'instance')
 $('hazard').click();click('+ Опасность');edit({name:'Трясина',description:'Проверка силы'})
 tap(3,1);tap(4,2);$('select').click();tap(4,2);edit({description:'Опутывает'})
 const full=formatMap(map),game=JSON.parse(formatMap(map,true))
 check(!game.mobs&&!game.hazards.length,'game')
 map=validate(JSON.parse(full))
 check(map.mobs[0].book==='Болота'&&map.hazards[1].description==='Опутывает'&&map.hazards[0].description==='Проверка силы','roundtrip')
 projectPreview(document.createElement('canvas'),map)
 $('eraser').click();tap(3,1);check(map.mobs.length===1,'erase')
 $('undo').click();check(map.mobs.length===2,'undo')
 check(JSON.parse(localStorage.getItem('atlas.encounters.1')).mobs[0].hp===22,'saved')
 $('mob').click();click('Бестиарий ⇅')
 const file=$('encounter').querySelector('input')
 const dt=new DataTransfer()
 dt.items.add(new File([JSON.stringify({mobs:[{name:'Фея',book:'Лес',hp:1,ac:10}],hazards:[]})],'book.json'))
 file.files=dt.files;await file.onchange()
 check(!$('encounter').open&&$('creature').options.length===6,'import')
 console.error('PASS encounters')
 }catch(e){console.error('FAIL '+e+' '+e.stack)}
})()
