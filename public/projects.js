// The working draft is independent of the last explicitly saved project.
window.atlasProjects=(()=>{
 const library=$('library'), modal=$('projectDialog'), list=$('projectList')
 let link=null,dirty=false,busy=false,rows=[],ticket=0,observer=null,session=0
 const date=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})
 try{
   const draft=JSON.parse(localStorage.atlasDraft||'null')
   // app.js may have rejected a damaged draft, or another tab may have
   // replaced it between scripts. Never link its ID to a different map.
   const saved=draft?._atlas && JSON.stringify(validate(draft))===JSON.stringify(map)
     ?draft._atlas:null
   if(saved?.id&&typeof saved.id==='string'&&Number.isSafeInteger(saved.version)&&saved.version>0)
     link={id:saved.id,version:saved.version}
   dirty=saved?!!saved.dirty:!!draft
 }catch{}
 function draft(){
   // A previous save can complete between pointerdown and pointerup.
   // The live brush preview is still cancellable at that point.
   const committed=drag?.mode==='brush'?JSON.parse(drag.old):map
   return {...committed,_atlas:{...link,dirty}}
 }
 function status(){
   $('draftStatus').textContent=link?(dirty?'Есть несохранённые изменения':'Проект открыт'):'Черновик'
   $('draftTitle').textContent=map.name||'Без названия'
   $('saveSeparate').hidden=!link
   $('saveFromLibrary').textContent=link?'Сохранить изменения':'В библиотеку'
   $('storeMap').classList.toggle('modified',dirty)
   $('storeMap').title=(link?'Обновить проект':'Сохранить в проектах')+(dirty?' · Есть изменения':'')
 }
 function changed(){dirty=true;status()}
 function detach(){session++;remember(null,true)}
 function remember(record,modified=false){
   link=record?{id:record.id,version:record.version}:null
   dirty=modified
   status()
   revision++
   try{localStorage.atlasDraft=JSON.stringify(draft())}
   catch{hint('Не удалось обновить черновик. Скачайте JSON.')}
 }
 function notify(text){
   if(library.open)$('libMessage').textContent=text
   else hint(text)
 }
 function safeName(source,suffix){
   let part=source.trim()||'Локация'
   while((part+suffix).length>80)part=part.slice(0,-1)
   return part.replace(/[\uD800-\uDBFF]$/,'').trimEnd()+suffix
 }
 function copyName(name,records){
   const taken=new Set(records.map(r=>r.name))
   for(let n=1;;n++){
     const candidate=safeName(name,' — копия'+(n===1?'':' '+n))
     if(!taken.has(candidate))return candidate
   }
 }
 const match=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е')
 function render(){
   observer?.disconnect()
   list.textContent=''
   const q=match($('projectQuery').value.trim())
   const filtered=rows.filter(r=>match(r.name).includes(q))
   $('projectCount').textContent=String(rows.length)
   if($('projectSort').value==='name')filtered.sort((a,b)=>a.name.localeCompare(b.name,'ru',{numeric:true}))
   if(!filtered.length){
     const msg=document.createElement('div');msg.className='emptyProjects'
     msg.textContent=q?'Нет карт с таким названием.':'Пока нет сохранённых карт. Нажмите «В библиотеку», чтобы сохранить текущую карту.'
     list.append(msg);return
   }
   function paint(canvas){
     canvas.width=640;canvas.height=328
     projectPreview(canvas,canvas.record.map)
   }
   if(typeof IntersectionObserver==='function'){
     observer=new IntersectionObserver(entries=>{
       for(const e of entries)if(e.isIntersecting&&e.target.isConnected){
         observer.unobserve(e.target);paint(e.target)
       }
     },{root:library,rootMargin:'220px'})
   }
   for(const r of filtered){
     const card=document.createElement('article')
     card.dataset.id=r.id
     const active=link?.id===r.id
     card.classList.toggle('currentProject',active)
     card.innerHTML='<button data-action="open"><canvas width="1" height="1"></canvas><b></b><span></span></button><div class="cardButtons"><button data-action="rename">Переименовать</button><button data-action="duplicate">Дублировать</button><button data-action="delete" aria-label="Удалить" title="Удалить"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></svg></button></div>'
     card.querySelector('b').textContent=r.name||'Без названия'
     card.querySelector('span').textContent=r.map.width+' × '+r.map.height+' · '+date.format(r.updated)
     const action=card.querySelector('[data-action=open]')
     action.title='Открыть · '+r.name
     if(active)action.insertAdjacentHTML('beforeend','<small>Открыта</small>')
     card.onclick=e=>{
       const key=e.target.closest('button')?.dataset.action
       if(key&&!busy)act(key,r)
     }
     list.append(card)
     const c=card.querySelector('canvas');c.record=r
     if(observer&&list.childElementCount>6)observer.observe(c);else paint(c)
   }
 }
 async function refresh(){
   const id=++ticket
   const records=await projectDB.list()
   if(id!==ticket||!library.open)return
   rows=records;render()
 }
 async function task(fn){
   if(busy)return
   busy=true
   $('storeMap').disabled=$('confirmProject').disabled=true
   try{await fn()}
   catch(err){
     if(modal.open)$('projectError').textContent=err.message
     else notify(err.message)
   }finally{
     busy=false
     $('storeMap').disabled=$('confirmProject').disabled=false
   }
 }
 function closePage(){
   if(library.open)library.close()
   if(location.hash==='#projects'){try{history.replaceState(null,'',location.pathname+location.search)}catch{location.hash=''}}
   observer?.disconnect();ticket++;rows=[];list.textContent=''
 }
 async function showPage(){
   if(library.open||$('modal').open)return
   if(drag)finishGesture(true)
   loadRequest++
   status()
   $('projectQuery').value='';$('libMessage').textContent=''
   library.showModal();library.scrollTop=0
   if(location.hash!=='#projects')location.hash='projects'
   list.textContent='Открываем библиотеку…'
   try{await refresh()}catch(e){list.textContent=e.message}
 }
 function store(forceCopy=false){
   if(drag)finishGesture(true)
   const savedSession=session,source=validate(map),original=link,start=revision
   task(async()=>{
     if(forceCopy)source.name=copyName(source.name,await projectDB.list())
     const record=original&&!forceCopy
       ?await projectDB.update(original.id,original.version,source)
       :await projectDB.create(source)
     if(session===savedSession&&!forceCopy)remember(record,start!==revision)
     if(library.open){$('projectQuery').value='';await refresh()}
     notify('Сохранено · '+record.name)
   })
 }
 function ask(title,text,button,value,fn){
   $('projectHeading').textContent=title
   $('projectNote').textContent=text
   $('projectError').textContent=''
   $('projectName').hidden=value===null
   $('projectName').value=value||''
   $('confirmProject').textContent=button
   $('confirmProject').classList.toggle('danger',button==='Удалить')
   $('projectForm').onsubmit=e=>{
     e.preventDefault()
     const name=$('projectName').value.trim()
     if(value!==null&&!name){$('projectError').textContent='Введите название карты';return}
     task(async()=>{await fn(name);modal.close()})
   }
   modal.showModal()
   if(value!==null){$('projectName').focus();$('projectName').select()}
   else $('cancelProject').focus()
 }
 function act(key,r){
   const active=()=>link?.id===r.id
   if(key==='open'){
     const open=async()=>{
       const rec=await projectDB.get(r.id)
       if(!rec)throw Error('Карта больше не существует. Откройте библиотеку заново.')
       const next=validate(rec.map)
       session++;loadRequest++;map=next;past=[];future=[];hover=null
       remember(rec);closePage();choose('brush');fit();hint('Открыта карта · '+rec.name)
     }
     if(dirty)ask('Открыть карту?', 'Несохранённые изменения в «'+map.name+'» будут потеряны. Чтобы оставить их, отмените открытие и сохраните карту.', 'Открыть',null,open)
     else task(open)
   }else if(key==='duplicate'){
     task(async()=>{
       const current=await projectDB.get(r.id)
       if(!current)throw Error('Карта уже удалена.')
       const name=copyName(current.name,await projectDB.list())
       await projectDB.create({...current.map,name})
       $('projectQuery').value='';await refresh();notify('Создана копия · '+name)
     })
   }else if(key==='rename'){
     ask('Переименовать карту','Название до 80 символов','Сохранить',r.name,async name=>{
       const rec=await projectDB.update(r.id,r.version,{...r.map,name})
       if(active()&&link.version===r.version){
         map.name=name
         remember(rec,dirty)
         draw()
       }
       $('projectQuery').value='';await refresh();notify('Новое название · '+name)
     })
   }else if(key==='delete'){
     ask('Удалить карту?', '«'+r.name+'» будет удалена из библиотеки.'+(active()?' Открытая карта останется в редакторе как черновик.':' Это действие нельзя отменить.'),'Удалить',null,async()=>{
       await projectDB.remove(r.id,r.version)
       if(active()){session++;remember(null,true)}
       await refresh();notify('Карта удалена')
     })
   }
 }
 $('saveFromLibrary').onclick=$('storeMap').onclick=()=>store()
 $('saveSeparate').onclick=()=>store(true)
 $('projectQuery').oninput=$('projectSort').onchange=render
 $('newProject').onclick=()=>{if(!busy){closePage();$('create').click()}}
 $('projects').onclick=showPage
 $('backEditor').onclick=()=>{if(!busy)closePage()}
 $('cancelProject').onclick=()=>{if(!busy)modal.close()}
 modal.oncancel=e=>{if(busy)e.preventDefault()}
 library.oncancel=e=>{e.preventDefault();if(!busy)closePage()}
 window.addEventListener('hashchange',()=>{
   if(location.hash==='#projects')showPage()
   else if(library.open&&!busy){modal.close();closePage()}
 })
 status()
 if(location.hash==='#projects')showPage()
 return {draft,changed,detach}
})()
