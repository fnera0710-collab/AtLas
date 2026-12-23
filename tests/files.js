// Run after loading the editor in an isolated test profile.
(async()=>{
 const assert=(ok,why)=>{if(!ok)throw Error(why)}
 const load=f=>$('file').onchange({target:{files:[f]}})
 const file=data=>new File([data],'test.json')
 const read=text=>load(file(text))
 const json=JSON.stringify
 const before=json(map)
 for(const data of ['', '{', 'null', '[]', '{"width":2,"height":1,"cells":{"2,0":"#FFFFFF"}}',
   '{"width":10,"height":20,"walls":[null]}',new Uint8Array([255,254,255]),' '.repeat(2000001)]){
   await read(data)
   assert(json(map)===before,'bad file modified map')
 }
 const first='{"width":2,"height":3}'
 await read('\ufeff'+first)
 assert(map.width===2,'UTF-8 BOM')
 const padded=first.padEnd(2000000,' ')
 await read(padded)
 assert($('toast').textContent==='Карта открыта','2 MB')
 await read(padded+' ')
 assert($('toast').textContent.includes('2 000 000'),'size')
 let resume
 const slow=()=>load({size:20,arrayBuffer:()=>new Promise(r=>resume=()=>r(new TextEncoder().encode(first)))})
 const pending=slow()
 await read('{"width":1,"height":1}')
 resume();await pending
 assert(map.width===1,'out-of-order file completion')
 const edited=slow()
 change(()=>map.name='Правка')
 resume();await edited
 assert(map.name==='Правка','edit overwritten')
 await read('{"width":100,"height":100}')
 choose('fill');cellAction({x:0,y:0})
 assert(Object.keys(map.cells).length===10000,'full fill')
 const saved=formatMap(map)
 await read(first)
 await read(saved)
 assert(formatMap(map)===saved,'full map round trip')
 assert(json(validate(JSON.parse(localStorage.atlasDraft)))===json(map),'autosave')
 $('undo').click()
 assert(map.width===2,'undo import')
 $('redo').click()
 assert(map.width===100,'redo import')
 console.error('PASS files '+innerWidth)
})().catch(e=>console.error('FAIL files '+e+' '+e.stack))
