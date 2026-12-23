const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const {formatMap,validate}=new Function(read('public/model.js')+'\nreturn {formatMap,validate}')()
const expected=read('map-format.md').replace(/\r/g,'').split('## Полный пример')[1].split('```json')[1].split('```')[0].trim()
for(const game of [false,true])assert.equal(formatMap(JSON.parse(expected),game),expected)
for(const source of [{width:1,height:1},JSON.parse(read('Atlas-storage.json')),
 {width:2,height:2,cellNotes:{'0,1':'"Тайна"\n\\'},objects:[{kind:'chest',x:0,y:1,storage:true,items:[{name:'Ключ "А"'}]}]}]){
 const text=formatMap(source)
 assert.deepEqual(validate(JSON.parse(text)),validate(source))
 assert.equal(formatMap(JSON.parse(text)),text)
}
console.log('OK exact reference, escaping, round trips')

const stabilizeIds=new Function(read('public/model.js')+'\nreturn stabilizeIds')()
const ink={kind:'dec-ink',x:0,y:0}
const objects=[{...ink,id:'object-2'},{...ink,id:'atlas-1'},{...ink},{...ink,id:'object-5'}]
const draft={width:1,height:1,objects}
validate(draft)
objects.splice(1,1)
assert.throws(()=>validate(draft),/ID/)
stabilizeIds(objects)
validate(draft)
assert.equal(objects[0].id,'object-2')
assert.equal(objects[1].id,'atlas-1')
objects.push({...ink},{...ink})
stabilizeIds(objects)
assert.equal(objects[4].id,'atlas-2')
validate(draft)
const zeros={width:1,height:1,walls:[{x1:-0,y1:0,x2:1,y2:-0}],objects:[{...ink,x:-0,rotation:-0}]}
assert.deepEqual(validate(JSON.parse(formatMap(zeros))),validate(zeros))

// Exactly 2 MB before normalization, larger after adding optional fields.
const near={width:100,height:100,objects:[ink],cellNotes:{}}
for(let i=0;i<994;i++) near.cellNotes[i%100+','+Math.floor(i/100)]='я'.repeat(1000)
near.cellNotes['99,99']=''
const remainder=2000000-Buffer.byteLength(JSON.stringify(near))
assert(remainder>=0 && remainder<=4000)
near.cellNotes['99,99']='я'.repeat(Math.floor(remainder/2))+'x'.repeat(remainder%2)
const text=formatMap(near)
assert.equal(Buffer.byteLength(text),2000000)
assert.deepEqual(validate(JSON.parse(text)),validate(near))
near.cellNotes['99,99']+='x'
assert.throws(()=>formatMap(near),/2 000 000/)
console.log('OK implicit ID conflicts, negative zero and exact byte limit')
