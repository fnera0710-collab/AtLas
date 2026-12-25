;(async()=>{
 const key='atlas.encounters.1',assert=(ok,label)=>{if(!ok)throw Error(label)}
 const run=async()=>{
   const iframe=document.createElement('iframe')
   const loaded=new Promise(r=>iframe.onload=r)
   iframe.src=location.href
   document.body.append(iframe)
   await loaded
   const d=iframe.contentDocument
   d.getElementById('mob').click()
   return d
 }
 localStorage.setItem(key,'{')
 const d=await run()
 const button=Array.from(d.querySelectorAll('#options button')).find(b=>b.textContent==='Бестиарий ⇅')
 button.click()
 assert(d.querySelector('#encounter [role=alert]').textContent.includes('повреждён'),'corrupted catalog')
 const f=d.querySelector('#encounter input'),data={mobs:[{name:'Спрайт',hp:2,ac:10}],hazards:[]}
 Object.defineProperty(f,'files',{value:[new File([JSON.stringify(data)],'example.json')]})
 await f.onchange()
 assert(JSON.parse(localStorage.getItem(key)).mobs[0].name==='Спрайт','restore upload')
 assert(Object.keys(localStorage).some(k=>k.startsWith(key+'.backup.')&&localStorage.getItem(k)==='{'),'backup')
 const fresh=await run()
 assert(fresh.querySelector('#creature').options[4].text==='Спрайт','fresh page')
 console.error('PASS recovery')
})().catch(e=>console.error('FAIL '+e+' '+e.stack))
