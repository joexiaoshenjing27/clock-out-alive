import * as T from 'three'
import {furnish} from './dressing.mjs'
import {spot} from './night.mjs'
import {flat,office,side,roomZ,rooms,target,dist,clamp} from './rules.mjs'
const colors=[0xffbc28,0xe84e3d,0x56bcb4,0xb58bdd]
const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),mats=new Map(),textures=new Map()
function mat(c){
 if(c.isMaterial)return c
 if(!mats.has(c))mats.set(c,typeof c==='string'?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}))
 return mats.get(c)
}
function box(o,x,y,z,w,h,d,c,ry=0){
 const a=new T.Mesh(cube,mat(c));a.scale.set(w,h,d);a.position.set(x,y,z);a.rotation.y=ry;o.add(a);return a
}
function sheet(o,x,y,z,w,h,c,ry=0){
 const a=new T.Mesh(plane,c);a.position.set(x,y,z);a.scale.set(w,h,1);a.rotation.y=ry;o.add(a);return a
}
function group(o,x=0,y=0,z=0){const a=new T.Group();o.add(a);a.position.set(x,y,z);return a}
function texture(w,h,draw){
 const el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'),w,h)
 const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
function surface(type,w,h){
 let key=[type,w,h].join()
 if(textures.has(key))return textures.get(key)
 const t=texture(128,128,(c,w,h)=>{
  let wall=type==='wall',ground=type==='floor'
  c.fillStyle=wall?'#656154':ground?'#2b3338':'#252c31';c.fillRect(0,0,w,h)
  if(wall){
   // Damp upper plaster with mildew patches and water seepage streaks
   for(let i=0;i<22;i++){
    c.fillStyle=i%3?'#1d24202b':'#3c342828'
    c.fillRect(Math.random()*128,Math.random()*58,8+Math.random()*24,8+Math.random()*22)
   }
   for(let i=0;i<75;i++){
    c.fillStyle=i%4?'#161b1736':'#4e321e28'
    c.fillRect(Math.random()*128,0,1+Math.random()*4,10+Math.random()*52)
   }
   // Lower oxidized HK jade-green mosaic tiles with dark grime grout
   for(let i=0;i<8;i++)for(let j=4;j<8;j++){
    c.fillStyle='#0d171a';c.fillRect(i*16,j*16,16,16)
    const chipped=((i*7+j*13)%19)===0
    c.fillStyle=chipped?'#252320':(i+j)%2?'#1d383c':'#244347'
    c.fillRect(i*16+1,j*16+1,14,14)
    c.fillStyle='rgba(0,0,0,'+(.18+Math.random()*.22)+')';c.fillRect(i*16+1,j*16+1,14,14)
   }
   // Dado rail & rust drips
   c.fillStyle='#142228';c.fillRect(0,60,128,5);c.fillRect(0,122,128,6)
   c.fillStyle='#784826';c.fillRect(0,61,128,2)
   for(let i=0;i<24;i++){c.fillStyle='#4f231438';c.fillRect(Math.random()*128,63,1+Math.random()*2,6+Math.random()*28)}
  }else if(ground){
   // Wet scuffed HK corridor terrazzo tiles
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    c.fillStyle='#131a1f';c.fillRect(i*16,j*16,16,16)
    c.fillStyle=(i+j)%2?'#2c353b':'#354046';c.fillRect(i*16+1,j*16+1,14,14)
    c.fillStyle='rgba(0,0,0,'+(.15+Math.random()*.25)+')';c.fillRect(i*16+1,j*16+1,14,14)
   }
   for(let i=0;i<14;i++){c.fillStyle='#090f1433';c.fillRect(Math.random()*128,Math.random()*128,12+Math.random()*24,10+Math.random()*22)}
  }else{
   // Mildew-stained damp ceiling slabs
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    c.fillStyle='#141a1e';c.fillRect(i*32,j*32,32,32)
    c.fillStyle='#283035';c.fillRect(i*32+1,j*32+1,30,30)
   }
   for(let i=0;i<18;i++){c.fillStyle='#0e141640';c.fillRect(Math.random()*128,Math.random()*128,14+Math.random()*28,12+Math.random()*26)}
  }
  for(let i=0;i<2000;i++){c.fillStyle=Math.random()<.65?'#05080f28':'#c8b89a0c';c.fillRect(Math.random()*128,Math.random()*128,1+Math.random()*2,1)}
 })
 t.repeat.set(w/3.6,h/3.6)
 const m=new T.MeshLambertMaterial({map:t});textures.set(key,m);return m
}
function sign(text,bg='#161a1d',fg='#9e9582',width=256,lit=false){
 const key=text+bg+fg+width+(lit?1:0)
 if(!textures.has(key)){
  const map=texture(width,64,(c,w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   for(let i=0;i<260;i++){c.fillStyle=i%2?'#00000033':'#ffffff08';c.fillRect(Math.random()*w,Math.random()*h,2,2)}
   c.strokeStyle=fg;c.lineWidth=2;c.strokeRect(3,3,w-6,h-6)
   c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='900 34px sans-serif';c.fillText(text,w/2,h*.54,w-14)
  })
  textures.set(key,lit?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map}))
 }
 return textures.get(key)
}
function stencil(text,fg='#8c8575',width=128){
 const key='st:'+text+fg+width
 if(!textures.has(key)){
  const map=texture(width,64,(c,w,h)=>{
   c.clearRect(0,0,w,h)
   c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='900 42px monospace';c.fillText(text,w/2,h*.54,w-8)
   c.globalCompositeOperation='destination-out'
   for(let i=0;i<180;i++)c.fillRect(Math.random()*w,Math.random()*h,2,2)
  })
  textures.set(key,new T.MeshLambertMaterial({map,transparent:true,depthWrite:false}))
 }
 return textures.get(key)
}
function picture(name,fallback){
 if(!textures.has(name)){
  const m=typeof fallback==='number'?new T.MeshBasicMaterial({color:fallback}):fallback
  const img=new Image();img.crossOrigin='anonymous'
  img.onload=()=>{
   const map=new T.Texture(img);map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;map.needsUpdate=true
   m.map=map;m.color.setHex(0xffffff);m.needsUpdate=true
  }
  img.src=name+'.webp';textures.set(name,m)
 }
 return textures.get(name)
}
function city(){
 if(!textures.has('city')){
  const map=texture(256,128,(c,w,h)=>{
   c.fillStyle='#254561';c.fillRect(0,0,w,h)
   for(let n=0;n<3;n++)for(let x=0;x<256;){
    let y=Math.random()*52+n*24,b=18+Math.random()*26
    c.fillStyle=['#1f3549','#14263b','#0a182a'][n];c.fillRect(x,y,b,128);c.fillRect(x+5,y-5,7,6)
    for(let i=x+3;i<x+b-3;i+=6)for(let j=y+4;j<128;j+=7){
     c.fillStyle=Math.random()<.2?Math.random()<.45?'#ffbc5d':'#65b9cb':'#26394d';c.fillRect(i,j,3,4)
    }x+=b+1
   }
  });textures.set('city',new T.MeshBasicMaterial({map}))
 }
 return picture('kowloon',textures.get('city'))
}
function windowAt(o,x,z,ry){
 const a=group(o,x,1.91,z);a.rotation.y=ry
 sheet(a,0,0,0,3.2,1.76,city())
 for(let i=-2;i<=2;i++)box(a,i*.8,0,.05,.065,1.86,.1,0x23313a)
 for(let i=-1;i<=1;i++)box(a,0,i*.88,.05,3.3,.07,.12,0x293442)
 box(a,0,-.94,.1,3.43,.13,.29,0x92968c)
}
function bulb(o,x,y,z,c,p,d){let l=new T.PointLight(c,p,d,1.55);l.position.set(x,y,z);o.add(l);return l}
function lamp(o,x,z){
 box(o,x,3.47,z,2.02,.12,.47,0x222e36)
 for(const s of [-1,1])box(o,x,3.385,z+s*.12,1.9,.06,.08,'#78afa8')
}
function lift(o,floor){
 const a=group(o,0,0,floor?10.42:-4.92);a.rotation.y=floor?Math.PI:0
 for(const s of [-1,1]){
  box(a,s*.74,1.39,.04,1.45,2.78,.11,0x49535a)
  box(a,s*1.6,1.45,.14,.25,2.9,.28,0x1e2730)
  box(a,s*1.47,1.37,.17,.03,2.74,.02,'#b88236')
  box(a,s*.73,2.24,.11,.5,.3,.02,0x101720)
  for(let k=0;k<6;k++)box(a,s*.73,2.11+k*.05,.13,.5,.015,.03,0x6e6854)
 }
 box(a,0,2.82,.13,3.5,.18,.26,0x1b242f)
 box(a,0,2.74,.22,2.95,.045,.1,'#c79d4e')
 sheet(a,0,3.14,.1,.92,.36,sign(floor?'1F ▼':'7F ▲','#1a100c','#d9843b',128,true))
 box(a,1.99,1.36,.05,.28,.68,.1,0x1c2228);box(a,1.99,1.44,.13,.16,.16,.04,'#d95826')
 for(let j=-7;j<=7;j++)box(a,j*.22,.013,2,.21,.021,.16,j%2?0xa8792c:0x191b20)
 bulb(a,0,2.3,1,0xd68438,3.2,4.5)
}
function poster(o,x,z,ry){
 let a=group(o,x,1.8,z);a.rotation.y=ry
 box(a,0,0,0,2.45,1.48,.09,0x3d2820)
 box(a,0,0,.05,2.31,1.36,.05,0x6d4c31)
 for(let i=0;i<9;i++){
  let p=group(a,(i%5-2)*.43+(i>4?.14:0),i>4?-.26:.25,.1+i*.004);p.rotation.z=Math.sin(i*5)*.12
  box(p,0,0,0,.38,.49,.009,i%3?0xc7b385:0xa37c4d)
  for(let j=0;j<5;j++)box(p,0,.11-j*.05,.009,.2+(j%2)*.08,.014,.002,0x453e34)
  box(p,0,.2,.01,.04,.04,.02,0x8c2a1b)
 }
}
function officeSet(o){
 windowAt(o,-6.97,-2,Math.PI/2);windowAt(o,6.97,1.5,-Math.PI/2);windowAt(o,0,4.96,Math.PI)
 poster(o,-4.1,-4.86,0);sheet(o,-4.1,2.85,-4.78,2.3,.43,sign('夜 班 公 告'))
 sheet(o,4.12,2.2,-4.92,2.55,.68,sign('平安調查社','#142426','#8c9e98'))
 const [x,z,w,d]=office[0]
 box(o,x,.82,z,w,.14,d,0x85582e)
 for(const s of [-1,1])box(o,x+s*1.41,.38,z,.52,.77,.95,0x423229)
 box(o,-4.7,1.26,z,.94,.74,.64,0x998e75);box(o,-4.7,1.27,z+.33,.79,.58,.05,0x0c1e22)
 sheet(o,-4.7,1.27,z+.36,.69,.44,sign('02:17','#0b2126','#52c7a4',132,true))
 box(o,-4.7,.93,z+.39,.88,.07,.25,0x918971)
 for(let i=0;i<6;i++)box(o,-3.2,.91+i*.065,z,.65,.064,.47,i%2?0x9e9d79:0x784234,i*.14)
 for(const s of [-1,1])box(o,4.75,.56,1.7+s*1.77,1.2,.88,.4,0x6e2e20)
 box(o,5.23,.72,1.7,.38,1.26,3.42,0x572519)
 for(let i=0;i<3;i++)box(o,4.55,.37,.61+i*1.09,1.06,.55,1.04,0x8a462b)
 box(o,3.25,.32,1.65,1,.59,2.2,0x523926);box(o,3.25,.66,1.65,1.08,.09,2.28,0x8f6434)
 for(let i=0;i<3;i++)box(o,3.29,.83,1.05+.5*i,.14,.25,.14,0x99a89b)
 for(let j=0;j<3;j++){
  box(o,-6.3,1.26,1+j,1.14,2.5,.96,0x2f3e48);box(o,-5.71,1.3,1+j,.05,2.3,.87,0x3d545a)
  for(let i=0;i<4;i++)box(o,-5.67,2.2-.075*i,1+j,.04,.038,.52,0x1a262e)
  box(o,-5.66,1.34,1.25+j,.05,.35,.06,0x1d2526)
 }
 box(o,5.75,1.23,-3.9,1.5,2.46,1.3,0x7d291e)
 sheet(o,5.75,2.17,-3.24,1.3,.33,sign('冰 凍 飲 料','#5c1a16','#c4b587'))
 box(o,5.75,1.53,-3.2,1.28,.82,.06,0x1c2632)
 for(let j=0;j<2;j++)for(let i=0;i<6;i++)box(o,5.25+i*.2,1.34+j*.37,-3.14,.13,.29,.12,['#6e9ea1','#a84e2b','#b8984c'][i%3])
 box(o,5.75,.39,-3.23,1.08,.31,.08,0x181820)
 for(const x of [-4,0,4])lamp(o,x,0)
 bulb(o,0,3,0,0x86b2bf,6.5,9);bulb(o,-4.3,2,-2.2,0xd99248,3.6,5.5)
}
function flats(o){
 for(const [x,z,w,d] of flat){
  if(w===.18||w===6)box(o,x,1.8,z,w,3.6,d,surface('wall',Math.max(w,d),3.6))
 }
 for(const i of rooms){
  const s=side(i),z=roomZ(i),a=group(o,s*2.65,0,z);a.rotation.y=-s*Math.PI/2
  box(a,0,3.1,0,2.4,1,.18,0x3d484a)
  for(const n of [-1,1])box(a,n*1.21,1.34,0,.13,2.68,.26,0x3b2a21)
  box(a,0,2.63,0,2.54,.15,.25,0x3b261c)
  box(a,-1.42,1.44,.12,.2,.28,.05,0x99927e)
  box(a,2.65,1.8,.18,.15,3.6,.18,0x523126)
  for(let k=0;k<4;k++)box(a,2.65,k+.3,.18,.18,.12,.21,0x222b2f)
  windowAt(o,8.62*s,z,-s*Math.PI/2)
  if(i%2===0){lamp(o,0,z);bulb(o,0,2.93,z,0x6ca6a1,2.2,5.6)}
 }
 windowAt(o,0,-10.46,0)
 for(let i=0;i<3;i++)box(o,1.85+i*.19,3.33,0,.12,.12,21,0x543223)
}
function item(a,i){
 const b=(...args)=>box(a,...args)
 if(i===0){b(0,0,0,.47,.2,.53,0xc33927);b(0,.2,0,.16,.14,.66,0xee5442);for(const s of [-1,1])b(0,.15,.26*s,.22,.2,.15,0xac2922)}
 if(i===1){b(0,0,0,.2,.6,.58,0xc74930);b(0,0,0,.23,.48,.46,'#eed2a0');b(0,.08,0,.25,.22,.04,0x121a24);b(0,0,.08,.25,.04,.16,0x121a24);for(const s of [-1,1])b(0,.35,s*.2,.17,.1,.16,0xcc7a33)}
 if(i===2||i===3){b(0,0,0,.48,.54,.78,0x4f3c37);b(0,0,0,.5,.42,.65,i===2?'#99e8f9':0x1d2931);for(let j=0;j<2;j++){let v=b(0,.41,j?.12:-.12,.024,.43,.022,0xbcbcbc);v.rotation.x=j?.45:-.45}if(i===3)for(let j=0;j<5;j++)b(0,.12-.06*j,0,.52,.02,.57,0xd7b473)}
 if(i===4){b(0,-.11,0,.35,.28,.32,0xd4743d);for(let j=-2;j<=2;j++)b(0,.14,j*.09,.12,.39-Math.abs(j)*.065,.1,0x6bd680).rotation.x=j*.31}
 if(i===5){b(0,0,0,.39,.41,.4,0xad7048);b(0,.31,0,.42,.32,.46,0xedb06a);for(const s of [-1,1]){b(0,.48,s*.18,.14,.15,.14,0xa0673e);b(0,.33,s*.11,.44,.06,.05,0x222222)}}
}
const matte=new T.MeshLambertMaterial(),unlit=new T.MeshBasicMaterial()
function batch(o){
 const bins=new Map()
 o.updateWorldMatrix(true,true)
 const inv=o.matrixWorld.clone().invert()
 o.traverse(m=>{if(m.geometry===cube&&!m.isInstancedMesh){
  const key=m.material.map?m.material:m.material.isMeshBasicMaterial?unlit:matte
  if(!bins.has(key))bins.set(key,[])
  bins.get(key).push(m)
 }})
 for(const [material,meshes] of bins){
  if(meshes.length<2)continue
  const inst=new T.InstancedMesh(cube,material,meshes.length)
  meshes.forEach((m,i)=>{
   inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,m.matrixWorld))
   if(!material.map)inst.setColorAt(i,m.material.color)
   m.removeFromParent()
  });o.add(inst)
 }
}
function build(floor){
 const o=new T.Scene(),w=floor?17.3:14,d=floor?21:10
 o.background=new T.Color(floor?0x04070b:0x070d14);o.fog=new T.FogExp2(floor?0x04080d:0x081018,floor?.092:.058)
 o.add(new T.HemisphereLight(floor?0x5a7882:0x7c97a8,floor?0x241f1c:0x453b35,floor?.24:.58))
 sheet(o,0,0,0,w,d,surface('floor',w,d)).rotation.x=-Math.PI/2
 sheet(o,0,3.6,0,w,d,surface('ceiling',w,d)).rotation.x=Math.PI/2
 for(const s of [-1,1]){
  sheet(o,0,1.8,s*d/2,w,3.6,surface('wall',w,3.6),s>0?Math.PI:0)
  sheet(o,w/2*s,1.8,0,d,3.6,surface('wall',d,3.6),-s*Math.PI/2)
 }
 lift(o,floor);if(floor)flats(o);else officeSet(o)
 const blob=texture(64,64,c=>{
  const g=c.createRadialGradient(32,32,3,32,32,32)
  g.addColorStop(0,'#04060fee');g.addColorStop(.56,'#04060fbb');g.addColorStop(1,'#04060f00');c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 const shadow=new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false})
 for(const [x,z,w,d] of floor?flat:office)if(w!==.18&&w!==6)sheet(o,x,.01,z,w*1.5+.75,d*1.5+.75,shadow).rotation.x=-Math.PI/2
 batch(o)
 return o
}
function avatar(o,p){
 const a=group(o),b=(...v)=>box(a,...v)
 const feet=[-.15,.15].map(x=>b(x,.3,0,.23,.58,.27,0x192739))
 b(0,.86,0,.64,.73,.39,0x334962);b(0,.73,0,.66,.12,.42,0x302c28)
 b(0,1.44,0,.64,.58,.55,0xffbe89);b(0,1.44,-.22,.68,.56,.19,0x251c20)
 for(const s of [-1,1]){b(s*.14,1.45,.28,.064,.11,.03,0x201c24);b(.41*s,.97,0,.18,.56,.24,0x34506c);b(.41*s,.68,0,.17,.17,.2,0xf4b678)}
 b(0,1.7,.06,.84,.1,.78,colors[p.slot]);b(0,1.8,0,.66,.21,.61,colors[p.slot])
 b(0,1,-.28,.5,.57,.26,0x765339);b(0,1.04,-.42,.37,.06,.02,0xffb22a)
 b(-.41,.7,.18,.16,.16,.42,0x243242);const torch=b(-.41,.7,.41,.15,.15,.05,'#fff4ad')
 const map=texture(288,48,(c,w,h)=>{c.fillStyle='#071422c9';c.fillRect(0,0,w,h);c.fillStyle='#fff3d4';c.font='bold 29px sans-serif';c.textAlign='center';c.fillText(p.name,w/2,34,272)})
 const label=new T.Sprite(new T.SpriteMaterial({map}));label.scale.set(1.7,.29,1);label.position.y=2.23;a.add(label)
 a.position.set(p.x,0,p.z)
 return {a,torch,feet,label}
}
export function world(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
 const cam=new T.PerspectiveCamera(70,1,.04,40)
 const lobby=build(false),floor=build(true)
 const dress=furnish(floor,{box,group,sheet,texture,sign,stencil,picture,batch})
 const liftGlow=bulb(floor,0,2.4,9.6,0x6bd4a2,0,7)
 const light=new T.SpotLight(0xffd996,16.5,11.5,.46,.74,1.4)
 cam.add(light,light.target);light.position.set(.12,-.1,0);light.target.position.set(0,0,-4)
 const held=group(cam,.225,-.186,-.37);held.rotation.x=.19;held.rotation.y=.15;held.scale.setScalar(.76)
 box(held,0,0,0,.095,.095,.33,0x263747);box(held,0,0,-.17,.135,.135,.12,0x384252)
 box(held,0,0,-.14,.138,.138,.027,0xeaa936);box(held,0,-.045,.055,.136,.12,.12,0xbf825d)
 box(held,0,.046,.01,.049,.014,.042,'#e6a446')
 const h=group(floor),aura=bulb(floor,0,0,0,0xff6a24,2.9,4.5)
 const coat=group(h),uniform=0x16202b,trim=0x8c6332
 const b=(...v)=>box(coat,...v)
 b(0,1.035,0,.68,.98,.44,uniform);b(0,1.31,.02,.84,.29,.52,uniform)
 b(0,.88,0,.73,.14,.49,0x201e22);b(0,.88,.265,.19,.115,.03,trim)
 b(0,1.72,0,.53,.47,.47,0x10151e);b(0,1.985,0,.69,.21,.63,uniform)
 b(0,1.896,.14,.71,.055,.64,0x171924);b(0,1.99,.33,.14,.12,.024,'#ffc363')
 for(const n of [-1,1]){
  b(n*.123,1.73,.24,.072,.053,.034,'#ffdc85')
  b(n*.405,1.11,.02,.184,.65,.33,uniform);b(n*.41,.87,.02,.2,.07,.35,trim)
  b(n*.41,.73,.034,.164,.16,.24,0x131620);b(n*.323,1.48,0,.17,.046,.39,trim)
 }
 for(let j=0;j<3;j++){b(0,1.08+j*.135,.289,.057,.05,.026,trim);b(-.35+j*.065,.7,.26,.03,.17+.04*j,.04,'#c6a661')}
 b(.47,.51,.22,.06,.37,.07,trim)
 b(.47,.48,.24,.24,.32,.24,'#ffce63')
 for(const y of [.302,.66])b(.47,y,.24,.31,.062,.3,0x493521)
 for(const n of [-1,1])b(.47+n*.12,.49,.36,.027,.35,.033,0x503c2e)
 batch(coat)
 const legs=[-1,1].map(n=>{const l=group(h,n*.175,.63,0);box(l,0,-.27,0,.24,.57,.29,0x1a2532);box(l,0,-.54,.05,.25,.16,.4,0x16171c);return l})
 const things=rooms.map(i=>{
  const {x,z}=target(i),a=group(floor,x,1.42,z)
  item(a,i)
  const mark=group(a,0,.94,0);box(mark,0,0,0,.18,.18,.18,'#ffcf39').rotation.z=.785
  for(let j=0;j<6;j++)box(a,Math.sin(j)*.46,Math.sin(j*4)*.38,Math.cos(j)*.46,.05,.05,.05,'#ffe899')
  return a
 })
 const glow=bulb(floor,0,0,0,0xffa629,2,3.6)
 const fixedLights=[]
 floor.traverse(o=>{if(o.isPointLight&&o!==glow&&o!==aura)fixedLights.push(o)})
 const hallLight=bulb(floor,0,2.95,0,0xc4eaff,7,7)
 const roomColors=[0xffa45c,0x80d5ff,0x64ffc4,0xff7051,0x89ff94,0xffae65]
 const proofCam=new T.PerspectiveCamera(45,4/3,.08,12),alarmColor=new T.Color(0xff3e27)
 const proofLight=bulb(floor,0,2,0,0xfff0c7,4,3)
 proofLight.visible=false
 const decoyMesh=group(floor,0,.18,0);decoyMesh.visible=false
 box(decoyMesh,0,0,0,.22,.24,.14,0xc74930);box(decoyMesh,0,0,.08,.16,.16,.02,'#f2dda8')
 for(const s of [-1,1])box(decoyMesh,s*.09,.15,0,.08,.06,.08,0xd6a642)
 const mimicMesh=avatar(floor,{x:0,z:0,slot:0,name:'同事…？'})
 mimicMesh.a.visible=false
 function photograph(i){
  const o=things[i],q=target(i),section=dress.sections[i],restore=[]
  function set(obj,key,value){const old=obj[key];restore.push(()=>{obj[key]=old});obj[key]=value}
  const film=document.createElement('canvas');film.width=264;film.height=198
  const ctx=film.getContext('2d'),w=canvas.width,h=canvas.height
  const ww=Math.min(w,h*4/3),hh=ww*.75
  try{
   set(o,'visible',true);set(o.position,'y',1.54);set(o.rotation,'y',0)
   set(section,'visible',true);set(cam,'visible',false);set(decoyMesh,'visible',false);set(mimicMesh.a,'visible',false)
   for(const {a} of peers.values())set(a,'visible',false)
   proofCam.position.set(q.x-side(i)*1.65,1.84,q.z+.39);proofCam.lookAt(q.x,1.61,q.z)
   proofLight.position.copy(proofCam.position);set(proofLight,'visible',true)
   set(hallLight,'visible',false);set(glow,'visible',false)
   renderer.setViewport((w-ww)/2,(h-hh)/2,ww,hh)
   renderer.render(floor,proofCam)
   ctx.drawImage(canvas,(w-ww)/2,(h-hh)/2,ww,hh,0,0,264,198)
  }finally{
   renderer.setViewport(0,0,w,h)
   for(const undo of restore)undo()
  }
  return film
 }
 hallLight.visible=false
 const peers=new Map()
 let quality=1,lastFrame=0,sampleMs=0,frames=0,headroom=0,previousBrightness
 function resize(){
  cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?83:70;cam.updateProjectionMatrix()
  const r=Math.min(1,960/innerWidth,680/innerHeight)*quality
  renderer.setSize(Math.round(innerWidth*r),Math.round(innerHeight*r),false);held.position.x=Math.min(.247,.235*cam.aspect)
 }
 // Sample only consecutive frames, excluding tab switches, shader warmup and pauses.
 function adapt(){
  const stamp=performance.now(),dt=stamp-lastFrame
  lastFrame=stamp
  if(document.hidden||dt>400||dt<=0){sampleMs=frames=headroom=0;return}
  frames++;sampleMs+=dt
  if(sampleMs<1250)return
  const fps=frames*1000/sampleMs
  frames=sampleMs=0
  headroom=fps>54?headroom+1:0
  const minimum=Math.max(.42,Math.min(1,180/Math.min(innerWidth,innerHeight)))
  const next=fps<28?Math.max(minimum,quality*(fps<19?.64:.8)):headroom>=4?Math.min(1,quality+.1):quality
  if(next!==quality){quality=next;headroom=0;resize()}
 }
 resize();window.addEventListener('resize',resize)
 function draw(g,me,pitch,t,moving,brightness,calm=false){
  adapt()
  const scene=g.phase==='floor'?floor:lobby
  if(scene===floor)dress(g,me,calm)
  if(cam.parent!==scene)scene.add(cam)
  cam.position.set(me.x,1.54+(moving?.035*Math.sin(t*11):0),me.z)
  cam.rotation.set(pitch,me.yaw,0,'YXZ');light.visible=me.lit;held.position.y=(cam.aspect<.8?-.253:-.214)+.004*Math.sin(t*3)
  const ghost=g.ghost,hidden=me.hide!=null
  held.visible=!hidden&&!me.held
  if(hidden){
   const p=spot(me.hide)
   cam.position.set(p.x,me.hide===2?.72:1.37,p.z+.31*side(me.hide))
  }
  h.visible=scene===floor&&dist(ghost,cam.position)>.49
  h.position.set(ghost.x,0,ghost.z);h.rotation.y=ghost.yaw||0
  const gait=ghost.stun||ghost.check||ghost.lock!=null||ghost.mode==='search'||ghost.alert?0:Math.sin(g.time*(ghost.mode==='chase'?13:7))
  legs[0].rotation.x=gait*.42;legs[1].rotation.x=-gait*.42;coat.rotation.z=ghost.stun?.17:gait*.024
  // Keep the flashlight and the nearest pool of ceiling light on slow renderers.
  const economy=quality<.8,age=g.time-g.eventTime
  const dip=calm?0:Math.max(0,1-Math.abs(age-1.65)/1.65)
  const storm=calm?0:Math.max(0,1-Math.abs(g.time%23-7.5)/.75)
  const alarm=calm?0:g.found.length===3?.55+.2*Math.sin(g.time*2.6):dip
  const flick=!calm&&Math.sin(t*29)*Math.sin(t*7.3)>.8?.32:1
  const nearGuard=h.visible?Math.max(0,1-dist(g.ghost,me)/8):0
  const inside=Math.abs(me.x)>2.72
  const ri=clamp(Math.round((7-me.z)/7),0,2)*2+(me.x>0?1:0)
  for(const l of fixedLights)l.visible=!economy
  hallLight.visible=true
  hallLight.position.set(inside?side(ri)*5.82:0,2.63,inside?roomZ(ri):clamp(me.z,-7,9))
  hallLight.color.setHex(inside?roomColors[ri]:0x5da19b).lerp(alarmColor,alarm)
  hallLight.intensity=((inside?2.5:economy?2.4:.75)*(1-dip*.78)+alarm*1.4)*flick
  liftGlow.intensity=g.found.length===3?3.2+1.4*Math.sin(t*3.2):0
  aura.position.set(h.position.x+.45*Math.cos(h.rotation.y)+.54*Math.sin(h.rotation.y),.69,h.position.z+.54*Math.cos(h.rotation.y)-.45*Math.sin(h.rotation.y));aura.visible=!economy&&h.visible
  floor.children[0].intensity=Math.max(.1,(economy?.28:.21)+storm*.24-dip*.14-(!calm?nearGuard*.09*(1+.4*Math.sin(4*t)):0))
  let closest=9;glow.visible=false
  for(const i of rooms){
   const a=things[i];a.visible=g.tasks.includes(i)&&!g.found.includes(i)
   if(a.visible){a.position.y=1.47+.095*Math.sin(t*2+i);a.rotation.y=t*.65+i;const d=dist(a.position,me);if(d<closest){closest=d;glow.visible=!economy;glow.position.copy(a.position);glow.position.y+=.4}}
  }
  for(const [k,r] of peers)if(!g.players.some(p=>p.id===k)||r.a.parent!==scene){r.a.removeFromParent();r.label.material.map.dispose();r.label.material.dispose();peers.delete(k)}
  for(const p of g.players)if(p.id!==me.id){
   if(!peers.has(p.id))peers.set(p.id,avatar(scene,p))
   const {a,torch,feet}=peers.get(p.id)
   const v=dist(a.position,p)>.06
   a.position.x+=(p.x-a.position.x)*.42;a.position.z+=(p.z-a.position.z)*.42;a.rotation.y=p.yaw+Math.PI
   torch.visible=p.lit;a.visible=p.hide==null&&dist(p,me)>.53;a.scale.y=p.held?.62:1
   feet.forEach((f,i)=>f.rotation.x=v?Math.sin(t*10+i*Math.PI)*.5:0)
  }
  decoyMesh.visible=scene===floor&&!!g.decoy
  if(decoyMesh.visible){
   decoyMesh.position.set(g.decoy.x,.18,g.decoy.z)
   decoyMesh.rotation.z=g.decoy.rang&&!calm?Math.sin(t*42)*.24:0
  }
  mimicMesh.a.visible=scene===floor&&!!g.mimic
  if(mimicMesh.a.visible){
   mimicMesh.a.position.set(g.mimic.x,0,g.mimic.z)
   mimicMesh.a.rotation.y=g.mimic.yaw
   mimicMesh.a.rotation.z=calm?0:.06*Math.sin(t*2.4)
   mimicMesh.torch.visible=!calm?Math.sin(t*13)>-.3:true
  }
  if(previousBrightness!==brightness){
   canvas.style.filter=brightness===1?'none':'brightness('+brightness+')'
   previousBrightness=brightness
  }
  renderer.render(scene,cam)
 }
 draw.photograph=photograph
 return draw
}
