// Decode an indexed sprite lazily. Each run stores its length and palette index.
const drawObject = (() => {
 const cache = new Map()
 function unpack(key, item){
   const [count,encoded]=pixels[key]
   const bytes=Uint8Array.from(atob(encoded),s=>s.charCodeAt(0))
   const canvas=document.createElement('canvas')
   const w=canvas.width=item.w*24,h=canvas.height=item.h*24
   const c=canvas.getContext('2d'),image=c.createImageData(w,h)
   const palette=new Uint32Array(bytes.buffer,0,count)
   const out=new Uint32Array(image.data.buffer)
   let pos=0
   for(let j=count*4;j<bytes.length;j+=2){
     const end=pos+bytes[j]
     out.fill(palette[bytes[j+1]],pos,end)
     pos=end
   }
   if(pos!==w*h)throw Error('Повреждена текстура '+key)
   c.putImageData(image,0,0)
   return canvas
 }
 return function drawObject(ctx,o,w,h){
   const key=o.kind+(o.variant||0)
   if(!cache.has(key))cache.set(key,unpack(key,modelKinds.get(o.kind)))
   ctx.save()
   ctx.imageSmoothingEnabled=false
   ctx.drawImage(cache.get(key),0,0,w,h)
   ctx.restore()
 }
})()
