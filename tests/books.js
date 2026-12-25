// In a fresh profile, exercise catalogue download, merge, race and failure paths.
;(async()=>{
 const key='atlas.encounters.1',dlg=$('encounter')
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const stored=()=>JSON.parse(localStorage.getItem(key))
 const click=t=>Array.from(document.querySelectorAll('#options button,#encounter button')).find(b=>b.textContent===t).click()
 const open=()=>{choose('mob');click('Бестиарий ⇅');return dlg.querySelector('input[type=file]')}
 const upload=(el,f)=>{
   Object.defineProperty(el,'files',{value:[f],configurable:true})
   return el.onchange()
 }
 const file=o=>new File([JSON.stringify(o)],'book.json')
 const slow=el=>{
   let resume
   const pending=upload(el,{size:25,arrayBuffer:()=>new Promise(resolve=>resume=()=>resolve(new TextEncoder().encode('{"hazards":[{"name":"Старая","kind":"custom"}]}')))})
   return async()=>{resume();await pending}
 }
 choose('mob');click('+ Моб')
 const form=dlg.querySelector('form')
 for(const [k,v] of Object.entries({name:'Щука',hp:0,ac:0,book:'Река',description:'🐟\n<i>текст</i>'}))form.elements.namedItem(k).value=v
 form.querySelector('.primary').click()
 choose('hazard');click('+ Опасность')
 dlg.querySelector('input[name=name]').value='Омут'
 dlg.querySelector('.primary').click()
 let el=open(),blob
 const orig=URL.createObjectURL,prev=HTMLAnchorElement.prototype.click
 try{
   URL.createObjectURL=b=>{blob=b;return 'blob:dummy'}
   HTMLAnchorElement.prototype.click=()=>{}
   click('Скачать JSON')
 }finally{URL.createObjectURL=orig;HTMLAnchorElement.prototype.click=prev}
 const downloaded=JSON.parse(await blob.text())
 check(downloaded.mobs[0].hp===0&&downloaded.mobs[0].description==='🐟\n<i>текст</i>'&&downloaded.hazards[0].name==='Омут','download')
 const snapshot=localStorage.getItem(key)
 for(const f of [blob,file(null),file({}),file({width:1,mobs:[]}),file({mobs:Array(501).fill(downloaded.mobs[0])}),file({mobs:[{...downloaded.mobs[0],hp:-1}]}),file({mobs:[{...downloaded.mobs[0],name:'Другой'}],hazards:[null]}),new File(['{"hazards":[{"kind":"custom","name":"',new Uint8Array([255]),'"}]}'],'bad.json'),{size:4000001}]){
   await upload(el,f)
   check(localStorage.getItem(key)===snapshot&&dlg.open&&dlg.querySelector('[role=alert]').textContent,'duplicate or invalid')
 }
 const finish=slow(el)
 await upload(el,file({mobs:[...downloaded.mobs,{...downloaded.mobs[0],book:'Озеро'}]}))
 await finish()
 check(!dlg.open&&stored().mobs.length===2&&stored().hazards.length===1,'merge or race')
 el=open()
 const canceled=slow(el)
 dlg.close();await canceled()
 check(stored().hazards.length===1,'cancel')
 el=open()
 const triggers=[{event:'enter'},{event:'exit'},{event:'manual',condition:'Ключ «Зима»\n🔑'}]
 const hazard={kind:'custom',name:'Мороз',description:'Холод\n🧊',triggers}
 for(const invalid of [{hazards:[{...hazard,triggers:[{event:'manual',condition:' '}]}]},{hazards:[{...hazard,triggers:Array(13).fill(triggers[0])}]},{mobs:[{...downloaded.mobs[0],triggers}]}]){
   await upload(el,file(invalid))
   check(dlg.open&&stored().hazards.length===1,'invalid triggers rejected')
 }
 await upload(el,file({hazards:[hazard,hazard]}))
 check(!dlg.open&&stored().hazards.length===2&&stored().hazards[1].description===hazard.description,'hazard-only')
 check(tool==='hazard'&&encounters.trap().name==='Мороз','selected hazard')
 el=open()
 try{
   URL.createObjectURL=b=>{blob=b;return 'blob:dummy'}
   HTMLAnchorElement.prototype.click=()=>{}
   click('Скачать JSON')
 }finally{URL.createObjectURL=orig;HTMLAnchorElement.prototype.click=prev}
 const reread=JSON.parse(await blob.text()).hazards[1]
 check(JSON.stringify(reread.triggers)===JSON.stringify(triggers)&&reread.description===hazard.description,'trigger export')
 await upload(el,blob)
 check(dlg.open&&stored().hazards.length===2,'trigger duplicate')
 localStorage.setItem(key,snapshot)
 await upload(el,file({hazards:[{...hazard,name:'Гроза'}]}))
 check(dlg.open&&localStorage.getItem(key)===snapshot,'stale overwrite')
 console.error('PASS books '+innerWidth)
})().catch(e=>console.error('FAIL books '+e+' '+e.stack))
