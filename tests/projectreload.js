// Requires localhost test runner injecting this script again after navigation.
;(async()=>{
 const wait=async fn=>{
   for(let n=0;n<150;n++){
     if(fn())return
     await new Promise(resolve=>setTimeout(resolve,30))
   }
   throw Error('Истекло время ожидания')
 }
 const check=(v,s)=>{if(!v)throw Error(s)}
 if(!sessionStorage.projectQA){
   map=validate({width:7,height:6,name:'За́мок'})
   $('storeMap').click()
   await wait(()=>!$('storeMap').disabled)
   const record=(await projectDB.list())[0]
   sessionStorage.projectQA=record.id
   location.reload()
   return
 }
 const id=sessionStorage.projectQA
 check(map.name==='За́мок','draft lost')
 change(()=>map.name='Замок на реке')
 $('storeMap').click()
 await wait(()=>!$('storeMap').disabled)
 let list=await projectDB.list()
 check(list.length===1&&list[0].id===id&&list[0].name===map.name,'saved wrong record')
 await projectDB.update(id,list[0].version,{...map,name:'Вторая вкладка'})
 change(()=>map.name='Первая вкладка')
 $('storeMap').click()
 await wait(()=>!$('storeMap').disabled)
 check((await projectDB.get(id)).name==='Вторая вкладка','concurrent save')
 $('projects').click()
 await wait(()=>$('projectList').querySelector('article'))
 $('saveSeparate').click()
 await wait(()=>!$('storeMap').disabled)
 list=await projectDB.list()
 check(list.length===2&&list.some(r=>r.name.startsWith('Первая вкладка')),'copy missing')
 check(!formatMap(map).includes('_atlas'),'metadata leaked')
 console.error('PASS project reload '+innerWidth)
})().catch(e=>console.error('FAIL reload '+e))
