'use strict'
const encounters=(()=>{
 const key='atlas.encounters.1'
 const base=['Гоблин','Волк','Скелет','Огр'].map((name,i)=>({book:'Стартовый',name,hp:[7,11,13,59][i],ac:[15,13,13,11][i]}))
 function normalize(data){
   if(!data||typeof data!=='object'||Array.isArray(data)||(!('mobs' in data)&&!('hazards' in data)))
     throw Error('Нужен файл бестиария со списком mobs или hazards')
   if('width' in data||'height' in data)throw Error('Загрузите файл бестиария, а не карту')
   const clean={}
   for(const field of ['mobs','hazards']){
     if(!(field in data)){clean[field]=[];continue}
     if(!Array.isArray(data[field])||data[field].length>500)throw Error('В списке '+field+' допустимо до 500 записей')
     clean[field]=data[field].map(o=>{
       if(!o||typeof o!=='object'||Array.isArray(o))throw Error('Некорректная запись в списке '+field)
       if(field==='mobs'&&o.triggers!==undefined)throw Error('Триггеры нужно указать у опасности, а не у моба')
       if(field==='hazards'&&o.kind!=='custom')throw Error('Допустимы только свои опасности')
       const {x,y,triggered,...entry}=validate({width:1,height:1,[field]:[{...o,x:0,y:0}]})[field][0]
       return entry
     })
   }
   if(!modelFits(JSON.stringify(clean,null,2)))throw Error('Каталог больше 2 МБ')
   return clean
 }
 let data={mobs:[],hazards:[]},warning='',last
 try{last=localStorage.getItem(key);if(last!==null)data=normalize(JSON.parse(last))}
 catch(e){warning=last===undefined?'Нет доступа к памяти браузера.':'Каталог повреждён. Скачайте исходный JSON и исправьте его или выберите резервную копию для восстановления.'}
 let current=base[0],custom=null
 const dlg=document.createElement('dialog')
 dlg.id='encounter'
 document.body.append(dlg)
 function button(parent,text,action){
   const b=document.createElement('button')
   b.type='button';b.textContent=text;b.onclick=action;parent.append(b)
   return b
 }
 function bar(mob,add){
   if(mob)add('<select id="creature" aria-label="Выбрать моба"></select>')
   const sel=$(mob?'creature':'mode')
   const groups=new Map()
   for(const [i,o] of (mob?base.concat(data.mobs):data.hazards).entries()){
     const title=mob?o.book||'Мои мобы':'Свои опасности'
     if(!groups.has(title)){
       const g=document.createElement('optgroup');g.label=title;sel.append(g);groups.set(title,g)
     }
     const opt=new Option(o.name,'entry'+i)
     opt.selected=mob?o===current:hazard==='custom'&&o===custom
     groups.get(title).append(opt)
   }
   sel.onchange=()=>{
     const i=Number(sel.value.slice(5))
     if(mob)current=base.concat(data.mobs)[i]
     else if(sel.value.startsWith('entry')){custom=data.hazards[i];hazard='custom'}
     else hazard=sel.value
     if(!mob&&hazard!=='custom')edit.remove()
     else if(!edit.isConnected)panel.querySelector('button').after(edit)
     edit.textContent=mob&&base.includes(current)?'Создать копию':'Изменить'
     sel.title=(mob?current:hazard==='custom'?custom:null)?.description||''
   }
   const panel=$('options')
   button(panel,mob?'+ Моб':'+ Опасность',()=>editEntry(mob))
   const edit=button(panel,'Изменить',()=>editEntry(mob,mob?current:custom))
   sel.onchange()
   if(mob)button(panel,'Бестиарий ⇅',transfer)
 }
 function save(next,restore=false){
   if(warning&&!restore)throw Error(warning)
   const value=JSON.stringify(normalize(next))
   if(localStorage.getItem(key)!==last)throw Error('Каталог изменён в другой вкладке. Обновите страницу.')
   try{
     if(restore)localStorage.setItem(key+'.backup.'+Date.now(),last)
     localStorage.setItem(key,value)
   }catch(e){throw Error('Не удалось сохранить каталог. Проверьте свободное место и доступ к памяти браузера.')}
   // Keep live template references used by the selection and edit dialogs.
   last=value;data=next;warning=''
 }
 function transfer(){
   dlg.innerHTML='<h2>Бестиарий</h2><p>Свои мобы и опасности хранятся в этом браузере. Импорт добавит записи в общий список шаблонов. Размещённые мобы останутся прежними.</p><div class="row"></div><label>Добавить из JSON<input type="file" accept=".json" /></label><p role="alert"></p>'
   const row=dlg.querySelector('.row'),file=dlg.querySelector('input')
   const restore=!!warning&&last!==undefined
   const message=dlg.querySelector('[role=alert]')
   message.textContent=warning
   if(restore)dlg.querySelector('label').firstChild.textContent='Восстановить каталог из JSON'
   file.disabled=!!warning&&!restore
   button(row,restore?'Скачать исходный JSON':'Скачать JSON',()=>{
     const a=document.createElement('a')
     a.href=URL.createObjectURL(new Blob([restore?last:JSON.stringify(normalize(data),null,2)],{type:'application/json'}))
     a.download='Atlas-bestiary.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   }).className='primary'
   button(row,'Закрыть',()=>dlg.close())
   let serial=0
   file.onchange=async()=>{
     const request=++serial
     const active=()=>request===serial&&dlg.open&&file.isConnected
     const f=file.files[0];if(!f)return
     try{
       if(f.size>4000000)throw Error('Файл больше 4 МБ')
       const bytes=await f.arrayBuffer()
       if(!active())return
       let raw
       try{raw=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}
       catch(e){throw Error('Нужен корректный JSON в кодировке UTF-8')}
       const incoming=normalize(raw),next={},existing=normalize(data)
       let added=0
       for(const field of ['mobs','hazards']){
         const list=next[field]=data[field].slice()
         const known=new Set(existing[field].map(o=>JSON.stringify(o)))
         for(const o of incoming[field]){
           const id=JSON.stringify(o)
           if(!known.has(id)){known.add(id);list.push(o);added++}
         }
       }
       if(!added&&!restore){message.textContent='Нет новых записей для добавления';file.value='';return}
       const firstMob=next.mobs[data.mobs.length],firstTrap=next.hazards[data.hazards.length]
       save(next,restore)
       if(firstMob)current=firstMob
       if(firstTrap&&!firstMob){custom=firstTrap;hazard='custom'}
       dlg.close();choose(firstTrap&&!firstMob?'hazard':'mob');hint('Добавлено записей — '+added)
     }catch(e){if(active()){message.textContent=e.message;file.value=''}}
   }
   dlg.showModal()
 }
 const kinds={snare:'Капкан',spikes:'Шипы',poison:'Яд',lava:'Лава',fire:'Огонь',acid:'Кислота'}
 const events={enter:'Вход моба',exit:'Выход моба',manual:'Своё условие'}
 function summary(o){
   const title=o.name||kinds[o.kind]
   return [title+(o.hp!==undefined?' · ОЗ '+o.hp+' · КД '+o.ac:o.triggered?' · Сработала':''),o.description,
     ...(o.triggers||[]).map(t=>'⚡ '+(t.condition||events[t.event]))].filter(Boolean).join('\n')
 }
 function activate(hazards,from,to){
   const hits=[]
   for(const h of hazards){
     if(h.triggered||!h.triggers)continue
     const same=p=>p&&h.x===p.x&&h.y===p.y
     const event=same(from)?'exit':same(to)?'enter':null
     if(event&&h.triggers.some(t=>t.event===event)){
       h.triggered=true;hits.push(h.name||kinds[h.kind])
     }
   }
   return hits
 }
 // Textareas normalize CR and CRLF even when the original file is untouched.
 function unchanged(el,original){
   return original&&el.value===original.replace(/\r\n?/g,'\n')?original:el.value
 }
 function triggerEditor(form,o,placed){
   const section=document.createElement('section')
   section.className='trapRules'
   section.innerHTML='<strong>Триггеры</strong><small>Достаточно одного события. Вход и выход отслеживаются при перемещении моба. Условия проверяет мастер.</small><div></div>'
   form.querySelector('[role=alert]').before(section)
   const rows=section.querySelector('div')
   const add=button(section,'+ Триггер',()=>append({event:rows.children.length?'manual':'enter'}))
   function append(t){
     const row=document.createElement('div')
     const select=document.createElement('select'),note=document.createElement('textarea')
     select.setAttribute('aria-label','Событие')
     for(const [key,label] of Object.entries(events))select.add(new Option(label,key))
     select.value=t.event
     note.maxLength=300;note.value=t.condition||'';note.placeholder='Например, герой открыл сундук'
     note.setAttribute('aria-label','Условие срабатывания')
     note.oninput=()=>note.setCustomValidity(note.value.trim()?'':'Введите условие срабатывания')
     select.onchange=()=>{note.hidden=note.disabled=select.value!=='manual';note.required=!note.disabled}
     row.originalCondition=t.condition
     row.append(select)
     button(row,'×',()=>{row.remove();add.disabled=false}).setAttribute('aria-label','Удалить триггер')
     row.append(note);rows.append(row);select.onchange()
     add.disabled=rows.children.length>=12
   }
   for(const t of o.triggers||[])append(t)
   if(placed){
     const box=form.elements.namedItem('triggered')
     const fire=button(section,'',()=>{
       if(!form.reportValidity())return
       box.checked=!box.checked;box.onchange();form.querySelector('.primary').click()
       if(dlg.open){box.checked=!box.checked;box.onchange()}
     })
     box.onchange=()=>fire.textContent=box.checked?'Взвести снова':'Активировать вручную'
     box.onchange()

   }
   return ()=>Array.from(rows.children,row=>{
     const event=row.querySelector('select').value
     return event==='manual'?{event,condition:unchanged(row.querySelector('textarea'),row.originalCondition).trim()}:{event}
   })
 }
 function editEntry(mob,o={},placed=false){
   const field=mob?'mobs':'hazards',index=data[field].indexOf(o)
   dlg.innerHTML='<form><h2></h2><div class="encFields"></div><p role="alert"></p><div class="row"><button class="primary">Сохранить</button></div></form>'
   const form=dlg.querySelector('form'),row=form.querySelector('.row'),fields=form.querySelector('.encFields')
   form.querySelector('h2').textContent=placed?(mob?'Моб на карте':'Опасность на карте'):mob?'Бестиарий · '+(index<0?'новый моб':'изменение'):'Своя опасность'
   function input(k,label,value,limit,min=0){
     const l=document.createElement('label'),el=document.createElement(k==='description'?'textarea':'input')
     l.textContent=label;el.name=k
     if(typeof value==='number'){el.type='number';el.min=min;el.max=limit}
     else if(typeof value==='boolean'){el.type='checkbox';el.checked=value}
     else {el.maxLength=limit;l.style.gridColumn='1/-1'}
     el.value=value;el.required=k!=='description'&&k!=='triggered'
     l.append(el);fields.append(l)
   }
   const standard=!mob&&placed&&o.kind!=='custom'
   if(standard)form.querySelector('h2').textContent=kinds[o.kind]+' · свойства'
   else input('name','Название',o.name||'',80)
   if(mob){
     input('book','Бестиарий',base.includes(o)?'Мои мобы':o.book||(!placed&&!base.includes(current)&&current.book)||'Мои мобы',60)
     input('hp','Очки здоровья',o.hp??10,99999);input('ac','Класс доспеха',o.ac??10,99)
   }
   if(placed){input('x','X',o.x,map.width-1);input('y','Y',o.y,map.height-1)}
   input('description',mob?'Описание и способности':'Описание и эффект',o.description||'',4000)
   if(!mob&&placed)input('triggered','Сработала',!!o.triggered)
   const rules=mob?null:triggerEditor(form,o,placed)
   const error=form.querySelector('[role=alert]')
   function readFields(){
       const val={}
       for(const el of fields.querySelectorAll('input,textarea'))val[el.name]=el.type==='number'?+el.value:el.type==='checkbox'?el.checked:el.name==='description'?unchanged(el,o.description):el.value.trim()
       if(!mob){
         if(placed&&o.triggered===undefined&&!val.triggered)delete val.triggered
         val.kind=standard?o.kind:'custom'
         const triggers=rules()
         if(triggers.length)val.triggers=triggers
       }
       if(!val.description)delete val.description
       return val
   }
   function commit(remove){
     try{
       const val=readFields()
       if(placed){
         const slot=map[field]?.indexOf(o)??-1
         if(slot<0)throw Error('Карта изменилась. Откройте карточку заново.')
         const list=map[field].slice()
         list.splice(slot,1,...remove?[]:[val])
         const moved=mob&&!remove&&(o.x!==val.x||o.y!==val.y)
         const draft={...map,[field]:list}
         if(moved)draft.hazards=map.hazards.map(h=>({...h}))
         const hits=moved?activate(draft.hazards,o,val):[]
         const checked=validate(draft)
         const saved=change(()=>map=checked)
         if(saved&&hits.length)hint('Сработало — '+hits.join(', '))
       }else{
         const list=data[field].slice()
         const slot=index<0?list.length:index
         list.splice(slot,index<0?0:1,...remove?[]:[val])
         save({...data,[field]:list})
         if(mob)current=remove?base[0]:data.mobs[slot]
         else {custom=remove?null:data.hazards[slot];hazard=remove?'fire':'custom'}
         choose(mob?'mob':'hazard')
       }
       dlg.close()
     }catch(e){error.textContent=e.message}
   }
   form.onsubmit=e=>{e.preventDefault();commit(false)}
   button(row,'Отмена',()=>dlg.close())
   if(placed||index>=0)button(row,'Удалить',e=>{
     e.target.textContent='Точно удалить?';e.target.onclick=()=>commit(true)
   })
   if(placed){
     button(row,'В каталог',()=>{
       if(!form.reportValidity())return
       const copy=readFields()
       if(standard)copy.name=kinds[o.kind]
       dlg.close();editEntry(mob,copy)
     }).title='Создать шаблон из текущих полей, не меняя карту'
     const here=v=>v.x===o.x&&v.y===o.y
     const other=mob?map.hazards.find(here):map.mobs?.find(here)
     const object=at(o.x,o.y)>=0
     if(other||object){
       const links=document.createElement('div')
       links.className='cellLinks';links.textContent='В этой клетке'
       if(other)button(links,mob?'Опасность':'Моб',()=>{dlg.close();editEntry(!mob,other,true)})
       if(object)button(links,'Объект',()=>{dlg.close();cellAction(o,true)})
       form.append(links)
     }
   }
   dlg.showModal();dlg.scrollTop=0
 }
 function click(x,y,here){
   const m=map.mobs?.find(here),h=map.hazards.find(here)
   if(m&&tool==='eraser'){change(()=>map.mobs.splice(map.mobs.indexOf(m),1));return true}
   if(m&&(tool==='select'||tool==='mob')){editEntry(true,m,true);return true}
   if(h&&(tool==='select'||tool==='hazard'&&(h.kind==='custom'||h.description||h.triggers||h.kind===hazard&&!!h.triggered===$('triggered').checked))){editEntry(false,h,true);return true}
   if(tool==='mob'){
     const next={...current,x,y}
     let hits=[]
     const saved=change(()=>{map.mobs=[...(map.mobs||[]),next];hits=activate(map.hazards,null,next)})
     if(saved&&hits.length)hint('Сработало — '+hits.join(', '))
     return true
   }
   return false
 }
 function paint(c,map,u){
   if(!map.mobs?.length&&!(map.hazards.length&&(map.placeLabels.length||map.hazards.some(h=>h.triggers?.length))))return
   c.save()
   const index=o=>o.y*map.width+o.x
   const traps=new Map(map.hazards.map(h=>[index(h),h]))
   const labels=new Map(map.placeLabels.map(l=>[index(l),l.name]))
   const symbols={fire:'Ог',lava:'Л',acid:'К',poison:'Я',snare:'Кп',spikes:'Ш',custom:'!'}
   c.textAlign='center';c.textBaseline='middle'
   for(const o of map.mobs||[]){
     const trap=traps.get(index(o)),label=labels.get(index(o))
     traps.delete(index(o))
     // Keep a caption below the token and a distinct badge clear of the initials.
     const d=label?u*.72:u
     const x=(o.x+.5)*u-(trap?d*.065:0),y=o.y*u+d*(trap ? .445:.5)
     let hash=0
     for(const ch of o.name)hash=(hash*31+ch.codePointAt(0))%360
     c.beginPath();c.arc(x,y,d*(trap ? .375:.415),0,Math.PI*2)
     c.fillStyle=o.hp?'hsl('+hash+',48%,32%)':'#454453';c.fill()
     if(d>=9){c.lineWidth=d*.055;c.strokeStyle=o.hp?'#ffdf98':'#a3a3a3';c.stroke()}
     if(d>=13){
       c.fillStyle='white';c.font='bold '+d*(trap ? .32:.38)+'px Arial'
       const chars=Array.from(o.name)
       c.fillText(o.hp?chars.slice(0,d<20?1:2).join('').toUpperCase():'×',x,y,d*.58)
     }
     if(trap){
       const bx=(o.x+.98)*u-.40*d,by=o.y*u+.60*d
       c.fillStyle=trap.triggered?'#626272':'#b53727'
       c.fillRect(bx,by,.40*d,.38*d)
       if(d>=20){
         c.fillStyle='white';c.font='bold '+d*.29+'px Arial'
         c.fillText(symbols[trap.kind],bx+.20*d,by+.19*d,.36*d)
       }
     }
     if(label){
       c.fillStyle='#181724ee';c.fillRect(o.x*u,o.y*u+d,u,u-d)
       if(u>=30){
         c.fillStyle='white';c.font='bold '+Math.min(16,u*.22)+'px Arial'
         const chars=Array.from(label)
         while(chars.length&&c.measureText(chars.join('')+'…').width>u*.92)chars.pop()
         c.fillText(c.measureText(label).width>u*.92?chars.join('')+'…':label,(o.x+.5)*u,(o.y+.86)*u,u*.92)
       }else{
         c.fillStyle='#cdb8ff';c.fillRect((o.x+.25)*u,o.y*u+d,.50*u,u-d)
       }
     }
   }
   // Mark the bottom edge when the location caption obscures a trap.
   for(const trap of traps.values())if(labels.has(index(trap))){
     c.fillStyle=trap.triggered?'#626272':'#b53727'
     c.fillRect((trap.x+.20)*u,(trap.y+.73)*u,.60*u,.26*u)
     if(u>=32){
       c.fillStyle='white';c.font='bold '+u*.21+'px Arial'
       c.fillText(symbols[trap.kind],(trap.x+.50)*u,(trap.y+.86)*u,.56*u)
     }
   }
   // Draw a vector lightning bolt for configured traps, including manual rules.
   // Keep the upper left corner free for the GM's note and leave initials clear.
   for(const trap of map.hazards){
     if(!trap.triggers?.length)continue
     const d=u*.29,x=(trap.x+.69)*u,y=(trap.y+.02)*u
     const color=trap.triggered?'#c7c7d4':'#ffcf48'
     if(u<25){
       c.fillStyle=color;c.fillRect(x,y,d,d)
       continue
     }
     c.fillStyle='#21202e';c.fillRect(x,y,d,d)
     c.fillStyle=color
     c.beginPath()
     c.moveTo(x+.48*d,y+.07*d);c.lineTo(x+.84*d,y+.07*d)
     c.lineTo(x+.57*d,y+.41*d);c.lineTo(x+.83*d,y+.41*d)
     c.lineTo(x+.28*d,y+.96*d);c.lineTo(x+.41*d,y+.56*d)
     c.lineTo(x+.16*d,y+.56*d);c.closePath();c.fill()
   }
   c.restore()
 }
 return {bar,click,paint,summary,trap:()=>hazard==='custom'?custom:{}}
})()
