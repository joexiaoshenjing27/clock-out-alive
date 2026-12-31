import {flat,rooms,roomZ,side,dist,inLift,insideRoom} from './rules.mjs'

export const shelters=['檔案櫃','落地鐘','監控台下','隔音間','工具間','玩具衣櫃']
export const spot=i=>({x:side(i)*3.72,z:roomZ(i)+side(i)*1.28})
const point=p=>({x:p.x,z:p.z})
const room=p=>rooms.find(i=>insideRoom(p,i))
const locked=i=>[2.65*side(i),roomZ(i),.18,2.4]
const facing=(p,q)=>((p.x-q.x)*Math.sin(p.yaw)+(p.z-q.z)*Math.cos(p.yaw))/Math.max(.001,dist(p,q))
export const guard=()=>({x:0,z:-7,yaw:0,mode:'patrol',goal:{x:0,z:6},route:0,
 target:null,age:0,stun:0,cool:0,beam:0,focus:0,grab:0,check:0,lock:null,
 unlock:0,relock:null,until:0,heard:0,volume:0,alert:null})

// Segment against a rectangle, enlarged for a walking body but not for sight.
function crosses(a,b,[x,z,w,d],radius=0){
 let lo=0,hi=1
 for(const [start,delta,m,r] of [[a.x,b.x-a.x,x,w/2+radius],[a.z,b.z-a.z,z,d/2+radius]]){
  if(Math.abs(delta)<1e-7){if(Math.abs(start-m)>r)return false;continue}
  const u=(m-r-start)/delta,v=(m+r-start)/delta
  lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))
  if(lo>hi)return false
 }
 return true
}
export function clearSight(g,a,b){
 return !flat.some(r=>(r[2]===.18||r[2]===6||r[2]===1.33||r[2]===3.3)&&crosses(a,b,r))&&
  !rooms.some(i=>!g.doors[i]&&crosses(a,b,locked(i)))
}
const free=(a,b)=>!flat.some(r=>crosses(a,b,r,.272))
let nodes,links
function navigation(){
 nodes=[]
 for(const i of rooms){
  for(const [x,z] of [[1.9,0],[3.42,0],[4.95,0],[5.5,1.55],[5.5,-1.55],[7.67,1.56],[7.67,-1.56],[7.74,0],[4.1,-1.65],[3.72,1.28]]){
   const p={x:x*side(i),z:roomZ(i)+z*side(i)}
   if(free(p,p))nodes.push(p)
  }
 }
 links=nodes.map(a=>nodes.flatMap((b,i)=>a!==b&&free(a,b)?[[i,dist(a,b)]]:[]))
}
// Path geometry is static. Closed gates are handled as actions along the route.
function path(a,b){
 if(free(a,b))return [point(b)]
 if(!nodes)navigation()
 const done=new Set(),cost=nodes.map(n=>free(n,a)?dist(n,a):Infinity),prev=[]
 let best=Infinity,end=-1
 while(done.size<nodes.length){
  let k=-1
  for(let i=0;i<nodes.length;i++)if(!done.has(i)&&cost[i]<best&&(k<0||cost[i]<cost[k]))k=i
  if(k<0)break
  done.add(k)
  const n=nodes[k],len=cost[k]+dist(n,b)
  if(len<best&&free(n,b)){best=len;end=k}
  for(const [j,d] of links[k])if(cost[j]>cost[k]+d){cost[j]=cost[k]+d;prev[j]=k}
 }
 if(end<0)return []
 const route=[point(b)]
 for(let i=end;i!=null;i=prev[i])route.unshift(nodes[i])
 return route
}
const routes=new WeakMap()
function enter(h,mode,goal,who=null){
 Object.assign(h,{mode,goal:point(goal),target:who,age:0,grab:0,check:0,focus:0,alert:null,lock:null,unlock:0})
 routes.delete(h)
}
function retreat(h){enter(h,'leave',{x:0,z:h.z>0?-7:6})}
function search(h){enter(h,'search',h)}
function patrol(g){
 const h=g.ghost
 const list=[[0,0],[0,-7],[-4.8,-7],[0,0],[4.8,0],[0,7],[-4.8,7],[0,0],[-4.8,0],[0,-7],[4.8,-7],[0,7],[4.8,7]]
 for(let n=0;n<list.length;n++){
  const [x,z]=list[h.route++%list.length],goal={x,z},i=room(goal)
  if((i==null||g.doors[i])&&dist(goal,h)>1){enter(h,'patrol',goal);return}
 }
}
export function noise(g,p,volume){
 const h=g.ghost
 if(g.time<10||['chase','inspect','leave'].includes(h.mode)||dist(h,p)>volume||p.hide!=null||p.held)return
 if(h.mode==='listen'&&g.time-h.heard<3&&volume<h.volume)return
 let a=h,len=0
 const way=path(h,p)
 if(!way.length)return
 const shut=new Set()
 for(const b of way){
  len+=dist(a,b)
  for(const i of rooms)if(!g.doors[i]&&crosses(a,b,locked(i)))shut.add(i)
  a=b
 }
 if(len+shut.size*3>volume)return
 h.heard=g.time;h.volume=volume;enter(h,'listen',p)
 h.yaw=Math.atan2(p.x-h.x,p.z-h.z)
}
function advance(g,h,dt,speed){
 let way=routes.get(h)
 if(!way||!way.length||dist(way.at(-1),h.goal)>.42){
  way=path(h,h.goal);routes.set(h,way)
 }
 while(way.length&&dist(way[0],h)<.12)way.shift()
 if(!way.length)return true
 const q=way[0],d=dist(h,q)
 h.yaw=Math.atan2(q.x-h.x,q.z-h.z)
 const door=rooms.find(i=>!g.doors[i]&&crosses(h,q,locked(i),.28)&&Math.abs(h.x-2.65*side(i))<.8)
 if(door!=null){
  if(!['chase','lost','inspect','leave'].includes(h.mode)&&room(h)==null)return true
  if(h.lock!==door){h.lock=door;h.unlock=2.5}
  h.unlock-=dt
  if(h.unlock<=0){g.doors[door]=true;h.relock=door;h.until=g.time+3;h.lock=null}
  return false
 }
 h.lock=null
 const l=Math.min(1,speed*dt/d)
 h.x+=(q.x-h.x)*l;h.z+=(q.z-h.z)*l
 return false
}
const safe=p=>p.held>0||p.immune>0||inLift(p,true)
const sees=(g,p)=>{
 const h=g.ghost,d=dist(p,h)
 return !safe(p)&&d<9&&(d<.72||((p.x-h.x)*Math.sin(h.yaw)+(p.z-h.z)*Math.cos(h.yaw))>.6428*d)&&clearSight(g,h,p)
}
export function nearHide(p,g){
 const i=room(p)
 if(i==null)return
 const q=spot(i);q.z+=side(i)*.51
 if(dist(p,q)<1.23&&facing(p,q)>.44&&clearSight(g,p,spot(i)))return i
}
export const rescueTarget=(g,p)=>g.players.find(q=>q!==p&&q.held>0&&dist(q,p)<1.5&&clearSight(g,p,q))
export function exitSpot(g,p){
 const v=spot(p.hide)
 for(const k of [0,.54,-.42,.93]){
  const a={x:v.x+k*side(p.hide),z:v.z}
  if(free(a,a)&&dist(a,g.ghost)>.55&&!g.players.some(q=>q!==p&&q.hide==null&&dist(q,a)<.45))return a
 }
}
function recover(p){Object.assign(p,{held:0,immune:8,serial:p.serial+1})}
function catchPlayer(h,p){
 if(p.hide!=null)Object.assign(p,spot(p.hide))
 Object.assign(p,{held:6,hide:null,ready:false,lit:false,run:false,rescue:null,serial:p.serial+1})
 retreat(h)
}
export function interact(g,p,act){
 const h=g.ghost
 if(p.held)return true
 if(p.hide!=null){
  if(act?.exit&&g.time>=p.entered+.35){
   const out=exitSpot(g,p)
   if(out){
    Object.assign(p,out,{hide:null,hidMark:false,serial:p.serial+1})
    if(h.mode==='inspect'&&h.target===p.id)enter(h,'lost',out)
   }
  }
  return true
 }
 if(act?.hide!=null){
  const i=nearHide(p,g)
  if(i!=null&&act.hide===i&&!g.players.some(q=>q.hide===i)){
   const seen=g.time>=10&&h.mode!=='leave'&&!h.stun&&sees(g,p)
   Object.assign(p,{hide:i,entered:g.time,hidMark:false,lit:false,ready:false,run:false,rescue:null,serial:p.serial+1})
   if(seen)enter(h,'inspect',spot(i),p.id)
  }
  return true
 }
 if(act?.rescue){
  const q=rescueTarget(g,p)
  if(q&&q.id===act.rescue){p.rescue=q.id;p.help=0}
  return true
 }
 return !!act?.exit
}
export function nightStep(g,dt){
 const h=g.ghost
 h.age+=dt
 const stepVol=g.gear?.includes('shoes')?2.5:5
 const hasBattery=!!g.gear?.includes('battery')
 for(const p of g.players){
  p.immune=Math.max(0,p.immune-dt)
  if(p.held>0&&(p.held-=dt)<=0)recover(p)
  if(p.rescue){
   const q=g.players.find(q=>q.id===p.rescue)
   if(!q?.held||dist(q,p)>1.5||!clearSight(g,p,q)||p.held||p.hide!=null)p.rescue=null
   else if((p.help+=dt)>=1.5){recover(q);p.rescue=null;p.rescues=(p.rescues||0)+1}
  }
  if(p.hide!=null&&!p.hidMark&&g.time>=10&&dist(p,h)<7&&(h.mode!=='inspect'||h.target!==p.id)){
   p.hidMark=true;p.hides=(p.hides||0)+1
  }
  if(p.run&&g.time>=p.stepAt){noise(g,p,stepVol);p.stepAt=g.time+.8}
 }
 if(g.decoy){
  if(!g.decoy.rang&&g.time>=g.decoy.at){g.decoy.rang=true;noise(g,g.decoy,12)}
  else if(g.time>=g.decoy.at+2.2)g.decoy=null
 }
 if(g.time>=10){
  if(!g.mimic&&g.time>=(g.mimicAt??18)&&g.found.length<3){
   const spots=[[0,-7],[0,0],[0,7],[-1.5,-3.5],[1.5,3.5]]
   const pick=spots.find(([x,z])=>g.players.every(p=>dist(p,{x,z})>5.5)&&dist(h,{x,z})>2.5)
   if(pick){
    const near=g.players[0]||{x:0,z:9}
    g.mimic={x:pick[0],z:pick[1],yaw:Math.atan2(near.x-pick[0],near.z-pick[1]),slot:(g.mimicCount||0)%4,until:g.time+16,seen:0}
    g.mimicCount=(g.mimicCount||0)+1;g.mimicAt=g.time+28
   }
  }else if(g.mimic){
   const m=g.mimic
   const close=g.players.some(p=>!p.held&&p.hide==null&&dist(p,m)<2.3&&clearSight(g,p,m))
   const litMimic=g.players.some(p=>p.lit&&!p.held&&p.hide==null&&dist(p,m)<7.5&&facing(p,m)>.88&&clearSight(g,p,m))
   m.seen=litMimic?m.seen+dt:0
   if(close||m.seen>=.35){noise(g,m,8);g.mimic=null;g.mimicEvent=g.time}
   else if(g.time>=m.until)g.mimic=null
  }
 }
 h.cool=Math.max(0,h.cool-dt)
 if(h.stun>0){h.stun=Math.max(0,h.stun-dt);return}
 if(h.mode==='leave'){
  if(h.age>=6)patrol(g)
  else advance(g,h,dt,2.25)
  return
 }
 if(g.time>=10){
  const flasher=!h.cool&&g.players.find(p=>p.lit&&!safe(p)&&p.hide==null&&dist(p,h)<5&&facing(p,h)>.91&&clearSight(g,p,h))
  h.beam=flasher?h.beam+dt:0
  if(h.beam>=.6){h.stun=hasBattery?2.2:1.5;h.cool=hasBattery?7:12;h.beam=0;h.grab=0;if(flasher)flasher.stuns=(flasher.stuns||0)+1;return}
  const target=g.players.find(p=>p.id===h.target)
  if(h.mode==='inspect'){
   if(!target||target.hide==null){search(h);return}
   if(advance(g,h,dt,3.35)){
    if(dist(h,h.goal)>.34||!clearSight(g,h,h.goal)){search(h);return}
    if((h.check+=dt)>=2)catchPlayer(h,target)
   }
   return
  }
  const entering=g.players.find(p=>p.hide!=null&&g.time-p.entered<.35&&sees(g,p))
  if(entering){enter(h,'inspect',spot(entering.hide),entering.id);return}
  if(h.mode==='chase'){
   if(h.age>=12){retreat(h);return}
   if(!target||safe(target)){retreat(h);return}
   if(target.hide!=null||!sees(g,target)){enter(h,'lost',h.goal);return}
   h.goal=point(target)
   if(h.age<1)return
   const near=dist(h,target)<1
   h.grab=near?h.grab+dt:0
   if(h.grab>=.35){catchPlayer(h,target);return}
   if(!near)advance(g,h,dt,4.2)
   return
  }
  const seen=g.players.filter(p=>p.hide==null&&sees(g,p)).sort((a,b)=>dist(a,h)-dist(b,h))[0]
  if(seen){
   h.focus=h.alert===seen.id?h.focus+dt:dt;h.alert=seen.id
   if(h.focus>=.6)enter(h,'chase',seen,seen.id)
   return
  }
  h.alert=null;h.focus=0
 }
 if(h.mode==='search'){
  h.yaw+=dt*1.18
  if(h.age>=6)retreat(h)
 }else if(advance(g,h,dt,h.mode==='patrol'?1.6:2.7)||h.age>16){
  if(h.mode==='patrol')patrol(g)
  else search(h)
 }
}
