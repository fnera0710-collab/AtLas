const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const root=path.join(__dirname,'../public')
const server=require('@atlas/static')(root)
server.listen(0,'127.0.0.1',async()=>{
  const get=(url,options)=>fetch('http://127.0.0.1:'+server.address().port+url,options)
  try{
    assert.equal((await get('/healthz')).status,200)
    assert.equal(await (await get('/')).text(),fs.readFileSync(path.join(root,'index.html'),'utf8'))
    for(const name of fs.readdirSync(root)){
      const r=await get('/'+name+'?v=1.1',{headers:{'accept-encoding':'gzip'}})
      assert.equal(r.status,200)
      assert.equal(r.headers.get('content-encoding'),'gzip')
      assert.deepEqual(Buffer.from(await r.arrayBuffer()),fs.readFileSync(path.join(root,name)))
      assert.equal((await get('/'+name,{headers:{'if-none-match':r.headers.get('etag')}})).status,304)
    }
    const encoded=value=>get('/pixels.js',{method:'HEAD',headers:{'accept-encoding':value}})
    const compressed=await encoded('br, gzip;q=1.0')
    assert.equal(compressed.headers.get('content-encoding'),'gzip')
    assert.equal((await encoded('gzip;q=0, *;q=1')).headers.get('content-encoding'),null)
    assert.equal((await encoded('identity;q=1, gzip;q=0.5')).headers.get('content-encoding'),null)
    assert.equal((await encoded('identity;q=0, gzip;q=0')).status,406)
    const tag=compressed.headers.get('etag')
    for(const condition of ['*',tag.slice(2),'"old", '+tag]){
      assert.equal((await get('/pixels.js',{headers:{'if-none-match':condition}})).status,304)
    }
    for(const url of ['/package.json','/server.js','/render.yaml','/tests/files.js','/.env'])assert.equal((await get(url)).status,404)
    assert.equal((await get('/',{method:'POST'})).status,405)
    assert.equal((await get('/',{method:'HEAD'})).status,200)
    console.log('OK: Node HTTP, gzip, cache, health, static files')
  }finally{server.close()}
})
