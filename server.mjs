import {WebSocketServer} from 'ws'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {randomInt,randomUUID} from 'node:crypto'
import {game,join,next,action,tick,walk,inLift} from './rules.mjs'
const rooms=new Map(), clients=new Map()
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const snap=r=>JSON.stringify({g:r.g})
function sync(r){const s=snap(r); for(const c of r.clients.values())if(c.ws?.readyState===1&&c.ws.bufferedAmount<32000)c.ws.send(s)}
function leave(c){
 const r=c.room
 if(!r||!r.clients.delete(c.id))return
 clients.delete(c.token);r.g.players=r.g.players.filter(p=>p.id!==c.id)
 if(!r.clients.size)rooms.delete(r.g.code)
 else{next(r.g);sync(r)}
}
function begin(m,ws){
 let code=String(m.code||'').toUpperCase(),r
 if(m.create){
  if(rooms.size>=150)return {error:'房間已滿，請稍後再試'}
  do{code=Array.from({length:6},()=>alphabet[randomInt(alphabet.length)]).join('')}while(rooms.has(code))
  r={g:game(code),clients:new Map()};rooms.set(code,r)
 }else r=rooms.get(code)
 if(!r)return {error:'找不到房間，請核對房間碼'}
 if(r.g.phase!=='lobby')return {error:'隊伍已出發，請等待返回'}
 if(r.clients.size>=4)return {error:'房間已滿，最多 4 人'}
 const c={room:r,id:randomUUID().slice(0,12),token:randomUUID(),ws,last:Date.now(),move:Date.now(),act:0}
 join(r.g,c.id,String(m.name||''));c.p=r.g.players.at(-1)
 r.clients.set(c.id,c);clients.set(c.token,c)
 return c
}
function input(c,m){
 const {p,room:r}=c,g=r.g,now=Date.now();c.last=now
 if(m.leave){leave(c);return}
 if(m.round===g.round&&m.phase===g.phase){
  if(Number.isFinite(m.x)&&Number.isFinite(m.z)&&Number.isFinite(m.yaw)&&g.phase!=='pay'){
   let dx=m.x-p.x,dz=m.z-p.z,d=Math.hypot(dx,dz)
   const max=Math.min(2.6,(now-c.move)*.006+.16)
   if(d>max){dx*=max/d;dz*=max/d}
   const free=!p.held&&p.hide==null&&m.serial===p.serial
   if(free&&Number.isFinite(dx+dz))walk(p,dx,dz,g.phase==='floor',g.doors)
   p.run=free&&!!m.run&&d>.012
   p.yaw=m.yaw;if(free)p.lit=!!m.lit;c.move=now
   if(!inLift(p,g.phase==='floor'))p.ready=false
  }
  if(m.act&&(m.act?.ping!=null||m.act?.buy||m.act?.decoy||m.act?.accuse!=null||m.act?.seal!=null||m.serial===p.serial)&&now-c.act>200){action(g,p,m.act===true?null:m.act);c.act=now}
 }
}
const server=createServer(async(req,res)=>{
 res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Cache-Control','no-store')
 const url=req.url.split('?')[0]
 try{
  if(url==='/sync'&&req.method==='POST'){
   let raw=''
   for await(const chunk of req){raw+=chunk;if(raw.length>2048)throw Error()}
   const m=JSON.parse(raw),c=m.hello?begin(m,null):clients.get(m.token)
   if(!c||c.error)return res.end(JSON.stringify({error:c?.error||'房间连接已结束'}))
   if(!m.hello)input(c,m)
   return res.end(JSON.stringify({g:c.room.g,id:c.id,token:c.token}))
  }
  if(url==='/ping')return res.end('ok')
  const f=url==='/'?'index.html':url.slice(1)
  if(!/^[a-zA-Z0-9._-]+$/.test(f))throw Error()
  const file=await readFile('./dist/'+f)
  res.setHeader('Content-Type',({js:'text/javascript',html:'text/html;charset=utf-8',css:'text/css',webp:'image/webp',woff2:'font/woff2'})[f.split('.').at(-1)]||'text/plain')
  res.end(file)
 }catch{res.writeHead(404).end()}
})
const wss=new WebSocketServer({server,path:'/ws',maxPayload:2048})
wss.on('connection',ws=>{
 let c
 const start=setTimeout(()=>{if(!c)ws.close()},7000)
 ws.on('message',raw=>{
  try{
   const m=JSON.parse(raw.toString())
   if(!c){
    if(!m.hello)return ws.close()
    c=begin(m,ws)
    if(c.error){ws.send(JSON.stringify(c));return ws.close()}
    ws.send(JSON.stringify({id:c.id,g:c.room.g}));sync(c.room)
   }else{input(c,m);if(m.act)sync(c.room)}
  }catch{ws.close()}
 })
 ws.on('error',()=>ws.terminate())
 ws.on('close',()=>{clearTimeout(start);if(c?.room)leave(c)})
})
setInterval(()=>{
 for(const r of rooms.values()){
  for(const c of r.clients.values())if(Date.now()-c.last>18000){c.ws?.terminate();leave(c)}
  tick(r.g,.08);sync(r)
 }
},80)
server.listen(Number(process.env.PORT)||8765,'0.0.0.0')
