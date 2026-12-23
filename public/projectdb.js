// One completed transaction per save. Validate before the first await to
// snapshot the draft, even if the user continues drawing during a slow write.
const projectDB = (() => {
  const prefix='atlas.project.v1.'
  const conflict=()=>new Error('Карта изменена или удалена в другой вкладке. Обновите список или сохраните копию.')
  const unavailable=()=>new Error('Нет доступа к хранилищу браузера. Скачайте JSON, чтобы сохранить карту.')
  const failure=e=>e && e.name==='QuotaExceededError'
    ?new Error('В хранилище браузера нет места. Скачайте карту в JSON.')
    :e instanceof Error && !(e instanceof DOMException)?e:unavailable()
  function key(){
    const bytes=crypto.getRandomValues(new Uint8Array(16))
    return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
  }

  let pending
  function open(){
    if(!pending)pending=new Promise((resolve,reject)=>{
      const fallback=()=>location.protocol==='file:'?resolve(null):reject(unavailable())
      let req
      try{req=indexedDB.open('atlas-projects',1)}catch(e){fallback();return}
      req.onupgradeneeded=()=>req.result.createObjectStore('projects',{keyPath:'id'})
      let blocked=false
      req.onblocked=()=>{
        blocked=true
        reject(new Error('Закройте другие вкладки редактора и повторите сохранение.'))
      }
      req.onerror=()=>{
        if(req.error && ['SecurityError','InvalidStateError','NotSupportedError'].includes(req.error.name))fallback()
        else reject(failure(req.error))
      }
      req.onsuccess=()=>{
        const db=req.result
        if(blocked){db.close();return}
        db.onversionchange=()=>{db.close();pending=null}
        db.onclose=()=>{pending=null}
        resolve(db)
      }
    }).catch(e=>{pending=null;throw e})
    return pending
  }

  function checkRecord(value,id){
    if(value===undefined)return null
    if(!value || value.id!==id || !id || typeof id!=='string' ||
       !Number.isSafeInteger(value.version) || value.version<1 || !Number.isFinite(value.updated))
      throw Error('Повреждена сохранённая запись. Исходные данные оставлены без изменений.')
    const map=validate(value.map)
    return {id,name:map.name,updated:value.updated,version:value.version,map}
  }
  function apply(op,id,version,map,value){
    if(op==='list')return value.map(row=>checkRecord(row,row && row.id))
      .sort((a,b)=>b.updated-a.updated || b.id.localeCompare(a.id))
    if(op==='get')return checkRecord(value,id)
    if(op==='create'){
      if(value!==undefined)throw conflict()
    }else if(!value || value.id!==id || !Number.isSafeInteger(version) || version<1 || version!==value.version){
      throw conflict()
    }
    if(op==='remove')return
    return {id,name:map.name,updated:Math.max(Date.now(),value?value.updated+1:0),version:version+1,map}
  }
  function transaction(db,op,id,version,map){
    return new Promise((resolve,reject)=>{
      let result,problem
      const write=op!=='get' && op!=='list'
      const tx=db.transaction('projects',write?'readwrite':'readonly')
      tx.oncomplete=()=>resolve(result)
      tx.onabort=()=>reject(problem || failure(tx.error))
      const table=tx.objectStore('projects')
      const query=op==='list'?table.getAll():table.get(id)
      // No await between read, comparison and write. IndexedDB serializes
      // overlapping readwrite transactions, including those in other tabs.
      query.onsuccess=()=>{
        try{
          result=apply(op,id,version,map,query.result)
          if(op==='remove')table.delete(id)
          else if(write)table.put(result)
        }catch(e){problem=e;tx.abort()}
      }
    })
  }

  function local(op,id,version,map){
    const run=()=>{
      const storage=window.localStorage
      const read=k=>{
        const data=storage.getItem(k)
        if(data===null)return undefined
        try{
          const row=JSON.parse(data)
          if(row && k===prefix+row.id)return row
        }catch(e){}
        throw Error('Не удалось прочесть сохранённую карту. Исходный файл не изменён.')
      }
      const k=prefix+id
      const value=op==='list'?Object.keys(storage).filter(s=>s.startsWith(prefix)).map(read).filter(r=>r!==undefined):read(k)
      const result=apply(op,id,version,map,value)
      if(op==='remove')storage.removeItem(k)
      else if(op==='create'||op==='update')storage.setItem(k,JSON.stringify(result))
      return result
    }
    // On older file viewers without Web Locks keep the whole operation
    // synchronous. No asynchronous editing step separates read and write.
    return navigator.locks?navigator.locks.request(prefix,run):run()
  }
  async function execute(op,id,version,map){
    if(op!=='list' && (typeof id!=='string'||!id))throw conflict()
    try{
      const db=await open()
      return await (db?transaction(db,op,id,version,map):local(op,id,version,map))
    }catch(e){throw failure(e)}
  }
  return {
    list:()=>execute('list'),
    get:id=>execute('get',id),
    async create(map){return execute('create',key(),0,validate(map))},
    async update(id,version,map){return execute('update',id,version,validate(map))},
    remove:(id,version)=>execute('remove',id,version)
  }
})()
