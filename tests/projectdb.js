// Use only in a disposable profile.
;(async()=>{
  const assert=(condition,message)=>{if(!condition)throw Error(message)}
  const fail=promise=>promise.then(()=>{throw Error('Expected rejection')},e=>assert(/[а-я]/i.test(e.message),'Russian error'))
  const raw={width:4,height:7,name:'Крепость',objects:[{x:1,y:1,kind:'chest',storage:true,items:[{name:'Меч'}]}]}
  const pending=projectDB.create(raw)
  raw.objects[0].items[0].name='Кинжал'
  const first=await pending
  const id=first.id
  assert(first.version===1 && first.map.objects[0].items[0].name==='Меч','snapshot at save')
  first.map.objects=[]
  const read=await projectDB.get(id)
  assert(read.map.objects.length===1,'cloned return')
  await fail(projectDB.update(id,1,{width:101,height:2}))
  const other=await projectDB.create(raw)
  assert(other.id!==id,'separate records')
  const results=await Promise.all(['Замок','Лес'].map(name=>
    projectDB.update(id,1,{...raw,name}).catch(()=>null)))
  const winners=results.filter(Boolean)
  assert(winners.length===1 && winners[0].version===2,'one writer')
  await fail(projectDB.remove(id,1))
  await fail(projectDB.update(id,1,raw))
  let list=await projectDB.list()
  assert(list.find(r=>r.id===id).name===winners[0].name,'winner preserved')
  assert(list.find(r=>r.id===other.id).name===raw.name,'other preserved')
  await projectDB.remove(id,2)
  await projectDB.remove(other.id,1)
  assert(await projectDB.get(id)===null,'deleted')
  await fail(projectDB.update(id,2,raw))
  await fail(projectDB.remove(id,2))
  console.error('PASS projectdb '+innerWidth)
})().catch(e=>console.error('FAIL '+e+' '+e.stack))
