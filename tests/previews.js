// Run after model.js, pixels.js, art.js, demo.js and preview.js.
// Optional visual check: set window.capturePreviews=true before this script.
;(()=>{
  try{
    const check=(condition,label)=>{if(!condition)throw Error(label)}
    const canvas=document.createElement('canvas')
    const sheet=document.createElement('canvas')
    sheet.width=960;sheet.height=492
    const paint=sheet.getContext('2d')
    function render(data,index){
      const m=validate(data),original=JSON.stringify(m)
      projectPreview(canvas,m)
      check(original===JSON.stringify(m),'map changed')
      check(canvas.width===640&&canvas.height===328,'resolution')
      if(index!==undefined)paint.drawImage(canvas,index%3*320,Math.floor(index/3)*164,320,164)
      return canvas.toDataURL()
    }
    const green='#71964d'
    const board={width:12,height:8,checkerboard:true,
      objects:[{kind:'plate',x:7,y:2},{kind:'table',x:7,y:2},
        {kind:'tree',x:0,y:0,variant:1},{kind:'bed',x:4,y:1,rotation:1}],
      walls:[{x1:4,y1:1,x2:10,y2:1},{x1:10,y1:6,x2:10,y2:1}],
      thickWalls:[{x:11,y:0}],difficultTerrain:[{x:11,y:1}],
      cellNotes:{'7,6':'Скрытая заметка'},
      hazards:['fire','lava','poison','snare','spikes','acid'].map((kind,x)=>({kind,x,y:6,triggered:x===3})),
      placeLabels:[{name:'Дом лодочника',x:6,y:4}]}
    const tile=color=>render({width:3,height:3,cells:{'1,1':color}})
    check(tile('#347b9a')===tile('#347B9A'),'mixed-case water texture')
    const first=render(demo(),0)
    const middle=render(board,1)
    check(middle===render({...board,objects:board.objects.slice().reverse()}),'overlay order')
    for(const k of ['walls','cells','hazards','cellNotes','placeLabels','thickWalls','difficultTerrain','objects','checkerboard']){
      const copy={...board}
      if(k==='cells')copy.cells={'2,4':'#135790'}
      else delete copy[k]
      check(render(copy)!==middle,k+' invisible')
    }
    render({width:1,height:1,objects:[{kind:'chest',x:0,y:0,variant:1}]},2)
    render({width:100,height:100,checkerboard:true,
      placeLabels:[{name:'Ш'.repeat(80),x:0,y:0},{name:'Вторая',x:1,y:1}]},3)
    for(const [width,height,index] of [[100,1,4],[1,100,5]]){
      const cells={}
      for(let i=0;i<100;i++)cells[(i%width)+','+(i%height)]=green
      render({width,height,cells},index)
      const p=canvas.getContext('2d')
      for(const sign of [-1,1]){
        const rgb=p.getImageData(320+sign*(width===1?0:300),164+sign*(height===1?0:146),1,1).data
        check(rgb[0]===113&&rgb[1]===150&&rgb[2]===77,'fit '+width+'×'+height)
      }
    }
    const rotations=new Set()
    for(let rotation=0;rotation<4;rotation++){
      rotations.add(render({width:4,height:4,objects:[{kind:'bed',x:1,y:1,rotation}]},rotation<3?rotation+6:undefined))
    }
    check(rotations.size===4,'rotations')
    check(first===render(demo()),'non-deterministic rendering')
    if(window.capturePreviews)console.error('SHEET projects '+sheet.toDataURL().split(',')[1])
    console.error('PASS previews')
  }catch(e){console.error('FAIL previews '+e+' '+e.stack)}
})()
