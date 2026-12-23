(()=>{
 if(!window.atlasReady)throw Error('Boot failed')
 if(sessionStorage.atlasQA){
  if(map.name==='Переправа 1.0' && map.cellNotes['0,0']==='Ключ' && $('items').children.length===281)
    console.error('PASS reload '+innerWidth)
  else console.error('FAIL reload')
  return
 }
 sessionStorage.atlasQA='1'
 change(()=>{map.name='Переправа 1.0';map.cellNotes['0,0']='Ключ'})
 location.reload()
})()
