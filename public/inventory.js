// Fields are a private draft until the entire object form is submitted.
function inventoryEditor(object) {
  const storage=$('form').elements.namedItem('storage')
  const panel=document.createElement('div')
  panel.className='inventory'
  panel.innerHTML=`
    <div class="heading">Содержимое <small>0</small>
      <button type="button" class="primary" id="addItem">＋ Предмет</button>
    </div>
    <p>JSON «Атласа» сохраняет вещи. В файле «Для игры» хранилища будут пустыми.</p>
    <div id="entries"></div>`
  const error=document.createElement('div')
  error.id='inventoryError'
  error.setAttribute('role','alert')
  $('fields').append(panel,error)
  const entries=$('entries')
  // Large imports can contain thousands of items within the file limit.
  // Render only one page. Other pages retain the original draft values.
  const draft=[...(object.items||[])]
  const batch=20
  let start=0
  const pager=document.createElement('div')
  pager.innerHTML='<button type="button" aria-label="Предыдущие предметы">←</button> <span></span> <button type="button" aria-label="Следующие предметы">→</button>'
  entries.before(pager)
  const [prev,next]=pager.querySelectorAll('button')
  function refresh(){
    panel.hidden=!storage.checked
    panel.querySelector('small').textContent=draft.length
    pager.hidden=draft.length<=batch
    prev.disabled=start===0
    next.disabled=start+batch>=draft.length
    pager.querySelector('span').textContent=(start+1)+'–'+Math.min(start+batch,draft.length)+' из '+draft.length
    for(const input of panel.querySelectorAll('input,textarea'))input.disabled=panel.hidden
    error.textContent=panel.hidden&&draft.length?
      'После применения содержимое будет удалено. Включите хранилище, чтобы оставить вещи.':''
  }
  function add(data={}){
    const row=document.createElement('fieldset')
    row.innerHTML=`
      <label>Название<input data-key="name" placeholder="Например, Лунный клинок" required maxlength="160" pattern=".*\\S.*"></label>
      <label>Количество<input data-key="quantity" type="number" min="1" max="999999" required></label>
      <label>Описание<textarea data-key="description" placeholder="Необязательно" maxlength="12000"></textarea></label>
      <label>Характеристики<textarea data-key="characteristics" placeholder="Например, 1d8 урона, +2 к атаке" maxlength="12000"></textarea></label>
      <button type="button">Удалить предмет</button>`
    // HTML controls normalize line endings. Keep the original text for
    // untouched values, even when another field of the same item changes.
    const original={}
    for(const input of row.querySelectorAll('[data-key]')){
      const key=input.dataset.key
      input.value=data[key]??(key==='quantity'?1:'')
      original[key]=input.value
    }
    row.readEntry=()=>{
      const entry={}
      for(const field of row.querySelectorAll('[data-key]')){
        const key=field.dataset.key
        if(field.value===original[key] && data[key]!==undefined)entry[key]=data[key]
        else if(key==='quantity'&&field.value==='')entry.quantity='';else if(field.value!=='')entry[key]=key==='quantity'?Number(field.value):field.value
      }
      return entry
    }
    row.querySelector('button').onclick=()=>{
      savePage()
      draft.splice(start+[...entries.children].indexOf(row),1)
      if(start>=draft.length)start=Math.max(0,start-batch)
      renderPage()
    }
    entries.append(row)
  }
  function savePage(){
    Array.from(entries.children).forEach((row,i)=>{draft[start+i]=row.readEntry()})
  }
  function renderPage(){
    entries.textContent=''
    draft.slice(start,start+batch).forEach(add)
    refresh()
  }
  function pageValid(){
    for(const field of entries.querySelectorAll('[data-key]')){
      if(!field.reportValidity())return false
    }
    return true
  }
  function go(offset){
    if(!pageValid())return
    savePage()
    start+=offset
    renderPage()
  }
  prev.onclick=()=>go(-batch)
  next.onclick=()=>go(batch)
  $('addItem').onclick=()=>{
    const last=Math.floor(draft.length/batch)*batch
    if(last!==start&&!pageValid())return
    savePage()
    const samePage=last===start
    start=last
    draft.push({quantity:1})
    if(samePage){
      add(draft[draft.length-1])
      refresh()
    }else renderPage()
    entries.lastElementChild.querySelector('input').focus()
  }
  storage.onchange=refresh
  renderPage()
  return ()=>{
    if(!storage.checked){
      if(draft.length&&!confirm('Удалить все вещи и отключить хранилище?'))return null
      return []
    }
    savePage()
    return draft
  }
}
