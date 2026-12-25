'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8')
const {validate,formatMap}=new Function(read('public/model.js')+'\nreturn {validate,formatMap}')()
function checkRoundTrip(source){
  const original=JSON.stringify(source),full=formatMap(source)
  const loaded=validate(JSON.parse(full))
  assert.deepEqual(loaded,validate(source))
  assert.equal(formatMap(loaded),full)
  const game=JSON.parse(formatMap(source,true))
  assert(!('mobs' in game))
  assert.deepEqual(game.hazards??[],loaded.hazards.filter(h=>h.kind!=='custom').map(({description,triggers,...h})=>h))
  assert.equal(JSON.stringify(source),original)
  return loaded
}
const description='Клык 🐺\n"холод"\\<b>ловушка</b>\u0000'
const creature={x:0,y:0,name:'Призрак',hp:0,ac:0,description,book:'Ночь «А»'}
const trap={x:0,y:0,kind:'custom',name:'Тень',description,triggered:false}
const kinds=['spikes','snare','fire','poison','acid','lava']
const sample={
  width:7,height:1,mobs:[creature,{...creature,x:6,hp:99999,ac:99,book:'Б'.repeat(60),name:'Я'.repeat(80),description:'ы'.repeat(4000)}],
  hazards:[trap,...kinds.map((kind,i)=>({kind,x:i+1,y:0,triggered:!!(i%2)}))]
}
const loaded=checkRoundTrip(sample)
assert.deepEqual(loaded.mobs,sample.mobs)
assert.deepEqual(loaded.hazards,sample.hazards)
const catalog=JSON.parse(read('Atlas-bestiary-example.json'))
const placed={width:2,height:1}
for(const field of ['mobs','hazards'])placed[field]=catalog[field].map((o,x)=>({...o,x,y:0}))
checkRoundTrip(placed)
checkRoundTrip({width:1,height:1,mobs:[],hazards:[]})
for(const [field,entry] of [['mobs',creature],['hazards',trap]]){
  const bad=items=>assert.throws(()=>formatMap({width:2,height:2,[field]:items}))
  for(const items of [null,{},[null],[entry,entry]])bad(items)
  for(const change of [{name:' '},{name:'x'.repeat(81)},{x:2},{y:-1},{y:1.5},{description:'я'.repeat(4001)},
      ...[false,0,null,[],{}].map(description=>({description}))])bad([{...entry,...change}])
}
for(const change of [{hp:-1},{hp:100000},{ac:100},{ac:'9'},{hp:null},{book:''},{book:'x'.repeat(61)}])
  assert.throws(()=>validate({...sample,mobs:[{...creature,...change}]}))
for(const change of [{triggered:0},{triggered:'false'},{kind:'unknown'}])
  assert.throws(()=>validate({...sample,hazards:[{...trap,...change}]}))
const large={width:100,height:100,mobs:[],hazards:[]}
for(let i=0;i<10000;i++){
  const pos={x:i%100,y:Math.floor(i/100)}
  large.mobs.push({...pos,name:'А',ac:10,hp:1})
  large.hazards.push({...pos,kind:'custom',name:'Б'})
}
checkRoundTrip(large)
const exact={width:100,height:100,mobs:[],hazards:[trap]}
for(let i=0;i<248;i++)exact.mobs.push({...creature,x:i%100,y:Math.floor(i/100),description:'я'.repeat(4000)})
while(Buffer.byteLength(JSON.stringify(exact))>2000000)exact.mobs.pop()
const extra={x:99,y:99,name:'Б',hp:1,ac:2,description:'x'}
exact.mobs.push(extra)
const bytes=2000000-Buffer.byteLength(JSON.stringify(exact))+1
extra.description='я'.repeat(Math.floor(bytes/2))+'x'.repeat(bytes%2)
assert.equal(Buffer.byteLength(formatMap(exact)),2000000)
checkRoundTrip(exact)
extra.description+='x'
assert.throws(()=>formatMap(exact))
console.log('OK encounters: custom and standard hazards, mobs, catalog, invalid values, 10,000 cells, exact 2 MB')
const ruleSet=[{event:'enter'},{event:'exit'},{event:'manual',condition:'Открыт замок'}]
for(const kind of [...kinds,'custom']){
 const h={x:0,y:0,kind,description,triggered:true,triggers:ruleSet}
 if(kind==='custom')h.name='Сигнал'
 const document={width:1,height:1,hazards:[h]}
 assert.deepEqual(JSON.parse(formatMap(document)).hazards[0],h)
 assert.deepEqual(JSON.parse(formatMap(document,true)).hazards,kind==='custom'?[]:[{x:0,y:0,kind,triggered:true}])
 const limits=Array.from({length:12},(_,i)=>({event:'manual',condition:String(i%10)+'я'.repeat(299)}))
 const max={...h,triggers:limits,description:'я'.repeat(4000),triggered:false}
 assert.deepEqual(checkRoundTrip({...document,hazards:[max]}).hazards,[max])
 for(const value of [false,0,null,'x'.repeat(4001)])assert.throws(()=>validate({...document,hazards:[{...h,description:value}]}))
 for(const triggers of [[{event:'enter',condition:'Открыт замок'}],[{event:'exit',condition:0}],[{event:'manual',condition:'я'.repeat(301)}],[{event:'manual',condition:null}],false,{},[null],[{event:'bad'}],[{event:'manual',condition:' '}],Array(13).fill({event:'enter'})])
   assert.throws(()=>validate({...document,hazards:[{...h,triggers}]}))
}
console.log('OK hazard triggers, validation, editor and game exports')
