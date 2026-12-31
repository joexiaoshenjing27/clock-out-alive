import {game,join,next,action,tick,walk,inLift} from '../rules.mjs'

export class RoomDO{
 constructor(state,env){
  this.state=state;this.env=env
  this.g=null;this.clients=new Map();this.tokens=new Map();this.timer=null
 }
 cors(){
  return {'Access-Control-Allow-Origin':this.env?.ALLOWED_ORIGIN||'*','Cache-Control':'no-store'}
 }
 startLoop(){
  if(this.timer)return
  this.timer=setInterval(()=>{
   if(!this.clients.size){clearInterval(this.timer);this.timer=null;this.g=null;return}
   const now=Date.now()
   for(const c of [...this.clients.values()])if(now-c.last>18000){try{c.ws?.close()}catch{} this.leave(c)}
   if(this.g){tick(this.g,.08);this.sync()}
  },80)
 }
 sync(){
  if(!this.g)return
  const s=JSON.stringify({g:this.g})
  for(const c of this.clients.values()){
   try{if(c.ws?.readyState===1)c.ws.send(s)}catch{}
  }
 }
 leave(c){
  if(!this.clients.delete(c.id))return
  this.tokens.delete(c.token)
  if(this.g)this.g.players=this.g.players.filter(p=>p.id!==c.id)
  if(!this.clients.size){this.g=null;if(this.timer){clearInterval(this.timer);this.timer=null}}
  else{next(this.g);this.sync()}
 }
 begin(m,ws,code){
  if(m.create){
   if(!this.g)this.g=game(code)
  }
  if(!this.g)return {error:'找不到房間，請核對房間碼'}
  if(this.g.phase!=='lobby')return {error:'隊伍已出發，請等待返回'}
  if(this.clients.size>=4)return {error:'房間已滿，最多 4 人'}
  const id=crypto.randomUUID().slice(0,12),token=crypto.randomUUID()
  const c={id,token,ws,last:Date.now(),move:Date.now(),act:0}
  join(this.g,id,String(m.name||''));c.p=this.g.players.at(-1)
  this.clients.set(id,c);this.tokens.set(token,c)
  this.startLoop()
  return c
 }
 input(c,m){
  const g=this.g,p=c.p,now=Date.now();c.last=now
  if(!g||!p)return
  if(m.leave){this.leave(c);return}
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
   if(m.act&&(m.act?.ping!=null||m.act?.buy||m.act?.decoy||m.act?.accuse!=null||m.act?.seal!=null||m.serial===p.serial)&&now-c.act>200){
    action(g,p,m.act===true?null:m.act);c.act=now
   }
  }
 }
 async fetch(req){
  const url=new URL(req.url),code=req.headers.get('X-Room-Code')||url.searchParams.get('code')||''
  if(url.pathname==='/ws'&&req.headers.get('Upgrade')?.toLowerCase()==='websocket'){
   const pair=new WebSocketPair(),[client,server]=Object.values(pair)
   server.accept()
   let c
   const boot=setTimeout(()=>{if(!c)try{server.close()}catch{}},7000)
   server.addEventListener('message',ev=>{
    try{
     const m=JSON.parse(String(ev.data))
     if(!c){
      if(!m.hello)return server.close()
      c=this.begin(m,server,code)
      if(c.error){server.send(JSON.stringify(c));return server.close()}
      server.send(JSON.stringify({id:c.id,g:this.g}));this.sync()
     }else{this.input(c,m);if(m.act)this.sync()}
    }catch{server.close()}
   })
   server.addEventListener('close',()=>{clearTimeout(boot);if(c)this.leave(c)})
   server.addEventListener('error',()=>{clearTimeout(boot);if(c)this.leave(c)})
   return new Response(null,{status:101,webSocket:client})
  }
  if(url.pathname==='/sync'&&req.method==='POST'){
   try{
    const raw=await req.text()
    if(raw.length>2048)return new Response('too large',{status:413,headers:this.cors()})
    const m=JSON.parse(raw),c=m.hello?this.begin(m,null,code):this.tokens.get(m.token)
    if(!c||c.error)return Response.json({error:c?.error||'房间连接已结束'},{headers:this.cors()})
    if(!m.hello)this.input(c,m)
    return Response.json({g:this.g,id:c.id,token:c.token},{headers:this.cors()})
   }catch{return new Response('bad request',{status:400,headers:this.cors()})}
  }
  return new Response('not found',{status:404,headers:this.cors()})
 }
}
