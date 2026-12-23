// Run in a fresh, disposable QtWebEngine profile after opening public/index.html.
// This script edits the draft in that profile. The last log reports test status.
(async () => {
 const check = (ok, label) => { if (!ok) throw Error(label) }
 const click = id => document.getElementById(id).click()
 const atCell = (x,y) => {
   const r = board.getBoundingClientRect()
   board.dispatchEvent(new PointerEvent('pointerdown',{
     clientX:r.x+(x+.5)*r.width/map.width,
     clientY:r.y+(y+.5)*r.height/map.height,button:0
   }))
 }
 check(document.documentElement.scrollWidth<=innerWidth,'viewport')
 check(stage.clientHeight>innerHeight/2,'stage')
 check($('items').children.length===281,'catalog')
 click('object')
 $('search').value='сундук'
 $('search').dispatchEvent(new Event('input'))
 const chest=[...$('items').children].find(b=>b.dataset.kind==='chest')
 check(chest,'search')
 chest.click()
 click('rotate')
 click('create')
 $('form').requestSubmit()
 check(map.width===30&&map.height===20,'dimensions')
 atCell(2,2)
 check(map.objects.length===1&&map.objects[0].rotation===1,'rotation')
 atCell(2,2)
 check(map.objects.length===1,'collision')
 click('fill')
 atCell(0,0)
 check(Object.keys(map.cells).length===600,'fill')
 click('undo')
 check(!Object.keys(map.cells).length,'undo')
 click('redo')
 check(Object.keys(map.cells).length===600,'redo')
 click('eraser')
 atCell(2,2)
 check(!map.objects.length&&Object.keys(map.cells).length===600,'erase object')
 click('hazard')
 atCell(5,6)
 check(map.hazards[0].kind==='fire','fire')
 const load = async data => {
   const f = new File([data],'test.json')
   await $('file').onchange({target:{files:[f]}})
 }
 await load('{"width":1,"height":1}')
 check(map.width===1&&map.height===1,'import')
 await load('{')
 check(map.width===1&&$('toast').textContent==='Неверный формат JSON','bad input')
 let blob
 const orig=URL.createObjectURL, originalClick=HTMLAnchorElement.prototype.click
 try {
   URL.createObjectURL=b=>{blob=b;return orig.call(URL,b)}
   HTMLAnchorElement.prototype.click=()=>{}
   click('download')
   const json=await blob.text()
   check(JSON.parse(json).width===1,'export')
   await load('{"width":8,"height":6}')
   await load(json)
   check(formatMap(map)===json,'reimport')
 } finally {
   URL.createObjectURL=orig
   HTMLAnchorElement.prototype.click=originalClick
 }
 console.error('PASS qt '+innerWidth)
})().catch(e=>console.error('FAIL',String(e),e.stack))

