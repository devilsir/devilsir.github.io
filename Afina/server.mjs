import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
const tracks=new Map([
  ['ChOiAsrVy4k','Break even.mp4'],
  ['XXST0YrYHKY','Billie Elish.mp4'],
  ['py_P2TI-gNg','Golden.mp4']
])
const files=['index.html','app.mjs','dsp.mjs','worker.mjs','separate.mjs','style.css','music.mjs','views.mjs','lessons.mjs','studio.mjs','formats.mjs','studio.css','capture.mjs']
createServer(async(req,res)=>{
  const path=req.url==='/'?'index.html':req.url.slice(1)
  if(path==='tracks.json'){
    const ids=[...tracks].filter(([,file])=>existsSync(new URL(file,import.meta.url))).map(([id])=>id)
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(ids))
    return
  }
  const track=path.startsWith('tracks/') && tracks.get(path.slice(7))
  if(!track && !files.includes(path)){res.writeHead(404).end();return}
  try{
    const content=await readFile(new URL(track||path,import.meta.url))
    const type=track?'video/mp4':path.endsWith('html')?'text/html':path.endsWith('css')?'text/css':'text/javascript'
    res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'}).end(content)
  }catch{res.writeHead(500).end()}
}).listen(4187,'127.0.0.1',()=>console.log('Afina em http://127.0.0.1:4187/'))
