import {guard,nightStep,noise,interact} from './night.mjs'
export const objects=['自響電話','倒走鬧鐘','雪花電視','懸空收音機','發光盆栽','詭異玩偶']
export const seats=[-.65,.65,-1.95,1.95]
export const roomZ=i=>7-Math.floor(i/2)*7
export const side=i=>i%2?1:-1
export const names=['電話總機','鐘錶行','監控室','深夜電台','花房','玩具間']
export const investigations=[
 {verb:'接聽',dur:1.7,icon:'phone'},
 {verb:'撥針',dur:1.7,icon:'clock'},
 {verb:'倒帶',dur:1.9,icon:'tape'},
 {verb:'調頻',dur:1.7,icon:'wave'},
 {verb:'撬盒',dur:1.8,icon:'pry'},
 {verb:'掀查',dur:1.7,icon:'eye'}
]
export const whispers=['聽筒裡，傳來你的腳步聲。','所有指針停在 02:17。','畫面裡，升降機前多了一人。','電台正播報你的尋人啟事。','水珠正往天花板倒流。','窗邊的熊，轉過頭了。']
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
export const pings=['它在我這','快走']
export const shop=[
 {id:'battery',name:'強光電池',cost:200,desc:'定身 2.2s · 冷卻 7s'},
 {id:'shoes',name:'軟底膠鞋',cost:180,desc:'奔跑聲距減半'},
 {id:'decoy',name:'發條聲誘',cost:150,desc:'按 Q 放鬧鐘引開查夜人'}
]
export const archives=[
 '1984.07.14 · 02:17 七樓火警，鐵閘自內反鎖。',
 '1987.07.11 · 老看更陳伯巡樓失蹤，提燈未熄。',
 '1987.07.14 · 日期沒有動過。你仍在那一晚。'
]
const alibis=['通話中斷','鐘停 02:17','監控盲區','電台錄音','鐵窗焊死','衣櫃內鎖']
const signs=['火油殘留','焦黑鎖匙','煙燻指印']
export function makeClues(tasks,culprit){
 const others=tasks.filter(i=>i!==culprit)
 const s=culprit%2?'東側（雙號）':'西側（單號）'
 const sec=['前段','中段','盡頭'][culprit>>1]
 return {
  [tasks[0]]:{kind:'x',room:others[0],tag:'70'+(others[0]+1)+' · '+alibis[others[0]]},
  [tasks[1]]:{kind:'x',room:others[1],tag:'70'+(others[1]+1)+' · '+alibis[others[1]]},
  [tasks[2]]:{kind:'hit',room:culprit,tag:signs[culprit%3]+' · '+sec+' '+s}
 }
}
export function makeEvidence(culprit){
 const others=rooms.filter(i=>i!==culprit)
 for(let k=others.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[others[k],others[j]]=[others[j],others[k]]}
 const ev=rooms.map(()=>({uv:false,emf:1,cold:false}))
 ev[culprit]={uv:true,emf:5,cold:true}
 // Two red-herring rooms with partial/weak signs so players must cross-check all 3 tools!
 ev[others[0]]={uv:true,emf:3,cold:false}
 ev[others[1]]={uv:false,emf:2,cold:true}
 return ev
}
export function titleFor(p){
 if(p.rescues>0)return '守夜人'
 if(p.hides>0)return '門縫生還'
 if(p.stuns>0)return '強光驅影'
 if(p.count>=2)return '現場取證'
 return ''
}
const fresh=()=>({hide:null,held:0,immune:0,rescue:null,help:0,run:false,stepAt:0,serial:0,pingAt:-10,rescues:0,hides:0,stuns:0,hidMark:false,decoy:0})
export function game(code=''){return {code,phase:'lobby',round:0,time:0,players:[],tasks:[],found:[],doors:[],pings:[],gear:[],bank:0,solved:0,culprit:null,clues:{},evidence:[],sealed:null,wrongSeals:[],sealAt:-30,verdict:null,decoy:null,mimic:null,mimicAt:18,mimicCount:0,mimicEvent:-30,eventTime:-30,ghost:guard(),pay:0}}
export function join(g,id,name){
 const slot=seats.findIndex((_,k)=>!g.players.some(p=>p.slot===k))
 g.players.push({id,name:name.trim().slice(0,12)||'看更 0'+(slot+1),slot,x:seats[slot],z:3.25,yaw:0,lit:true,ready:false,count:0,...fresh()})
}
export function next(g){
 if(!g.players.length||g.phase==='pay'||!g.players.every(p=>p.ready))return
 if(g.phase==='lobby'){
  g.phase='floor';g.round++;g.time=0;g.found=[];g.tasks=[];g.pings=[];g.verdict=null;g.sealed=null;g.wrongSeals=[];g.sealAt=-30;g.decoy=null;g.mimic=null;g.mimicAt=18;g.mimicEvent=-30;g.ghost=guard();g.pay=0
  g.doors=[true,true,false,false,false,false];g.eventTime=-30
  for(let k=0;k<3;k++)g.tasks.push(k*2+Math.floor(Math.random()*2))
  g.culprit=g.tasks[Math.floor(Math.random()*3)]
  g.clues=makeClues(g.tasks,g.culprit)
  g.evidence=makeEvidence(g.culprit)
  const hasDecoy=g.gear?.includes('decoy')?1:0
  for(const p of g.players)Object.assign(p,{x:seats[p.slot],z:9.4,ready:false,yaw:0,count:0,...fresh(),decoy:hasDecoy})
 }else{g.phase='pay';g.pay=300+g.found.length*60+g.players.length*20;g.bank=(g.bank||0)+g.pay}
}
export function action(g,p,intent){
 if(g.phase==='pay'){
  if(intent?.accuse!=null){
   if(g.verdict==null&&g.tasks.includes(intent.accuse)){
    const right=intent.accuse===g.culprit
    g.verdict={pick:intent.accuse,right,truth:g.culprit}
    if(right){g.bank=(g.bank||0)+200;g.solved=(g.solved||0)+1}
   }
   return
  }
  g.phase='lobby';g.tasks=[];g.found=[];g.time=0;g.doors=[];g.pings=[];g.gear=[];g.verdict=null;g.culprit=null;g.clues={};g.evidence=[];g.sealed=null;g.wrongSeals=[];g.sealAt=-30;g.decoy=null;g.mimic=null;g.mimicEvent=-30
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
 if(g.phase==='floor'&&intent?.seal!=null){
  const r=Number(intent.seal)
  if(!p.held&&p.hide==null&&g.sealed==null&&Number.isInteger(r)&&r>=0&&r<6&&!g.wrongSeals.includes(r)&&(insideRoom(p,r)||nearDoor(p,g)===r)){
   g.eventTime=g.time;g.sealAt=g.time
   if(r===g.culprit){
    g.sealed=r;g.found=g.tasks.slice();g.verdict={pick:r,right:true,truth:r}
    g.bank=(g.bank||0)+200;g.solved=(g.solved||0)+1;p.count=Math.max(p.count,3)
    if(!occupied(g,r))g.doors[r]=false
    noise(g,p,22)
   }else{
    g.wrongSeals.push(r)
    noise(g,p,22)
   }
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
 if(inLift(p,g.phase==='floor')&&(g.phase==='lobby'||g.found.length===3||g.sealed!=null)){p.ready=!p.ready;next(g)}
}
export function tick(g,dt){
 if(g.phase!=='floor')return
 while(dt>0){
  const step=Math.min(.08,dt);g.time+=step;nightStep(g,step);dt-=step
  if(g.pings?.length)g.pings=g.pings.filter(m=>g.time-m.at<4)
 }
}
