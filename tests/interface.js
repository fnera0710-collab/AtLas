(() => {
 const assert=(v,msg)=>{if(!v)throw Error(msg)}
 const press=code=>document.body.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}))
 const field=k=>$('form').elements.namedItem(k)
 const apply=()=>$('form').querySelector('.row .primary').click()
 try{
  map=validate({width:3,height:3,objects:['dec-ink','plate','table'].map(kind=>({kind,x:0,y:0})),
    placeLabels:['A','B'].map(name=>({x:2,y:2,name}))})
  fit()
  assert(at(0,0)===0,'top overlay')
  assert(displayObjects().map(o=>o.kind).join()==='table,plate,dec-ink','layers')
  assert(map.objects[0].kind==='dec-ink','order')
  choose('note');cellAction({x:2,y:2});field('name').value='C';apply()
  assert(map.placeLabels.map(o=>o.name).join()==='A,C','preserve second label')
  $('rename').click();field('name').value='X'.repeat(80);field('checkerboard').click();apply()
  assert(map.name.length===80 && map.checkerboard,'settings')
  $('create').click();field('width').value=101;apply()
  assert($('modal').open && map.width===3,'invalid dimensions')
  $('cancel').click()
  $('object').click();$('group').value='Природа';$('group').onchange()
  assert($('items').children.length===catalog.filter(o=>o.group==='Природа').length,'category')
  $('items').firstElementChild.click();press('KeyR');assert(rotation===1,'keyboard rotation')
  for(const [k,t] of Object.entries({B:'brush',G:'fill',E:'eraser',I:'drop',H:'pan',V:'select'})){
   press('Key'+k);assert(tool===t,'hotkey '+k)
  }
  assert(document.querySelector('header').scrollWidth<=innerWidth,'header overflow')
  const c=document.createElement('canvas');c.width=c.height=80
  const p=c.getContext('2d')
  for(const o of catalog)for(let variant=0;variant<3;variant++){
    p.clearRect(0,0,80,80)
    drawObject(p,{kind:o.kind,variant},80,80)
    assert(p.getImageData(0,0,80,80).data.some(v=>v),'empty '+o.kind)
  }
  console.error('PASS interface '+innerWidth)
 }catch(e){console.error('FAIL '+e+' '+e.stack)}
})()
