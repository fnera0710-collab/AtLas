const fs=require('node:fs'),assert=require('node:assert/strict')
const src=['model','demo'].map(n=>fs.readFileSync(__dirname+'/../public/'+n+'.js','utf8')).join('\n')
const {demo,validate,size,catalog}=new Function(src+'\nreturn {demo,validate,size,catalog}')()
const demoMap=demo()
assert.deepEqual(validate(JSON.parse(JSON.stringify(demoMap))),demoMap)
for(let o of demoMap.objects){
 const [w,h]=size(o)
 for(let x=o.x;x<o.x+w;x++)for(let y=o.y;y<o.y+h;y++)
 assert.equal(['#4698aa','#347b9a'].includes(demoMap.cells[x+','+y]),o.kind==='bridge',o.kind+' at '+x+','+y)
}
const rows=fs.readFileSync(__dirname+'/../map-format.md','utf8').split('\n').filter(l=>l.startsWith('| ')).slice(1)
assert.deepEqual(rows.map(line=>{
 const [kind,name,dimensions,group,pack,v]=line.split('|').slice(1).map(s=>s.trim())
 const [w,h]=dimensions.split('×').map(Number)
 return {kind,name,w,h,group,variants:v.split(' / ')}
}),catalog)
console.log('OK demo, water placement, full reference catalog')
