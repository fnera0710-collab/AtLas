'use strict'
const {createServer}=require('node:http')
const {readFileSync,readdirSync}=require('node:fs')
const {join,extname}=require('node:path')
const {gzipSync}=require('node:zlib')
const {createHash}=require('node:crypto')
// Honor explicit preferences before the wildcard. Unweighted gzip is common,
// but proxies may forward an equivalent header with a numeric quality.
function encoding(header=''){
  const quality=new Map()
  for(const part of header.split(',')){
    const match=/^\s*(gzip|identity|\*)\s*(?:;\s*q=(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?\s*$/i.exec(part)
    if(match)quality.set(match[1].toLowerCase(),Number(match[2]??1))
  }
  const gzip=quality.get('gzip')??quality.get('*')??0
  const plain=quality.get('identity')??(quality.get('*')===0?0:null)
  if(gzip>0 && gzip>=(plain??0))return 'gzip'
  return plain===0?null:'identity'
}
module.exports=function serve(directory){
  const types={'.js':'text/javascript','.css':'text/css','.html':'text/html'}
  const assets=new Map()
  for(const entry of readdirSync(directory,{withFileTypes:true})){
    const mime=types[extname(entry.name)]
    if(!entry.isFile()||!mime||entry.name.startsWith('.'))continue
    const body=readFileSync(join(directory,entry.name))
    const tag='W/"'+createHash('sha256').update(body).digest('hex')+'"'
    assets.set('/'+entry.name,{mime,body,tag,gzip:gzipSync(body)})
  }
  const index=assets.get('/index.html')
  if(!index)throw Error('Missing public/index.html')
  assets.set('/',index)
  for(const [,file] of index.body.toString().matchAll(/(?:src|href)="([\w.-]+\.(?:js|css))(?:\?[^"]*)?"/g))
    if(!assets.has('/'+file))throw Error('Missing asset '+file)
  return createServer((req,res)=>{
    const path=req.url.split('?')[0]
    res.setHeader('X-Content-Type-Options','nosniff')
    if(!['HEAD','GET'].includes(req.method))return res.writeHead(405,{Allow:'GET, HEAD'}).end()
    if(path==='/healthz')return res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}).end('{"ok":true}')
    const asset=assets.get(path)
    if(!asset)return res.writeHead(404,{'Content-Type':'text/plain'}).end('Not found')
    res.setHeader('Vary','Accept-Encoding')
    res.setHeader('Cache-Control','no-cache')
    res.setHeader('ETag',asset.tag)
    const selected=encoding(req.headers['accept-encoding'])
    if(!selected)return res.writeHead(406).end()
    const etags=(req.headers['if-none-match']||'').split(',').map(s=>s.trim())
    if(etags.some(s=>s==='*'||s===asset.tag||s===asset.tag.slice(2)))return res.writeHead(304).end()
    const gzip=selected==='gzip'
    const data=gzip?asset.gzip:asset.body
    if(gzip)res.setHeader('Content-Encoding','gzip')
    res.writeHead(200,{'Content-Type':asset.mime+'; charset=utf-8','Content-Length':data.length})
    res.end(req.method==='HEAD'?undefined:data)
  })
}
