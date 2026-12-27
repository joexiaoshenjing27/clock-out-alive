import {guard,nightStep,noise,interact} from './night.mjs'
export const objects=['自己响的电话','倒走的闹钟','收不到台的电视机','悬空的收音机','会发光的盆栽','没人抱的玩偶']
export const seats=[-.65,.65,-1.95,1.95]
export const roomZ=i=>7-Math.floor(i/2)*7
export const side=i=>i%2?1:-1
export const names=['电话值班室','钟表铺','监控室','深夜电台','花房','玩具间']
export const whispers=['听筒里传来了你刚才的脚步声。','所有指针都停在了两点十七分。','画面里，电梯前还站着一个人。','电台正在重播你明天的寻人启事。','叶子上的水珠正往天花板上落。','刚刚坐在窗边的熊，换了个方向。']
export const tableX=[-.57,.24,.55,-.45,.42,-.36]
export const target=i=>({x:side(i)*6.65,z:roomZ(i)+side(i)*tableX[i]})
export const rooms=Array.from({length:6},(_,i)=>i)
export const gap=2.65
export function insideRoom(p,i){
 return p.x*side(i)>gap && Math.abs(p.z-roomZ(i))<3.5
}
export const office=[[-4,-2.7,3.5,1.1],[4.75,1.7,1.3,3.9],[3.25,1.65,1,2.2],[-6,2,1.3,3],[5.75,-3.9,1.5,1.3]]
export const flat=[]
for(const i of rooms){
 const s=side(i),z=roomZ(i)
 for(const d of [-1,1])flat.push([s*gap,z+d*2.35,.18,2.3])
 if(i>1)flat.push([s*5.65,z+3.5,6,.2])
 flat.push([s*6.65,target(i).z,1.1,1.55],[s*6.5,z-s*2.68,3.3,1.22],[s*6.13,z+s*2.78,3.1,1.08])
 flat.push([s*3.72,z+s*2.49,1.33,1.41])
}
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function walk(p,dx,dz,floor,doors){
 const list=floor?flat:office,edge=floor?[8.65,10.5]:[7,5],r=.3
 const barred=(x,z)=>floor&&doors&&rooms.some(i=>!doors[i]&&Math.abs(x-side(i)*gap)<.4&&Math.abs(z-roomZ(i))<1.5)
 for(let k=0,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.18));k<n;k++){
  let x=clamp(p.x+dx/n,r-edge[0],edge[0]-r),z=clamp(p.z+dz/n,r-edge[1],edge[1]-r)
  if(!barred(x,p.z)&&!list.some(([a,b,w,h])=>Math.abs(x-a)<w/2+r&&Math.abs(p.z-b)<h/2+r))p.x=x
  if(!barred(p.x,z)&&!list.some(([a,b,w,h])=>Math.abs(p.x-a)<w/2+r&&Math.abs(z-b)<h/2+r))p.z=z
 }
}
export const inLift=(p,floor)=>Math.abs(p.x)<2.1&&(floor?p.z>8.35:p.z< -2.85)
export const nearItem=(p,g)=>g.tasks.find(i=>!g.found.includes(i)&&insideRoom(p,i)&&dist(p,target(i))<2.45)
export const nearDoor=(p,g)=>g.phase==='floor'?rooms.find(i=>Math.abs(p.x-side(i)*gap)<1.45&&Math.abs(p.z-roomZ(i))<1.38):undefined
export const occupied=(g,i)=>[...g.players,g.ghost].some(p=>Math.abs(p.x-side(i)*gap)<.5&&Math.abs(p.z-roomZ(i))<1.55)
export const pings=['它在我这','快走']
export const shop=[
 {id:'battery',name:'强光电池',cost:200,desc:'下局手电定身延至 2.2 秒，冷却降至 7 秒'},
 {id:'shoes',name:'软底胶鞋',cost:180,desc:'下局冲刺脚步声范围降至 2.5 米'},
 {id:'decoy',name:'发条声诱',cost:150,desc:'七楼按 Q 放置闹钟，2.5 秒后响铃引开查夜人'}
]
export function titleFor(p){
 if(p.rescues>0)return '临时保安'
 if(p.hides>0)return '柜中常客'
 if(p.stuns>0)return '强光卫士'
 if(p.count>=2)return '金牌摄影'
 return ''
}
const fresh=()=>({hide:null,held:0,immune:0,rescue:null,help:0,run:false,stepAt:0,serial:0,pingAt:-10,rescues:0,hides:0,stuns:0,hidMark:false,decoy:0})
export function game(code=''){return {code,phase:'lobby',round:0,time:0,players:[],tasks:[],found:[],doors:[],pings:[],gear:[],bank:0,decoy:null,mimic:null,mimicAt:18,mimicCount:0,mimicEvent:-30,eventTime:-30,ghost:guard(),pay:0}}
export function join(g,id,name){
 const slot=seats.findIndex((_,k)=>!g.players.some(p=>p.slot===k))
 g.players.push({id,name:name.trim().slice(0,12)||'调查员 0'+(slot+1),slot,x:seats[slot],z:3.25,yaw:0,lit:true,ready:false,count:0,...fresh()})
}
export function next(g){
 if(!g.players.length||g.phase==='pay'||!g.players.every(p=>p.ready))return
 if(g.phase==='lobby'){
  g.phase='floor';g.round++;g.time=0;g.found=[];g.tasks=[];g.pings=[];g.decoy=null;g.mimic=null;g.mimicAt=18;g.mimicEvent=-30;g.ghost=guard();g.pay=0
  g.doors=[true,true,false,false,false,false];g.eventTime=-30
  for(let k=0;k<3;k++)g.tasks.push(k*2+Math.floor(Math.random()*2))
  const hasDecoy=g.gear?.includes('decoy')?1:0
  for(const p of g.players)Object.assign(p,{x:seats[p.slot],z:9.4,ready:false,yaw:0,count:0,...fresh(),decoy:hasDecoy})
 }else{g.phase='pay';g.pay=300+g.found.length*60+g.players.length*20;g.bank=(g.bank||0)+g.pay}
}
export function action(g,p,intent){
 if(g.phase==='pay'){
  g.phase='lobby';g.tasks=[];g.found=[];g.time=0;g.doors=[];g.pings=[];g.gear=[];g.decoy=null;g.mimic=null;g.mimicEvent=-30
  g.ghost=guard()
  for(const q of g.players)Object.assign(q,{ready:false,x:seats[q.slot],z:3.25,yaw:0,count:0,...fresh()})
  return
 }
 if(g.phase==='lobby'&&intent?.buy){
  const item=shop.find(x=>x.id===intent.buy)
  if(item&&!g.gear.includes(item.id)&&g.bank>=item.cost){g.bank-=item.cost;g.gear.push(item.id)}
  return
 }
 if(g.phase==='floor'&&intent?.ping!=null){
  const idx=Number(intent.ping)
  if(Number.isInteger(idx)&&idx>=0&&idx<pings.length&&g.time-p.pingAt>=5){
   p.pingAt=g.time
   g.pings.push({id:p.id,name:p.name,text:pings[idx],at:g.time})
   if(g.pings.length>4)g.pings.shift()
  }
  return
 }
 if(g.phase==='floor'&&intent?.decoy){
  if(!p.held&&p.hide==null&&p.decoy>0&&!g.decoy){
   p.decoy--
   g.decoy={x:p.x,z:p.z,at:g.time+2.5,rang:false}
  }
  return
 }
 if(g.phase==='floor'&&interact(g,p,intent))return
 const i=nearItem(p,g)
 if(i!=null){if(intent&&intent.photo!==i)return;g.found.push(i);g.eventTime=g.time;p.count++;noise(g,p,12);return}
 if(intent?.photo!=null)return
 const door=nearDoor(p,g)
 if(door!=null){
  if(intent&&intent.index!==door)return
  const open=intent?!!intent.open:!g.doors[door]
  if(!open&&g.ghost.relock===door&&g.ghost.until>g.time)return
  if(open!==g.doors[door]&&(open||!occupied(g,door))){g.doors[door]=open;noise(g,p,8)}
  return
 }
 if(inLift(p,g.phase==='floor')&&(g.phase==='lobby'||g.found.length===3)){p.ready=!p.ready;next(g)}
}
export function tick(g,dt){
 if(g.phase!=='floor')return
 while(dt>0){
  const step=Math.min(.08,dt);g.time+=step;nightStep(g,step);dt-=step
  if(g.pings?.length)g.pings=g.pings.filter(m=>g.time-m.at<4)
 }
}
