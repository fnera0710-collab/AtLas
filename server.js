'use strict'
const serve=require('@atlas/static')
const server=serve(require('node:path').join(__dirname,'public'))
const port=Number(process.env.PORT||10000)
server.listen(port,'0.0.0.0',()=>console.log('Atlas listening on port '+server.address().port))
for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>server.close())
