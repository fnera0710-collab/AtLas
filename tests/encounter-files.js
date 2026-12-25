;(async()=>{
 const check=(v,t)=>{if(!v)throw Error(t)}
 const load=f=>$('file').onchange({target:{files:[f]}})
 const raw={name:'Переправа',width:7,height:5,objects:[{kind:'chest',x:2,y:2,storage:true}],
 mobs:[{x:2,y:2,hp:0,ac:11,name:'Страж',book:'Река',description:'Лёд\n«Дождь»'},{x:3,y:2,name:'Воин',hp:7,ac:14}],
 hazards:[{kind:'custom',x:2,y:2,name:'Водоворот',description:'Сила 15',triggered:true},{kind:'fire',x:1,y:0}]}
 const imported=new File([JSON.stringify(raw)],'test.json')
 await load(imported)
 const full=formatMap(map),dlg=$('encounter')
 check(full===formatMap(raw),'file load')
 const downloads=[]
 const create=URL.createObjectURL,orig=HTMLAnchorElement.prototype.click
 try{
   URL.createObjectURL=b=>{downloads.push(b);return 'blob:sample'}
   HTMLAnchorElement.prototype.click=()=>{}
   $('download').click();$('game').click()
 }finally{URL.createObjectURL=create;HTMLAnchorElement.prototype.click=orig}
 check(await downloads[0].text()===full,'download')
 const game=JSON.parse(await downloads[1].text())
 check(!game.mobs&&game.hazards.length===1&&game.hazards[0].kind==='fire','game download')
 await load(downloads[1]);check(!map.mobs,'game load')
 await load(downloads[0]);check(formatMap(map)===full,'map restoration')
 const tap=()=>cellAction({x:2,y:2,a:2.5,b:2.5})
 const field=k=>dlg.querySelector('[name='+k+']')
 const press=t=>Array.from(dlg.querySelectorAll('button')).find(b=>b.textContent===t).click()
 let resume
 const pending=load({size:30,arrayBuffer:()=>new Promise(r=>resume=()=>r(new TextEncoder().encode('{"width":1,"height":1}')))})
 choose('select');tap();resume();await pending
 check(dlg.open&&formatMap(map)===full,'slow file replaced map')
 check(dlg.scrollWidth<=dlg.clientWidth+1,'dialog overflow')
 field('x').value=3;press('Сохранить')
 check(dlg.open&&formatMap(map)===full&&dlg.querySelector('[role=alert]').textContent,'collision')
 field('x').value=2
 press('Опасность');check(field('triggered').checked,'triggered')
 press('Объект');check($('modal').open,'underlying object');$('cancel').click()
 tap();field('name').value='Копия';press('В каталог')
 check(field('name').value==='Копия','unsaved fields dropped')
 press('Сохранить')
 check(formatMap(map)===full,'copy changed instance')
 choose('mob');cellAction({x:5,y:4})
 check(map.mobs[2].name==='Копия','copy placement')
 choose('select');tap();press('Опасность');press('Удалить');press('Точно удалить?')
 check(map.hazards.length===1,'delete')
 $('undo').click()
 check(map.hazards.length===2&&formatMap(JSON.parse(localStorage.atlasDraft))===formatMap(map),'undo or autosave')
 console.error('PASS encounter-files '+innerWidth)
})().catch(e=>console.error('FAIL encounter-files '+e+' '+e.stack))
