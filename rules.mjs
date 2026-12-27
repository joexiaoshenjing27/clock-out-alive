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
export const occupied=(g,i)=>g.players.some(p=>Math.abs(p.x-side(i)*gap)<.5&&Math.abs(p.z-roomZ(i))<1.55)
export function game(code=''){return {code,phase:'lobby',round:0,time:0,players:[],tasks:[],found:[],doors:[],eventTime:-30,ghost:{x:0,z:0,hidden:0},pay:0}}
export function join(g,id,name){
 const slot=seats.findIndex((_,k)=>!g.players.some(p=>p.slot===k))
 g.players.push({id,name:name.trim().slice(0,12)||'调查员 0'+(slot+1),slot,x:seats[slot],z:3.25,yaw:0,lit:true,ready:false,count:0,slow:0})
}
export function next(g){
 if(!g.players.length||g.phase==='pay'||!g.players.every(p=>p.ready))return
 if(g.phase==='lobby'){
  g.phase='floor';g.round++;g.time=0;g.found=[];g.tasks=[];g.ghost={x:0,z:-7,hidden:0}
  g.doors=[true,true,false,false,false,false];g.eventTime=-30
  for(let k=0;k<3;k++)g.tasks.push(k*2+Math.floor(Math.random()*2))
  for(const p of g.players)Object.assign(p,{x:seats[p.slot],z:9.4,ready:false,yaw:0,count:0,slow:0})
 }else{g.phase='pay';g.pay=300+g.found.length*60+g.players.length*20}
}
export function action(g,p,intent){
 if(g.phase==='pay'){
  g.phase='lobby';g.tasks=[];g.found=[];g.time=0;g.doors=[]
  for(const q of g.players)Object.assign(q,{ready:false,x:seats[q.slot],z:3.25,yaw:0,count:0,slow:0})
  return
 }
 const i=nearItem(p,g)
 if(i!=null){g.found.push(i);g.eventTime=g.time;p.count++;return}
 const door=nearDoor(p,g)
 if(door!=null){
  if(intent&&intent.index!==door)return
  const open=intent?!!intent.open:!g.doors[door]
  if(open||!occupied(g,door))g.doors[door]=open
  return
 }
 if(inLift(p,g.phase==='floor')&&(g.phase==='lobby'||g.found.length===3)){p.ready=!p.ready;next(g)}
}
export function tick(g,dt){
 if(g.phase!=='floor')return
 g.time+=dt
 const h=g.ghost
 h.x=Math.sin(g.time*1.2)*1.3;h.z=-7*Math.cos(g.time*.44)
 h.hidden=Math.max(0,h.hidden-dt)
 for(const p of g.players){
  p.slow=Math.max(0,p.slow-dt)
  if(h.hidden||Math.abs(p.x)>2.6)continue
  const d=dist(p,h)
  if(p.lit&&d<5&&((p.x-h.x)*Math.sin(p.yaw)+(p.z-h.z)*Math.cos(p.yaw))>.86*d){h.hidden=3.8;continue}
  if(d<1.32){p.slow=2.3;h.hidden=4}
 }
}
