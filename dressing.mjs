import * as T from 'three'
import {roomZ,side,tableX,rooms,names,clamp} from './rules.mjs'
import {shelters} from './night.mjs'

// Local space in each flat: doorway at (0,0), window at (0,-6).
export function furnish(o,{box,sheet,group,texture,sign,stencil,batch}){
 const cyan='#597d7a',cream='#9c8867',red='#8f271e',ink=0x11161b,brass=0x78562d,oak=0x4a2f1f
 const accents=['#9c6334','#4d7a80','#4c7d65','#8f3328','#3f6e55','#8f5e3e']
 const slitIcon=new T.MeshLambertMaterial({map:texture(96,48,(c,w,h)=>{
  c.fillStyle='#14191c';c.fillRect(0,0,w,h)
  c.strokeStyle='#4a575c';c.lineWidth=2;c.strokeRect(3,3,w-6,h-6)
  c.fillStyle='#080b0e';for(let y=10;y<=34;y+=8)c.fillRect(12,y,w-24,4)
  c.fillStyle='#6c8c86';c.beginPath();c.arc(w/2,h/2,4.5,0,Math.PI*2);c.fill()
  for(let i=0;i<90;i++){c.fillStyle='#00000044';c.fillRect(Math.random()*w,Math.random()*h,2,2)}
 })})
 const cast=texture(128,128,(c,w,h)=>{
  let g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffffff55');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 function pool(root,x,y,z,w,h,color,power,rot=0){
  let m=new T.MeshBasicMaterial({color,map:cast,transparent:true,opacity:power*.68,depthWrite:false,blending:T.AdditiveBlending})
  const p=sheet(root,x,y,z,w,h,m,rot);return p
 }
 function dust(root,x,y,z,w,h,ry,count){
  let a=group(root,x,y,z);a.rotation.y=ry
  const map=texture(128,128,c=>{
   for(let i=0;i<count;i++){c.fillStyle=i%4?'#6a889140':'#9ab5bf85';c.fillRect(Math.random()*128,Math.random()*128,.6,Math.random()*10+2)}
  })
  const m=new T.MeshBasicMaterial({map,transparent:true,opacity:.65,depthWrite:false})
  sheet(a,0,0,0,w,h,m)
  return map
 }
 function print(a,id,x,y,z,w,rot=0){
  const f=group(a,x,y,z);f.rotation.y=rot
  const h=w*.72
  box(f,0,0,0,w+.1,h+.1,.06,0x241c18)
  box(f,0,0,.035,w,h,.02,0x171b1d)
  for(let k=-2;k<=2;k++)box(f,k*w*.17,0,.05,.025,h-.06,.02,0x2b2520)
  for(let k=-1;k<=1;k++)box(f,0,k*h*.28,.052,w-.08,.024,.02,0x362821)
  if(id%2===0)box(f,-w*.2,h*.12,.06,w*.32,h*.36,.012,0x6e6452,.04)
  else box(f,w*.18,-h*.08,.06,w*.36,h*.42,.012,0x594a3d,-.06)
 }
 function plant(a,x,y,z,h,n=0){
  box(a,x,y+.16*h,z,.45*h,.32*h,.45*h,n%2?0x795241:0xad6437)
  box(a,x,y+.31*h,z,.52*h,.09*h,.52*h,0xc57b4c)
  box(a,x,y+.56*h,z,.07*h,.61*h,.07*h,0x386442)
  for(let j=0;j<7;j++){
   const t=j*2.4+n
   let leaf=box(a,x+Math.cos(t)*.17*h,y+(.49+.079*j)*h,z+Math.sin(t)*.17*h,.32*h,.16*h,.2*h,[0x387250,0x63a35b,0x448956][j%3],-t)
   leaf.rotation.z=.34
  }
 }
 function books(a,x,y,z,rows){
  box(a,x,y+rows*.27,z,.57,rows*.54,2.6,0x4d3429)
  for(let r=0;r<rows;r++){
   box(a,x+.12,y+.53*r,z,.7,.07,2.66,oak)
   for(let n=0;n<13;n++){
    const h=.28+.15*Math.abs(Math.sin(n*8+r))
    box(a,x+.21,y+.05+r*.53+h/2,z+1.1-n*.181,.44,h,.165,[0x9c4734,0x566476,0xb59b67,0x495b4c,0x793e37][(n+r*2)%5])
    box(a,x+.435,y+.12+r*.53,z+1.1-n*.181,.015,.03,.13,0xc8b786)
   }
  }
 }
 const monitorMat=new T.MeshBasicMaterial({map:texture(128,88,(c,w,h)=>{
  c.fillStyle='#081d1b';c.fillRect(0,0,w,h)
  c.strokeStyle='#549786';c.lineWidth=2
  for(let i=0;i<5;i++)c.strokeRect(i*11,i*8,w-i*22,h-i*16)
  for(let x of [0,w])for(let y of [0,h]){c.beginPath();c.moveTo(x,y);c.lineTo(64,44);c.stroke()}
  c.fillStyle='#070f13';c.fillRect(59,34,10,36);c.fillRect(60,26,8,9)
  for(let i=0;i<88;i+=3){c.fillStyle='#64e6aa35';c.fillRect(0,i,w,1)}
  c.fillStyle='#ff6045';c.fillRect(8,8,7,7)
 })})
 function monitor(a,x,y,z,rot,sz=1){
  let m=group(a,x,y,z);m.rotation.y=rot;m.scale.setScalar(sz)
  box(m,0,0,0,1.04,.79,.72,0x303940);box(m,0,0,.36,.93,.69,.07,0x11161b)
  sheet(m,-.045,0,.402,.77,.56,monitorMat);box(m,.396,-.22,.41,.034,.036,.012,red)
 }
 function clock(a,x,y,z,rot,n){
  const m=group(a,x,y,z);m.rotation.y=rot
  box(m,0,0,0,.72,.75,.13,0x573620);box(m,0,0,.07,.62,.65,.035,0xdac69a)
  for(let k=0;k<12;k++){let q=k*Math.PI/6;box(m,Math.cos(q)*.253,Math.sin(q)*.26,.1,.037,.048,.02,ink)}
  for(const [root,hour,minute] of [[hands,n*.84,1.75+n*1.6],[stopped,(2+17/60)*Math.PI/6,17*Math.PI/30]]){
   const dial=group(root,x,y,z);dial.rotation.y=rot
   for(const [d,t] of [[.17,hour],[.25,minute]])box(dial,d*Math.sin(t)/2,d*Math.cos(t)/2,.12,.038,d,.022,ink).rotation.z=-t
  }
 }
 function toy(a,x,y,z,scale,color){
  const b=group(a,x,y,z);b.scale.setScalar(scale)
  box(b,0,.29,0,.48,.51,.42,color);box(b,0,.74,0,.61,.48,.47,color)
  for(const s of [-1,1]){
   box(b,s*.22,1,0,.18,.19,.16,color)
   box(b,s*.138,.78,.24,.065,.08,.025,ink)
   box(b,s*.22,.11,.2,.23,.23,.28,color)
  }
  box(b,0,.63,.254,.25,.12,.07,0xe6c699);box(b,0,.68,.3,.08,.055,.04,ink)
  box(b,0,.49,.21,.29,.09,.066,0xc23829)
  return b
 }
 const drops=[],sections=[],gates=[],dials=[],fans=[]
 let hands,stopped,bear,broadcast,switchboard,recording
 for(const i of rooms){
  const s=side(i),z=roomZ(i),m=group(o,s*2.65,0,z);m.rotation.y=-s*Math.PI/2
  let a=group(m)
  const col=accents[i],tx=tableX[i]
  const b=(...p)=>box(a,...p)
  // Hand-stenciled room number painted directly on the concrete wall (non-glowing).
  sheet(a,-1.56,1.82,.115,.62,.3,stencil('70'+(i+1),'#9c9482',128))
  b(1.56,1.78,.16,.46,.73,.16,0x283038);b(1.56,1.94,.25,.32,.19,.035,0x101618)
  for(let j=0;j<3;j++)b(1.56,1.52+j*.075,.25,.27,.024,.037,0x74746b)
  b(1.57,1.79,.25,.05,.05,.04,col)
  for(let k=0;k<3;k++){
   const n=group(a,-1.78+.19*k,2.24+Math.sin(i+k)*.18,.13+.01*k);n.rotation.z=Math.sin(i+2*k)*.23
   box(n,0,0,0,.27,.4,.01,k===1?0xc99b52:0xcac0a4)
   for(let j=0;j<5;j++)box(n,0,.11-j*.047,.01,j===0?.125:.205,.014,.008,j===0?0xb13623:0x4b4741)
  }
  b(1.88,.31,.18,.37,.6,.29,0x903029);b(1.88,.62,.18,.16,.13,.14,ink)
  // Metal folding gate compresses against the right-hand jamb.
  const gate=group(m,1.15,0,.008),panel=group(gate)
  for(let j=0;j<=8;j++)box(panel,-.287*j,1.3,0,.041,2.58,.08,0x434b4e)
  for(let j=0;j<8;j++)for(const y of [.56,1.91])for(let n of [-1,1])
   box(panel,-.287*(j+.5),y,.055,.04,.94,.03,0x9e886a).rotation.z=n*.315
  box(panel,-2.3,1.3,0,.09,2.55,.105,0x8e7761)
  box(panel,-2.21,1.33,.083,.17,.37,.074,0xce8f35)
  batch(panel);gates.push(gate)
  batch(a)
  const interior=group(m)
  sections.push(interior)
  a=group(interior)
  // Physical non-glowing dark-iron eye-slit tag on every hideout.
  const closet=group(a,2.49,0,-1.07);closet.rotation.y=-Math.PI/2
  const c=(...v)=>box(closet,...v),paint=[0x48616c,0x704126,0x344851,0x542931,0x365748,0x80432d][i]
  const height=[2.18,2.68,1.34,2.61,2.36,2.12][i]
  c(0,height/2,0,1.33,height,1.35,paint)
  c(0,height/2,.679,1.14,height-.19,.04,ink)
  for(const n of [-1,1])c(.595*n,height/2,.713,.068,height,.07,brass)
  if(i===0){
   for(let j=0;j<5;j++){c(0,.28+j*.4,.715,1.08,.36,.05,paint);c(0,.29+j*.4,.765,.35,.065,.05,0xc2baa1)}
  }else if(i===1){
   c(0,2.18,.72,.76,.76,.07,brass)
   c(0,2.18,.78,.65,.65,.06,0xe8d7a8)
   for(let j=0;j<12;j++)c(.26*Math.sin(j*Math.PI/6),2.18+.26*Math.cos(j*Math.PI/6),.825,.04,.04,.02,ink)
   c(.08,2.21,.83,.19,.035,.02,ink).rotation.z=.37
   c(.122,2.154,.83,.25,.033,.02,ink).rotation.z=-.21
   c(0,.8,.71,.042,1.29,.03,brass);c(0,.4,.73,.31,.3,.08,brass)
  }else if(i===2){
   c(0,1.33,0,1.34,.13,1.45,oak);monitor(closet,0,1.79,.09,0,.95)
   for(let j=0;j<4;j++)c(-.44+j*.1,.92,.725,.035,.67,.03,0x232b2f)
  }else if(i===3){
   c(0,1.65,.71,.96,1.49,.05,0x416474)
   for(let j=0;j<6;j++)c(0,1+j*.24,.74,.97,.035,.04,ink)
  }else if(i===4){
   for(let j=0;j<9;j++)c((j-4)*.122,1.18,.71,.14,2.32,.065,j%2?0x3c5744:0x5f7256)
   c(0,2.34,.72,1.33,.09,.09,brass)
  }else{
   for(const s of [-1,1]){
    c(.28*s,1.03,.72,.52,1.88,.045,paint);c(.117*s,.85,.77,.09,.08,.08,brass)
    c(.29*s,1.73,.769,.22,.22,.04,0xe4b356).rotation.z=.78
   }
  }
  const badge=i===2?1.18:1.4
  c(0,badge,.795,.46,.24,.04,0x1a2024)
  sheet(closet,0,badge,.82,.42,.2,slitIcon)
  // Separate materials and light falloff per interior.
  const rug=texture(128,90,(c,w,h)=>{
   c.fillStyle=['#784334','#34485b','#26403e','#69302b','#2c5746','#8a573e'][i];c.fillRect(0,0,w,h)
   c.strokeStyle='#d1ab6e';c.strokeRect(3,3,122,84);c.strokeRect(7,7,114,76)
   c.translate(64,45);c.rotate(Math.PI/4)
   for(let k=6;k<=46;k+=9)c.strokeRect(-k/2,-k/2,k,k)
   for(let k=-7;k<=7;k++)for(let j=-7;j<=7;j++){c.fillStyle='#e3bea123';c.fillRect(k*10,j*10,3,3)}
  })
  sheet(a,0,.009,-2.91,4.04,3.37,new T.MeshLambertMaterial({map:rug})).rotation.x=-Math.PI/2
  pool(a,tx,.03,-3.75,4.8,4.8,col,.25).rotation.x=-Math.PI/2
  b(tx,.86,-4,1.55,.13,1.1,i===2?0x375257:0x9b6739)
  for(const n of [-1,1])for(const v of [-1,1])b(tx+n*.62,.4,-4+v*.42,.1,.83,.1,oak)
  b(tx,.666,-4,1.32,.24,.9,oak);b(tx,.66,-3.535,.32,.046,.08,brass)
  for(const n of [-1,1]){
   for(let k=0;k<5;k++)b(n*(1.64+.128*k),1.9,-5.74+.058*(k%2),.145,2.47,.11,k%2?0x543c37:0x713f32)
   b(n*1.885,1.36,-5.61,.68,.1,.11,brass)
  }
  b(0,3.11,-5.73,4.6,.09,.08,0x362925)
  drops.push(dust(a,0,1.92,-5.83,3.13,1.71,0,110))
  b(tx,3.28,-4,.03,.65,.03,ink);b(tx,2.93,-4,.51,.18,.5,ink);b(tx,2.815,-4,.42,.07,.43,col)
  pool(a,tx,2.775,-4,1.8,1.5,col,.3)
  // Every workbench faces the centre, with its own set of abandoned objects.
  const counter=(x,y,d,color)=>{b(x,y/2,-3.48,1.05,y,d,color);b(x,y+.035,-3.48,1.1,.07,d+.04,0xa27c57)}
  if(i===0){
   books(a,-3.02,.08,-3.8,5);counter(2.78,.83,3.08,oak)
   print(a,0,3.32,2,-4.46,1.59,-Math.PI/2)
   b(2.8,1.53,-2.9,.37,1.27,1.43,0x393531)
   switchboard=group(interior)
   for(let j=0;j<6;j++)for(let k=0;k<6;k++)box(switchboard,2.55,1.12+j*.16,-2.39-k*.203,.028,.073,.077,red)
   batch(switchboard)
   for(let j=0;j<6;j++)for(let k=0;k<6;k++)b(2.59,1.12+j*.16,-2.39-k*.203,.058,.072,.076,(j+k)%7?0xd8c79d:red)
   for(let j=0;j<6;j++)b(2.67,.925+j*.04,-4.4,.61,.035,.75,j%2?0xd4b369:0x958467,j*.07)
   print(a,0,-2.4,1.9,-5.84,1.62)
  }else if(i===1){
   hands=group(interior);stopped=group(interior)
   counter(-2.69,.79,3.14,oak);counter(2.78,.97,3.05,0x453c31)
   for(let k=0;k<3;k++)for(let j=0;j<2;j++)clock(a,-3.28,1.46+j*.94,-2.95-k,Math.PI/2,k*3+j)
   for(let k=0;k<3;k++)clock(a,2.65,1.43,-2.49-k,-Math.PI/2,k+3)
   print(a,1,3.35,2.4,-3.55,1.33,-Math.PI/2)
   for(const n of [-1,1]){
    b(n*2.72,1.35,-5.5,.76,2.7,.5,0x6d3b25)
    b(n*2.72,1.01,-5.19,.54,1.57,.11,ink)
    clock(a,n*2.72,2.23,-5.19,0,1)
    const dial=group(interior,n*2.72,1.76,-5.11)
    box(dial,0,-.47,0,.026,.98,.032,brass);box(dial,0,-.96,0,.24,.23,.06,0xd5a854);dials.push(dial)
   }
  }else if(i===2){
   for(const n of [-1,1]){
    counter(n*2.74,.75,3.12,0x354555)
    for(let j=0;j<2;j++)for(let k=0;k<3;k++)monitor(a,n*2.78,1.23+j*.81,-2.45-k,-n*Math.PI/2,.97)
    pool(a,n*2.25,1.72,-3.45,3.9,2.8,col,.21,-n*Math.PI/2)
    for(let j=0;j<3;j++)monitor(a,n*2.69,.52+j*.86,-5.47,0,1.05)
   }
   batch(hands);batch(stopped)
   recording=sheet(a,0,2.98,-5.69,1.71,.35,sign('REC 02:17','#101c16','#6ed48d',256,true))
  }else if(i===3){
   counter(-2.72,.85,3.18,0x4a3d31);counter(2.77,1.93,3.04,ink)
   print(a,2,-3.27,2.1,-3.3,1.94,Math.PI/2)
   for(let j=0;j<12;j++){
    b(-2.71,.99,-2.53-.197*j,.82,.19,.172,ink)
    b(-2.68,1.1,-2.53-.197*j,.45,.017,.015,0x9b9279)
    b(-2.68+.2*Math.sin(j*1.3),1.12,-2.53-.197*j,.089,.07,.13,j%4?0xcfd6d3:0xaa3425)
    for(let k=0;k<4;k++)b(2.219,.33+k*.44,-2.31-j*.21,.05,.11,.14,(j+k)%5?0x464946:red)
   }
   broadcast=sheet(a,0,2.96,-5.62,1.95,.42,sign('ON AIR','#421212','#e06c58',256,true))
   for(const s of [-1,1]){b(s*2.57,1.12,-5.64,.81,2.24,.5,ink);for(const y of [.66,1.59])b(s*2.57,y,-5.36,.62,.64,.09,0x51535d)}
  }else if(i===4){
   for(const n of [-1,1]){
    counter(n*2.74,.61,3.12,0x454c39)
    for(let j=0;j<3;j++)plant(a,n*2.73,.69,-2.45-j,1.28+.44*Math.cos(4*j+n),j)
    plant(a,n*2.56,0,-5.39,1.84,2)
    for(let j=0;j<26;j++){
     let x=n*(1.17+.68*Math.sin(j*.43))
     b(x,3.24-Math.abs(.52*Math.sin(j*.33)),-5.3+j*.128,.28,.23,.33,[0x224c35,0x396b39,0x6b8a3a][j%3],j)
    }
   }
  }else{
   counter(-2.7,.56,3.14,0x813e31);counter(2.72,.88,3.12,oak)
   print(a,3,-3.31,2.15,-3.8,1.82,Math.PI/2)
   for(let j=0;j<3;j++){
    toy(a,-2.7,.63,-2.89-j,.88,[0x976443,0xbd976a,0xb9785b][j]).rotation.y=1.35
    for(let n=0;n<=j;n++)b(2.71,1.16+n*.44,-2.55-j*.78,.44,.44,.44,[0xb65041,0xd5ac42,0x458097][(n+j)%3],.18*j)
   }
   for(let j=0;j<13;j++){const x=j*.4-2.4;b(x,3.15-.55*Math.cos(x*.55),-5.38,.3,.32,.06,[0xb65041,0xd5ac42,0x458097][j%3],.12).rotation.z=.78}
   bear=toy(interior,2.63,0,-5.38,1.68,0xb17948);batch(bear)
  }
  batch(a)
 }
 drops.push(dust(o,0,1.91,-10.31,3.1,1.74,0,130))
 // Corridor fixtures, emergency lamps and loose telephone cables.
 const path=group(o)
 for(let n=0;n<3;n++){
  const z=7-n*7
  for(const s of [-1,1]){
   box(path,s*2.49,2.73,z-2,.19,.17,.4,n%2?red:cream)
   pool(path,s*2.38,2.67,z-2,1.6,1.7,n%2?red:cream,.22,-s*Math.PI/2)
  }
  pool(path,0,.026,z,4.2,5.6,n===1?'#8c2a22':'#3d7885',.12).rotation.x=-Math.PI/2
  for(let j=0;j<3;j++){
   if(!n)box(path,-2.31+.128*j,3.34,0,.084,.088,20.95,j===1?0x535147:0x323536)
   const z0=z-1.37+j*.13
   for(let k=0;k<14;k++){
    const x=-2.34+k*.34,y=3.47-(.29+.11*j)*Math.sin(Math.PI*k/14)
    box(path,x+.17,y,z0,.369,.032,.033,0x131e23).rotation.z=-(.21+.07*j)*Math.cos(Math.PI*k/14)
   }
  }
 }
 for(const z of [-3.5,3.5]){
  for(let k=0;k<6;k++){
   const s=k%2?1:-1
   box(path,s*(1.75+.42*Math.sin(k*22)),.036,z+Math.sin(k*7)*.85,.29,.012,.42,k%2?0x9b9786:0x807052,k)
  }
 }
 for(const s of [-1,1]){
  box(path,s*1.94,1.75,-10.34,.17,3.5,.19,0x542c22)
  for(let j=0;j<4;j++)box(path,s*1.94,.42+j*.78,-10.34,.22,.09,.25,ink)
 }
 pool(path,0,2.85,-10.16,3.8,1.9,red,.28)
 batch(path)
 const shade=group(o)
 box(shade,0,2.04,0,.36,.52,.3,'#05080d')
 box(shade,0,1.02,0,.46,1.62,.3,'#06090f')
 for(const n of [-1,1]){
  box(shade,.26*n,1.12,0,.1,1.32,.16,'#070a10').rotation.z=.07*n
  box(shade,.13*n,.18,0,.12,.38,.16,'#05080d')
 }
 const fan=group(o,0,3,-9)
 box(o,0,3.27,-9,.07,.51,.07,ink);box(fan,0,0,0,.27,.24,.27,ink)
 for(let j=0;j<3;j++){let p=group(fan);p.rotation.y=j*2.094;box(p,.57,0,0,1,.046,.19,0x503d33)}
 fans.push(fan)
 let last=-1
 const update=(g,me,calm)=>{
  const t=g.time,dt=clamp(t-last,0,.14)
  for(const i of rooms){
   const dz=Math.abs(roomZ(i)-me.z),s=side(i),gate=gates[i],w=g.doors[i]?.065:1
   const dx=2.65-s*me.x
   sections[i].visible=dz<3.56||dx>0&&dz<1.25+dx*3.1
   gate.scale.x=last<0||last>t?w:gate.scale.x+(w-gate.scale.x)*Math.min(dt*8.7,1)
  }
  switchboard.visible=g.found.includes(0)
  stopped.visible=g.found.includes(1);hands.visible=!stopped.visible
  recording.material=g.found.includes(2)?sign('多出一人','#481010','#ff6e5a',256,true):sign('REC 02:17','#101c16','#6ed48d',256,true)
  broadcast.material=g.found.includes(3)?sign('明日尋人','#4a1212','#ff9e68',256,true):sign('ON AIR','#421212','#e06c58',256,true)
  bear.rotation.y=g.found.includes(5)?-1.18:0
  for(const [i,map] of drops.entries())map.offset.y=(map.offset.y+dt*(i===4&&g.found.includes(4)?-.56:.56))%1
  for(const m of dials)m.rotation.z=stopped.visible?0:.28*Math.sin(t*3.13)
  for(const m of fans)m.rotation.y=t*.97
  const event=t-g.eventTime,pass=event<6?event-1.1:(t+14)%17-1
  shade.visible=!calm&&pass>0&&pass<3.6&&Math.abs(me.z+9)>4.3&&Math.abs(me.x)<2.68
  shade.position.set(-2.24+pass*1.22,0,-9.25)
  last=t
 }
 update.sections=sections
 return update
}
