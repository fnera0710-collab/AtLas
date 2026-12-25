;(async()=>{
 const dlg=$('encounter'),q=s=>dlg.querySelector(s)
 const check=(v,msg)=>{if(!v)throw Error(msg)}
 const press=t=>[...dlg.querySelectorAll('button')].find(b=>b.textContent===t).click()
 const tap=x=>cellAction({x,y:0,a:x+.5,b:.5})
 const desc='  Ловушка 🐍\r\n  Урон 2к6\n',condition='Открыт сундук\nбез ключа'
 const hazard=(x,event)=>({x,y:0,kind:'custom',name:'Страж '+x,description:desc,triggers:[{event},{event:'manual',condition}]})
 const src={width:6,height:2,hazards:[hazard(0,'exit'),hazard(1,'enter'),hazard(2,'enter'),hazard(3,'enter')],mobs:[0,3].map(x=>({x,y:0,name:'Тень',hp:1,ac:2}))}
 const load=async f=>$('file').onchange({target:{files:[f]}})
 await load(new File([JSON.stringify(src)],'traps.json'))
 const original=formatMap(map)
 choose('hazard');tap(1);press('Активировать вручную')
 check(map.hazards[1].triggers[1].condition===condition,'multiline condition lost')
 check(map.hazards[1].description===desc,'description changed')
 $('undo').click();check(formatMap(map)===original,'manual undo')
 choose('mob');tap(0)
 const move=x=>{q('[name=x]').value=x;press('Сохранить')}
 move(3);check(dlg.open&&formatMap(map)===original,'blocked move')
 move(2);check(!dlg.open&&map.hazards.map(h=>+!!h.triggered).join()==='1,0,1,0','enter and exit')
 const moved=formatMap(map)
 $('undo').click();check(formatMap(map)===original,'move undo')
 $('redo').click();check(formatMap(map)===moved,'move redo')
 let blob
 const old=URL.createObjectURL,click=HTMLAnchorElement.prototype.click
 try{URL.createObjectURL=b=>{blob=b;return 'blob:qa'};HTMLAnchorElement.prototype.click=()=>{};$('download').click()}
 finally{URL.createObjectURL=old;HTMLAnchorElement.prototype.click=click}
 await load(new File(['{"width":1,"height":1}'],'blank.json'))
 await load(blob)
 check(formatMap(map)===moved&&formatMap(JSON.parse(localStorage.atlasDraft))===moved,'download upload draft')
 choose('hazard');tap(2);press('Взвести снова')
 choose('mob');tap(2);q('[name=hp]').value=0;press('Сохранить')
 check(!map.hazards[2].triggered,'health edit caused movement')
 choose('hazard');tap(2)
 for(let i=0;i<10;i++)press('+ Триггер')
 check(q('.trapRules>button').disabled&&dlg.scrollWidth<=dlg.clientWidth+1,'12-rule layout')
 press('Сохранить');check(dlg.open,'empty manual accepted')
 q('.trapRules>div>div:last-child button').click()
 check(!q('.trapRules>button').disabled,'cannot re-add')
 console.error('PASS trap-cycle '+innerWidth)
})().catch(e=>console.error('FAIL trap-cycle '+e+' '+e.stack))
