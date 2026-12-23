const assert=require('node:assert/strict'),fs=require('node:fs')
const {formatMap,validate}=new Function(fs.readFileSync(__dirname+'/../public/model.js','utf8')+'\nreturn {formatMap,validate}')()
const chest={kind:'chest',storage:true,x:0,y:0,items:[{name:'Ключ'},{name:'Меч',quantity:2,characteristics:'+2',description:'Сталь'}]}
const map={width:100,height:100,objects:[chest],cells:{'3,1':'#123456','1,0':'#abcdef'}}
const json=formatMap(map)
assert(json.indexOf('3,1')<json.indexOf('1,0'))
assert.deepEqual(validate(JSON.parse(json)),validate(map))
assert(!JSON.parse(formatMap(map,true)).objects[0].items)
assert.equal(chest.items.length,2)
for(const items of [[{name:' '}],[{name:'а',quantity:-1}],[{name:'а',quantity:1.2}],{},[null]]){
 assert.throws(()=>validate({...map,objects:[{...chest,items}]}))
}
map.cellNotes={}
for(let i=0;i<993;i++) map.cellNotes[i%100+','+Math.floor(i/100)]='я'.repeat(1000)
assert(Buffer.byteLength(JSON.stringify(validate(map),null,2))>2000000)
assert(Buffer.byteLength(formatMap(map))<=2000000)
for(let i=0;i<10;i++)map.cellNotes[i+',20']='я'.repeat(1000)
assert.throws(()=>formatMap(map))
console.log('OK inventory and UTF-8 size')
// Imported multiline fields and large lists must survive the Atlas round trip.
const large={width:1,height:1,objects:[{...chest,items:Array.from({length:10000},(_,i)=>({
 name:'Свиток '+i,quantity:i+1,description:'первая\r\nвторая',characteristics:'  '
}))}]}
assert.deepEqual(JSON.parse(formatMap(large)).objects,large.objects)
assert.deepEqual(JSON.parse(formatMap(large,true)).objects,[{kind:'chest',storage:true,x:0,y:0}])
console.log('OK 10,000 inventory records and multiline text')
