import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {WebSocket} from 'ws'
import {roomZ,side,target,pings} from './rules.mjs'
import {spot} from './night.mjs'

const PORT=18765
const URL=`ws://127.0.0.1:${PORT}/ws`

function startServer(){
 return new Promise((resolve,reject)=>{
  const proc=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(PORT)},stdio:'pipe'})
  const deadline=Date.now()+6000
  const poll=async()=>{
   while(Date.now()<deadline){
    try{
     const r=await fetch(`http://127.0.0.1:${PORT}/ping`)
     if(r.ok)return resolve(proc)
    }catch{}
    await new Promise(r=>setTimeout(r,60))
   }
   proc.kill();reject(new Error('server failed to start'))
  }
  proc.once('error',reject)
  poll()
 })
}

class Client{
 constructor(ws,rtt=0){
  this.ws=ws;this.rtt=rtt;this.id=null;this.g=null;this.error=null;this.waiters=[]
  ws.on('message',raw=>{
   const deliver=()=>{
    const m=JSON.parse(raw.toString())
    if(m.error)this.error=m.error
    if(m.id)this.id=m.id
    if(m.g)this.g=m.g
    const pending=this.waiters.splice(0)
    for(const fn of pending)fn(m)
   }
   if(this.rtt>0)setTimeout(deliver,this.rtt/2)
   else deliver()
  })
 }
 get me(){return this.g?.players.find(p=>p.id===this.id)}
 send(obj){
  const raw=JSON.stringify(obj)
  if(this.rtt>0)setTimeout(()=>{if(this.ws.readyState===1)this.ws.send(raw)},this.rtt/2)
  else if(this.ws.readyState===1)this.ws.send(raw)
 }
 waitFor(pred,label='condition',timeout=9000){
  if(this.g&&pred(this.g,this.me))return Promise.resolve(this.g)
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(new Error('timeout waiting for '+label)),timeout)
   const check=()=>{
    if(this.g&&pred(this.g,this.me)){clearTimeout(timer);resolve(this.g)}
    else this.waiters.push(check)
   }
   this.waiters.push(check)
  })
 }
 pose(x,z,yaw=0,act=false){
  const m=this.me
  if(!m||!this.g)return
  this.send({x,z,yaw,lit:false,phase:this.g.phase,round:this.g.round,act,run:false,serial:m.serial})
 }
 async moveTo(x,z,yaw=0){
  for(let k=0;k<90;k++){
   const m=this.me
   if(!m)return
   if(m.held>0){await new Promise(r=>setTimeout(r,200));this.pose(m.x,m.z,yaw,false);continue}
   if(Math.hypot(m.x-x,m.z-z)<.18){this.pose(x,z,yaw,false);return}
   this.pose(x,z,yaw,false)
   await new Promise(r=>setTimeout(r,55))
  }
  this.pose(x,z,yaw,false)
 }
 close(){this.ws.close()}
}

function connect(hello,rtt=0){
 return new Promise((resolve,reject)=>{
  const ws=new WebSocket(URL)
  const c=new Client(ws,rtt)
  ws.once('open',()=>ws.send(JSON.stringify({hello:true,...hello})))
  ws.once('error',reject)
  c.waiters.push(()=>resolve(c))
 })
}

const sleep=ms=>new Promise(r=>setTimeout(r,ms))

test('multiplayer v0.3 · 150ms RTT hide contention (20x), disconnect release, and 4-player 3-round endurance',async()=>{
 const proc=await startServer()
 const heartbeats=[]
 const keepAlive=list=>{
  const t=setInterval(()=>{for(const c of list)if(c.ws.readyState===1&&c.me)c.pose(c.me.x,c.me.z,0,false)},2500)
  heartbeats.push(t);return t
 }
 try{
  // 1) 20x simultaneous hideout contention under simulated 150ms RTT latency + disconnect release
  const a=await connect({create:true,name:'甲'},150)
  assert.ok(a.g?.code)
  const b=await connect({create:false,code:a.g.code,name:'乙'},150)
  assert.equal(b.g.players.length,2)
  await Promise.all([a.moveTo(0,-3.5,0),b.moveTo(.6,-3.5,0)])
  await sleep(240)
  a.pose(0,-3.5,0,true);b.pose(.6,-3.5,0,true)
  await Promise.all([a.waitFor(g=>g.phase==='floor','floor start'),b.waitFor(g=>g.phase==='floor','floor start')])

  // Walk both players into 701 and close gate 0 so patrol stays outside during 20x contention
  const h0=spot(0)
  const enterRoom=async(c)=>{
   await c.moveTo(0,roomZ(0),0)
   await c.moveTo(side(0)*3.4,roomZ(0),0)
  }
  await Promise.all([enterRoom(a),enterRoom(b)])
  await sleep(240)
  a.pose(side(0)*3.4,roomZ(0),0,{index:0,open:false})
  await Promise.all([a.waitFor(g=>g.doors[0]===false,'close door 0'),b.waitFor(g=>g.doors[0]===false,'close door 0')])
  await Promise.all([a.moveTo(h0.x,h0.z,0),b.moveTo(h0.x,h0.z,0)])
  await sleep(240)

  for(let trial=0;trial<20;trial++){
   a.pose(h0.x,h0.z,0,{hide:0})
   b.pose(h0.x,h0.z,0,{hide:0})
   await sleep(360)
   const hiders=a.g.players.filter(p=>p.hide===0)
   assert.equal(hiders.length,1,`trial ${trial+1}: expected exactly 1 occupant`)
   assert.equal(a.g.found.length,0,`trial ${trial+1}: no accidental photo`)
   assert.equal(a.g.doors[0],false,`trial ${trial+1}: no accidental door toggle`)
   const winner=hiders[0].id===a.id?a:b
   await sleep(420)
   winner.pose(h0.x,h0.z,0,{exit:true})
   await Promise.all([
    a.waitFor(g=>g.players.every(p=>p.hide===null),`trial ${trial+1} exit`),
    b.waitFor(g=>g.players.every(p=>p.hide===null),`trial ${trial+1} exit`)
   ])
   await sleep(240)
  }

  // Disconnect while hiding frees occupancy for teammate
  a.pose(h0.x,h0.z,0,{hide:0})
  await b.waitFor(g=>g.players.some(p=>p.id===a.id&&p.hide===0),'a hides before disconnect')
  a.close()
  await b.waitFor(g=>g.players.length===1,'a disconnected')
  await sleep(240)
  b.pose(h0.x,h0.z,0,{hide:0})
  await b.waitFor((g,me)=>me.hide===0,'b takes freed hideout')
  b.close()

  // 2) 4-player 3-consecutive-rounds endurance + 5th player rejection + quick pings
  const p1=await connect({create:true,name:'队员1'})
  const code=p1.g.code
  const p2=await connect({create:false,code,name:'队员2'})
  const p3=await connect({create:false,code,name:'队员3'})
  const p4=await connect({create:false,code,name:'队员4'})
  const squad=[p1,p2,p3,p4]
  const hb=keepAlive(squad)
  await Promise.all(squad.map(c=>c.waitFor(g=>g.players.length===4,'4 players joined')))
  const p5=await connect({create:false,code,name:'队员5'})
  assert.match(p5.error||'',/已滿/)
  p5.close()

  for(let round=1;round<=3;round++){
   await Promise.all(squad.map((c,idx)=>c.moveTo(-.9+idx*.6,-3.5,0)))
   await sleep(240)
   for(const c of squad)c.pose(c.me.x,-3.5,0,true)
   await Promise.all(squad.map(c=>c.waitFor(g=>g.phase==='floor'&&g.round===round,`round ${round} floor`)))
   assert.equal(p1.g.found.length,0)
   assert.equal(p1.g.pings.length,0)
   assert.ok(p1.g.players.every(p=>p.hide===null&&p.held===0&&p.immune===0))

   // Broadcast quick ping and verify all 4 receive it
   await sleep(240)
   p1.pose(p1.me.x,p1.me.z,0,{ping:0})
   await Promise.all(squad.map(c=>c.waitFor(g=>g.pings.some(m=>m.text===pings[0]),`round ${round} ping`)))

   // Investigate all 3 tasks split across p1, p2, p3
   const tasks=p1.g.tasks.slice()
   for(let k=0;k<3;k++){
    const idx=tasks[k],actor=squad[k],tz=roomZ(idx),s=side(idx),t=target(idx)
    await actor.moveTo(0,tz,0)
    await actor.moveTo(s*1.9,tz,0)
    if(!actor.g.doors[idx]){
     await sleep(240)
     actor.pose(s*1.9,tz,0,{index:idx,open:true})
     await actor.waitFor(g=>g.doors[idx]===true,`round ${round} open door ${idx}`)
    }
    await actor.moveTo(s*4.8,tz,0)
    await actor.moveTo(t.x-s*1.1,t.z,0)
    await sleep(240)
    actor.pose(actor.me.x,actor.me.z,0,{photo:idx})
    await Promise.all(squad.map(c=>c.waitFor(g=>g.found.includes(idx),`round ${round} photo ${idx}`)))
    await actor.moveTo(s*4.8,tz,0)
    await actor.moveTo(0,tz,0)
   }

   // All 4 return to lift and settle
   await Promise.all(squad.map((c,idx)=>c.moveTo(-.9+idx*.6,9.2,0)))
   await sleep(240)
   for(const c of squad)c.pose(c.me.x,9.2,0,true)
   await Promise.all(squad.map(c=>c.waitFor(g=>g.phase==='pay',`round ${round} pay`)))
   for(const c of squad){
    assert.equal(c.g.pay,560,`round ${round}: 4-player payout should be 560`)
    assert.equal(c.g.found.length,3,`round ${round}: all 3 photos preserved`)
   }

   // Replay back to lobby
   await sleep(240)
   p1.pose(p1.me.x,p1.me.z,0,true)
   await Promise.all(squad.map(c=>c.waitFor(g=>g.phase==='lobby',`round ${round} replay`)))
   assert.equal(p1.g.found.length,0)
   assert.equal(p1.g.pings.length,0)
  }

  clearInterval(hb)
  for(const c of squad)c.close()
 }finally{
  for(const t of heartbeats)clearInterval(t)
  proc.kill()
 }
})
