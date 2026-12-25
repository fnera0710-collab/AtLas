const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(__dirname+'/../public/walls.js','utf8')
const {validate}=new Function(fs.readFileSync(__dirname+'/../public/model.js','utf8')+';return {validate}')()
const fresh=()=>validate({width:10,height:8})
const point=([a,b])=>({a,b,x:Math.min(9,Math.max(0,Math.floor(a))),y:Math.min(7,Math.max(0,Math.floor(b)))})
function stroke(points,box=false,layer='walls',map=fresh(),erase=false){
 const pen=new Function('map','layer',src+';return wallPen')(map,layer)
 const s=pen.begin(point(points[0]),box)
 s.erase=erase
 for(const p of points.slice(1))pen.update(s,point(p))
 pen.commit(s)
 validate(map)
 return map[layer]
}
const line=(x1,y1,x2,y2)=>({x1,y1,x2,y2})
assert.deepEqual(stroke([[5,1],[2,1]]),[line(2,1,5,1)])
assert.deepEqual(stroke([[3,5],[3,2]]),[line(3,2,3,5)])
assert.deepEqual(stroke([[1,1],[1,1.32]]),[line(1,1,1,2)])
assert.deepEqual(stroke([[1,1],[1,1.32],[1,4],[6,4]]),[line(1,4,6,4),line(1,1,1,4)])
assert.deepEqual(stroke([[10.7,8.6],[10,0]]),[line(10,0,10,8)])
assert.deepEqual(stroke([[0,0],[15,-5]]),[line(0,0,10,0)])
const map=fresh()
stroke([[5,1],[2,1]],false,'walls',map)
assert.deepEqual(stroke([[2,1],[8,1]],false,'walls',map),[line(2,1,8,1)])
assert.deepEqual(stroke([[4.5,1]],false,'walls',map),[line(2,1,4,1),line(5,1,8,1)])
assert.deepEqual(stroke([[3,1],[6,1]],false,'walls',map,true),[line(2,1,3,1),line(6,1,8,1)])
const full=[[0,0],[10,8]]
assert.equal(stroke(full,true).length,4)
assert.equal(stroke(full,true,'thickWalls').length,32)
assert.equal(stroke(full,true,'difficultTerrain').length,80)
assert.equal(stroke([[4,4]],true).length,4)
for(let x=0;x<=10;x++)for(let y=0;y<=8;y++){
 const points=[[5,4],[x,y]]
 assert.deepEqual(stroke(points),stroke(points.slice().reverse()))
}
console.log('OK walls: short strokes, reverse, joins, gaps, clipping, frame, terrain')
map.walls=[line(0,1,10,1),line(10,1,0,1),line(0,8,0,0)]
const eraser=new Function('map',src+';return wallPen')(map)
assert.equal(eraser.eraseEdge(point([4.5,1.21])),false)
assert.equal(eraser.eraseEdge(point([4.5,1.2])),true)
assert.equal(eraser.eraseEdge(point([4.5,1.2])),false)
assert.equal(eraser.eraseEdge(point([.2,7.5])),true)
assert.deepEqual(map.walls,[line(0,1,4,1),line(5,1,10,1),line(0,0,0,7)])
console.log('OK eraser: duplicates, exact threshold, missing wall')
