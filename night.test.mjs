import {test} from 'node:test'
import assert from 'node:assert/strict'
import {game,join,next,tick,action,side,roomZ,rooms,walk,pings,titleFor} from './rules.mjs'
import {noise,clearSight,spot,nearHide} from './night.mjs'

function start(n=1){
 const g=game()
 for(let i=0;i<n;i++){join(g,'p'+i,'');g.players[i].ready=true;g.players[i].lit=false}
 next(g);g.time=12
 for(const p of g.players)p.lit=false
 return [g,g.ghost,...g.players]
}
function stand(p,i){Object.assign(p,spot(i),{yaw:i%2?Math.PI:0})}
for(const i of rooms){
 test('70'+(i+1)+' · unseen, occupied, blocked exit, safe exit and witnessed entry',()=>{
  for(let j=0;j<5;j++){
   const [g,h,p,q]=start(2)
   g.doors[i]=true
   stand(p,i);stand(q,i)
   Object.assign(h,{mode:'search',x:0,z:roomZ(i),yaw:0})
   assert.equal(nearHide(p,g),i)
   action(g,p,{hide:i});action(g,q,{hide:i})
   assert.equal(p.hide,i);assert.equal(q.hide,null)
   tick(g,.5)
   Object.assign(h,{x:side(i)*3.72,z:roomZ(i)-side(i)*(1+j*.12),yaw:i%2?0:Math.PI})
   Object.assign(q,{x:0,z:9})
   tick(g,4)
   assert.equal(p.hide,i);assert.equal(p.held,0);assert.notEqual(h.mode,'inspect')
   const actual=g.players
   g.players=[p,...[0,.54,-.42,.93].map(d=>({x:spot(i).x+d*side(i),z:spot(i).z}))]
   action(g,p,{exit:true});assert.equal(p.hide,i);g.players=actual
   action(g,p,{exit:true});assert.equal(p.hide,null);assert.equal(p.lit,false)
   const old={...p};walk(old,0,side(i)*2,true,g.doors)
   assert.ok(Math.abs(old.z-roomZ(i))<1.5)
   stand(p,i);Object.assign(h,{mode:'search',yaw:i%2?0:Math.PI})
   action(g,p,{hide:i});assert.equal(h.mode,'inspect')
   tick(g,1.95);assert.equal(p.held,0)
   tick(g,1.7);assert.ok(p.held>0);assert.equal(p.hide,null)
   tick(g,6);assert.equal(p.held,0);assert.ok(p.immune>0)
  }
 })
}
test('gate blocks light, sight, rescue and walking; guard investigates a sound without using live coordinates',()=>{
 const [g,h,p,q]=start(2)
 Object.assign(h,{x:1.6,z:0,yaw:Math.PI/2})
 Object.assign(p,{x:3.18,z:0,lit:true,yaw:Math.PI/2})
 Object.assign(q,{x:1.9,z:0,held:5})
 assert.ok(!clearSight(g,h,p));action(g,p,{rescue:q.id});assert.equal(p.rescue,null)
 noise(g,p,12);assert.equal(h.mode,'listen')
 p.x=5;assert.equal(h.goal.x,3.18)
 tick(g,1);assert.equal(h.mode,'search');assert.equal(h.cool,0);assert.equal(g.doors[3],false)
 walk(p,-6,0,true,g.doors);assert.ok(p.x>=3.05)
})
test('chase loses sight, spends 2.5 seconds unlocking, gate temporarily cannot be shut',()=>{
 const [g,h,p]=start()
 Object.assign(h,{x:1.7,z:0,yaw:Math.PI/2})
 Object.assign(p,{x:3.6,z:0});g.doors[3]=true
 tick(g,.72);assert.equal(h.mode,'chase')
 action(g,p,{index:3,open:false});p.x=5.2;tick(g,.1)
 assert.equal(h.mode,'lost');assert.equal(h.goal.x,3.6)
 tick(g,2.25);assert.equal(g.doors[3],false)
 tick(g,1);assert.equal(g.doors[3],true)
 p.x=3.8;action(g,p,{index:3,open:false});assert.equal(g.doors[3],true)
})
test('torch stun needs clear sight, respects cooldown',()=>{
 const [g,h,p]=start()
 Object.assign(h,{x:0,z:-3,yaw:0});Object.assign(p,{x:0,z:0,lit:true})
 tick(g,.67);assert.ok(h.stun>1.4);tick(g,1.8);assert.equal(h.stun,0);assert.ok(h.cool>9)
})
test('rescue interruption, recovery, no lost photos; replay clears all timers',()=>{
 const [g,h,p,q]=start(2)
 g.found=g.tasks.slice()
 Object.assign(p,{x:0,z:0,held:6});Object.assign(q,{x:1,z:0})
 action(g,q,{rescue:p.id});tick(g,.71);q.x=2;tick(g,.1)
 assert.equal(q.rescue,null);assert.ok(p.held<5.3)
 q.x=1;action(g,q,{rescue:p.id});tick(g,1.6)
 assert.equal(p.held,0);assert.ok(p.immune>7);assert.equal(g.found.length,3)
 p.z=q.z=9;action(g,p);action(g,q);assert.equal(g.pay,520)
 action(g,p);assert.equal(p.immune,0);assert.equal(g.phase,'lobby');assert.equal(g.found.length,0)
})
test('quick pings broadcast silently, work while hidden/caught, enforce 5s cooldown and expire',()=>{
 const [g,h,p,q]=start(2)
 Object.assign(h,{mode:'patrol',x:0,z:0,yaw:0})
 Object.assign(p,{x:0,z:2,held:5})
 action(g,p,{ping:0})
 assert.equal(g.pings.length,1);assert.equal(g.pings[0].text,pings[0])
 assert.equal(h.mode,'patrol')
 action(g,p,{ping:1})
 assert.equal(g.pings.length,1)
 stand(q,0);g.doors[0]=true;action(g,q,{hide:0})
 action(g,q,{ping:1})
 assert.equal(g.pings.length,2);assert.equal(g.pings[1].text,pings[1])
 tick(g,4.1);assert.equal(g.pings.length,0)
 tick(g,1);action(g,p,{ping:1})
 assert.equal(g.pings.length,1);assert.equal(g.pings[0].text,pings[1])
})
test('settlement titles track rescues, effective hides and stuns without changing payout',()=>{
 const [g,h,p,q,r]=start(3)
 g.doors[0]=true;stand(p,0);Object.assign(h,{mode:'patrol',x:0,z:roomZ(0),yaw:Math.PI})
 action(g,p,{hide:0});tick(g,.5)
 assert.equal(p.hides,1);assert.equal(titleFor(p),'門縫生還')
 Object.assign(q,{x:0,z:0,held:6});Object.assign(r,{x:1,z:0})
 action(g,r,{rescue:q.id});tick(g,1.6)
 assert.equal(r.rescues,1);assert.equal(titleFor(r),'守夜人')
 Object.assign(h,{x:0,z:-3,yaw:0,cool:0,stun:0,mode:'patrol'})
 Object.assign(q,{x:0,z:0,lit:true,yaw:0,held:0,immune:0})
 tick(g,.67);assert.equal(q.stuns,1);assert.equal(titleFor(q),'強光驅影')
 g.found=g.tasks.slice()
 p.hide=null;p.z=q.z=r.z=9;p.x=0;q.x=.6;r.x=-.6
 action(g,p);action(g,q);action(g,r)
 assert.equal(g.pay,540)
 action(g,p)
 assert.equal(g.phase,'lobby');assert.equal(p.hides,0);assert.equal(r.rescues,0);assert.equal(q.stuns,0);assert.equal(g.pings.length,0)
})
test('equipment shop buys battery, shoes and decoy; effects apply on 7F and bank persists across replay',()=>{
 const g=game()
 join(g,'p0','');const p=g.players[0]
 g.bank=600
 action(g,p,{buy:'battery'});action(g,p,{buy:'shoes'});action(g,p,{buy:'decoy'})
 assert.equal(g.bank,70);assert.deepEqual(g.gear,['battery','shoes','decoy'])
 p.ready=true;next(g);g.time=12;p.lit=false
 assert.equal(p.decoy,1)
 // Shoes reduce sprint noise from 5m to 2.5m
 Object.assign(g.ghost,{mode:'patrol',x:0,z:0,yaw:0})
 Object.assign(p,{x:0,z:3.8,run:true,stepAt:0})
 tick(g,.1);assert.equal(g.ghost.mode,'patrol')
 p.run=false
 // Battery extends stun to 2.2s and reduces cooldown to 7s
 Object.assign(g.ghost,{x:0,z:-3,yaw:0,cool:0,stun:0,mode:'patrol'})
 Object.assign(p,{x:0,z:0,lit:true,yaw:0})
 tick(g,.67);assert.ok(g.ghost.stun>2.05);tick(g,2.3);assert.ok(g.ghost.cool>4.5&&g.ghost.cool<=7)
 // Decoy rings after 2.5s and draws guard from 9m away while player slips out of sight
 Object.assign(g.ghost,{mode:'patrol',x:0,z:-7,yaw:Math.PI,stun:0,cool:0,goal:{x:0,z:-7}})
 Object.assign(p,{x:0,z:2,lit:false})
 action(g,p,{decoy:true});assert.equal(p.decoy,0);assert.ok(g.decoy)
 Object.assign(p,{x:-4.5,z:7})
 tick(g,2.6);assert.equal(g.decoy.rang,true);assert.equal(g.ghost.mode,'listen')
 // Settlement credits bank; replay clears gear but keeps bank
 g.found=g.tasks.slice();p.x=0;p.z=9;action(g,p)
 assert.equal(g.pay,500);assert.equal(g.bank,570)
 action(g,p)
 assert.equal(g.phase,'lobby');assert.equal(g.bank,570);assert.equal(g.gear.length,0)
})
test('mimic teammate spawns after 18s and dissolves with noise and event on close approach or light',()=>{
 const [g,h,p]=start(1)
 Object.assign(h,{mode:'patrol',x:0,z:7,yaw:0})
 Object.assign(p,{x:0,z:9,lit:false})
 g.time=18.1;tick(g,.1)
 assert.ok(g.mimic,'mimic should spawn away from player')
 const mx=g.mimic.x,mz=g.mimic.z
 Object.assign(h,{mode:'patrol',x:mx,z:mz+3.5,yaw:0})
 Object.assign(p,{x:mx,z:mz+1.2,lit:false})
 tick(g,.1)
 assert.equal(g.mimic,null);assert.ok(g.mimicEvent>0);assert.equal(h.mode,'listen')
})
test('deduction storyline generates 2 alibis + 1 hit clue, rewards right accusation and preserves solved count',()=>{
 const [g,,p]=start(1)
 assert.equal(g.tasks.length,3)
 assert.ok(g.tasks.includes(g.culprit))
 const clueList=g.tasks.map(i=>g.clues[i])
 assert.equal(clueList.filter(c=>c.kind==='x').length,2)
 assert.equal(clueList.filter(c=>c.kind==='hit').length,1)
 const elim=clueList.filter(c=>c.kind==='x').map(c=>c.room)
 assert.ok(!elim.includes(g.culprit))
 // Extract to pay screen
 g.found=g.tasks.slice();p.x=0;p.z=9;action(g,p)
 assert.equal(g.phase,'pay');assert.equal(g.verdict,null)
 const baseBank=g.bank
 // Correct accusation awards +200 and increments solved
 action(g,p,{accuse:g.culprit})
 assert.equal(g.verdict.right,true);assert.equal(g.verdict.truth,g.culprit)
 assert.equal(g.bank,baseBank+200);assert.equal(g.solved,1)
 // Second accusation in same round is ignored
 action(g,p,{accuse:elim[0]})
 assert.equal(g.verdict.right,true);assert.equal(g.solved,1)
 // Replay resets verdict & clues but preserves solved count
 action(g,p)
 assert.equal(g.phase,'lobby');assert.equal(g.verdict,null);assert.equal(g.solved,1)
 // Round 2: wrong accusation gives no bonus and reveals truth
 p.ready=true;next(g)
 const wrongRoom=g.tasks.find(i=>i!==g.culprit)
 g.found=g.tasks.slice();p.x=0;p.z=9;action(g,p)
 const bankBeforeWrong=g.bank
 action(g,p,{accuse:wrongRoom})
 assert.equal(g.verdict.right,false);assert.equal(g.verdict.truth,g.culprit)
 assert.equal(g.bank,bankBeforeWrong);assert.equal(g.solved,1)
})
test('phasmophobia evidence assigns 3-sign culprit + 2 red herrings; wrong seal alerts guard, right seal unlocks lift',()=>{
 const [g,h,p]=start(1)
 assert.equal(g.evidence.length,6)
 const cEv=g.evidence[g.culprit]
 assert.equal(cEv.uv,true);assert.equal(cEv.emf,5);assert.equal(cEv.cold,true)
 // Only culprit has all 3 signs (UV + EMF-5 + Cold)
 const fullMatches=g.evidence.filter(e=>e.uv&&e.emf===5&&e.cold)
 assert.equal(fullMatches.length,1)
 // Wrong room seal fails, records wrongSeals and draws guard
 const wrongRoom=rooms.find(i=>i!==g.culprit)
 g.doors[wrongRoom]=true
 Object.assign(p,{x:side(wrongRoom)*4.2,z:roomZ(wrongRoom)})
 Object.assign(h,{mode:'patrol',x:0,z:roomZ(wrongRoom),yaw:0})
 action(g,p,{seal:wrongRoom})
 assert.equal(g.sealed,null);assert.ok(g.wrongSeals.includes(wrongRoom));assert.equal(h.mode,'listen')
 // Correct room seal locks room, awards +200, increments solved, and unlocks lift extraction
 g.doors[g.culprit]=true
 Object.assign(p,{x:side(g.culprit)*4.2,z:roomZ(g.culprit)})
 const bankBefore=g.bank
 action(g,p,{seal:g.culprit})
 assert.equal(g.sealed,g.culprit);assert.equal(g.verdict?.right,true)
 assert.equal(g.bank,bankBefore+200);assert.equal(g.solved,1)
 p.x=0;p.z=9;action(g,p)
 assert.equal(g.phase,'pay')
})
test('cloudflare worker modules import cleanly',async()=>{
 const mod=await import('./worker/index.mjs')
 assert.equal(typeof mod.default?.fetch,'function')
 assert.equal(typeof mod.RoomDO,'function')
})
