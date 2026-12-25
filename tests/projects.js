// Run against the served editor in a fresh, disposable profile. This test creates
// and removes its own projects and replaces the profile's working draft.
;(async()=>{
 const check=(ok,why)=>{if(!ok)throw Error(why)}
 const visible=id=>!!$(id)?.getClientRects().length
 const click=id=>{
   const el=$(id)
   check(el&&visible(id)&&!el.disabled,'unavailable button #'+id)
   el.click()
 }
 const wait=(test,label)=>new Promise((resolve,reject)=>{
   const watcher=new MutationObserver(poll)
   const timeout=setTimeout(()=>{
     watcher.disconnect()
     reject(Error('timeout: '+label+' / '+$('library').innerText.slice(0,260)))
   },7000)
   function poll(){
     try{
       if(!test())return
       watcher.disconnect();clearTimeout(timeout);resolve()
     }catch(e){watcher.disconnect();clearTimeout(timeout);reject(e)}
   }
   watcher.observe(document.body,{childList:true,attributes:true,subtree:true})
   poll()
 })
 const cards=()=>Array.from($('projectList').querySelectorAll('article'))
 const find=name=>cards().find(card=>card.textContent.includes(name))
 const action=(card,kind)=>{
   const el=card?.querySelector('[data-action="'+kind+'"]')
   check(el&&!el.disabled&&el.getClientRects().length,'unavailable card action '+kind)
   el.click()
 }
 const query=async(term,n)=>{
   $('projectQuery').value=term
   $('projectQuery').dispatchEvent(new Event('input',{bubbles:true}))
   await wait(()=>cards().length===n,'search '+term)
 }
 const library=async()=>{
   if(!visible('library')){
     await wait(()=>!$('projects').disabled,'projects button')
     click('projects')
   }
   await wait(()=>visible('library')&&visible('backEditor')&&visible('projectList')&&!$('backEditor').disabled,'show library')
 }
 const editor=async()=>{
   if(visible('library'))click('backEditor')
   await wait(()=>!visible('library')&&visible('board'),'return editor')
 }
 const save=async(name,count)=>{
   await wait(()=>!$('storeMap').disabled,'enable save')
   click('storeMap')
   await wait(()=>!$('storeMap').disabled,'save complete')
   await library()
   await wait(()=>cards().length===count&&find(name)&&!$('storeMap').disabled,'save '+name)
 }
 const modal=async(card,kind)=>{
   action(card,kind)
   await wait(()=>visible('projectDialog')&&visible('confirmProject'),kind+' dialog')
 }
 const dismiss=async(id)=>{
   click(id)
   await wait(()=>!visible('projectDialog')&&!$('storeMap').disabled,'close '+id)
 }
 const open=async(card,name)=>{
   action(card,'open')
   await wait(()=>!visible('library')&&map.name===name&&!$('storeMap').disabled,'open '+name)
 }
 const remove=async(card)=>{
   const n=cards().length
   await modal(card,'delete')
   await dismiss('confirmProject')
   await wait(()=>cards().length===n-1,'delete')
 }
 const load=async source=>{
   const file=new File([JSON.stringify(source)],'sample.json',{type:'application/json'})
   await $('file').onchange({target:{files:[file]}})
   check(map.name===source.name,'import')
 }
 const a='Лагерь у реки', b='Северная башня', c='Роща', d='Озеро <em>А</em> & Б'
 const sample={name:a,width:10,height:8,cells:{'1,1':'#bbaacc'},cellNotes:{'0,0':'Ключ'},
   mobs:[{x:1,y:2,hp:0,ac:11,name:'Пёс',book:'Лес',description:'Следопыт'}],
   hazards:[{x:1,y:2,kind:'custom',name:'Омут',description:'Затягивает',triggers:[{event:'exit'}],triggered:true}],
   objects:[{kind:'chest',x:2,y:2,storage:true,items:[{name:'Гранат',quantity:4}]}]}
 check(window.atlasReady,'editor startup')
 check((await projectDB.list()).length===0,'requires an isolated empty project database')
 await load(sample)
 // Start a stroke while the previous asynchronous save is in flight.
 // Cancelling it must not leave preview pixels in the persistent draft.
 const capture=board.setPointerCapture
 try{
   click('brush')
   click('storeMap')
   board.setPointerCapture=()=>{}
   const r=board.getBoundingClientRect()
   board.dispatchEvent(new PointerEvent('pointerdown',{pointerId:97,button:0,
     clientX:r.left+unit/2,clientY:r.top+unit/2}))
   check(map.cells['0,0'],'no live brush stroke')
   await wait(()=>!$('storeMap').disabled,'save during brush')
   board.dispatchEvent(new PointerEvent('pointercancel',{pointerId:97}))
   check(!map.cells['0,0']&&!JSON.parse(localStorage.atlasDraft).cells['0,0'],'cancelled brush persisted')
 }finally{board.setPointerCapture=capture}
 await library()
 await wait(()=>cards().length===1&&find(a),'initial save')
 const startTool=tool
 document.body.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,code:startTool==='pan'?'KeyB':'KeyH'}))
 check(tool===startTool,'library shortcut changed active tool')
 await editor()
 click('rename')
 $('form').elements.namedItem('name').value=b
 $('form').querySelector('.row .primary').click()
 check(map.name===b,'rename draft')
 await save(b,1)
 check(!find(a),'linked update left stale project')
 const [saved]=await projectDB.list()
 check(saved.name===b&&saved.version===2,'linked save did not increment the same project version')
 action(find(b),'duplicate')
 await wait(()=>cards().length===2&&!$('storeMap').disabled,'duplicate')
 const copy=cards().find(card=>card.textContent.includes('копия')||card.textContent.includes('Копия'))
 check(copy,'copy needs distinct name')
 await modal(copy,'rename')
 $('projectName').value='Отменённое имя'
 await dismiss('cancelProject')
 check(!find('Отменённое имя'),'cancel rename modified project')
 await modal(copy,'rename')
 $('projectName').value=a
 await dismiss('confirmProject')
 await wait(()=>find(a)&&find(b),'rename copy')
 await query('ЛАГЕРЬ',1)
 check(find(a),'case-insensitive name search')
 await query('нет такой карты',0)
 await query('',2)
 $('projectSort').value='name'
 $('projectSort').dispatchEvent(new Event('change',{bubbles:true}))
 await wait(()=>cards()[0]===find(a),'alphabetical sort')
 for(const card of cards()){
   const preview=card.querySelector('canvas')
   check(preview?.width===640&&preview.height===328,'project preview')
 }
 for(const el of [$('library'),$('projectList'),...cards()]){
   check(el.scrollWidth<=el.clientWidth+1,'horizontal overflow '+el.tagName+' '+el.id)
 }
 await modal(find(a),'delete')
 await dismiss('cancelProject')
 check(cards().length===2&&find(a),'cancel delete removed project')
 await open(find(a),a)
 check(map.mobs[0].hp===0&&map.mobs[0].book==='Лес'&&map.hazards[0].description==='Затягивает'&&map.hazards[0].triggered&&map.hazards[0].triggers[0].event==='exit','copy lost encounters')
 check(map.cellNotes['0,0']==='Ключ'&&map.objects[0].items[0].quantity===4,'copy lost notes or inventory')
 check(map.cells['1,1']==='#bbaacc','copy lost tile')
 click('rename')
 $('form').elements.namedItem('name').value='Изменено'
 $('form').querySelector('.row .primary').click()
 await library()
 await wait(()=>find(b),'list before dirty open')
 await modal(find(b),'open')
 await dismiss('cancelProject')
 check(map.name==='Изменено'&&visible('library'),'cancel discarded unsaved edits')
 await modal(find(b),'open')
 await dismiss('confirmProject')
 check(map.name===b&&!visible('library'),'confirmed switch left old draft')
 click('create')
 $('form').elements.namedItem('name').value=c
 $('form').querySelector('.row .primary').click()
 await save(c,3)
 await open(find(b),b)
 check(map.objects[0].items[0].name==='Гранат','original overwritten')
 await load({name:d,width:2,height:3})
 await save(d,4)
 check(find(a)&&find(b)&&find(c)&&find(d),'import overwrote a project')
 check(!find(d).querySelector('em')?.textContent.includes('А'),'project name interpreted as HTML')
 const list=await projectDB.list()
 check(list.find(p=>p.id===saved.id)?.name===b,'operations modified original project')
 await editor()
 await load({...map})
 check(!JSON.parse(localStorage.atlasDraft)._atlas?.id,'identical import still linked after reload')
 await library()
 await wait(()=>find(d),'refresh after import')
 await modal(find(d),'open')
 await dismiss('confirmProject')
 await library()
 await wait(()=>find(d),'refresh before removal')
 for(const name of [b,c,a,d])await remove(find(name))
 check(!cards().length&&!(await projectDB.list()).length,'library should be empty')
 await editor()
 check(map.name===d,'delete discarded working map')
 console.error('PASS projects '+innerWidth)
})().catch(e=>console.error('FAIL projects '+innerWidth+' '+e+' '+e.stack))
