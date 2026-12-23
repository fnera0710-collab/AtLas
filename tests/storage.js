// Use only in a disposable browser profile.
(async()=>{
 const assert=(v,m)=>{if(!v)throw Error(m)}
 map=validate({width:3,height:3,objects:[{kind:'chest',x:0,y:0}]})
 choose('select')
 const edit=()=>cellAction({x:0,y:0})
 const field=k=>document.querySelector('[data-key="'+k+'"]')
 const submit=()=>$('form').querySelector('.row .primary').click()
 edit()
 $('form').elements.namedItem('storage').click()
 $('addItem').click()
 submit()
 assert($('modal').open,'blank name')
 field('name').value='Ключ'
 field('description').value='Серебряный'
 field('characteristics').value='+2'
 field('quantity').value='3'
 $('addItem').click()
 document.querySelectorAll('[data-key=name]')[1].value='Карта'
 assert($('modal').scrollWidth<=$('modal').clientWidth,'layout')
 submit()
 assert(map.objects[0].items.length===2,'save')
 edit();field('name').value='Меч';submit()
 assert(map.objects[0].items[0].name==='Меч','edit')
 edit();$('entries').querySelector('button').click();$('cancel').click()
 assert(map.objects[0].items.length===2,'cancel')
 edit();$('entries').querySelector('button').click();submit()
 assert(map.objects[0].items.length===1,'delete')
 $('undo').click()
 assert(map.objects[0].items.length===2,'undo')
 let blob
 const original=URL.createObjectURL,click=HTMLAnchorElement.prototype.click
 try{
 URL.createObjectURL=b=>{blob=b;return original.call(URL,b)}
 HTMLAnchorElement.prototype.click=()=>{}
 $('download').click()
 const text=await blob.text()
 assert(text.includes('\n  "name"'),'format')
 $('game').click()
 assert(!JSON.parse(await blob.text()).objects[0].items,'game')
 await $('file').onchange({target:{files:[new File([text],'new.json')]}})
 assert(map.objects[0].items[0].characteristics==='+2','import')
 console.error('PASS storage '+innerWidth)
 }finally{URL.createObjectURL=original;HTMLAnchorElement.prototype.click=click}
})().catch(e=>console.error('FAIL '+e+' '+e.stack))
