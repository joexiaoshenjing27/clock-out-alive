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
function city(){
 if(!textures.has('city')){
  const map=texture(256,128,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   g.addColorStop(0,'#060c12');g.addColorStop(1,'#121d24')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let n=0;n<3;n++)for(let x=0;x<256;){
    let y=Math.random()*46+n*22+14,b=16+Math.random()*26
    c.fillStyle=['#0d161d','#080f15','#04080c'][n];c.fillRect(x,y,b,128)
    for(let i=x+3;i<x+b-3;i+=6)for(let j=y+5;j<128;j+=8){
     if(Math.random()<.11){c.fillStyle=Math.random()<.35?'#9e733b':'#456970';c.fillRect(i,j,2,3)}
    }x+=b+1
   }
  });textures.set('city',new T.MeshBasicMaterial({map}))
 }
 return textures.get('city')
}
function windowAt(o,x,z,ry){
 const a=group(o,x,1.91,z);a.rotation.y=ry
 sheet(a,0,0,0,3.2,1.76,city())
 for(let i=-2;i<=2;i++)box(a,i*.8,0,.05,.065,1.86,.1,0x1a2228)
 for(let i=-1;i<=1;i++)box(a,0,i*.88,.05,3.3,.07,.12,0x1d252d)
 box(a,0,-.94,.1,3.43,.13,.29,0x525754)
}
function bulb(o,x,y,z,c,p,d){let l=new T.PointLight(c,p,d,1.55);l.position.set(x,y,z);o.add(l);return l}
function lamp(o,x,z){
 box(o,x,3.47,z,2.02,.12,.47,0x1b2328)
 for(const s of [-1,1])box(o,x,3.385,z+s*.12,1.9,.06,.08,'#5b807b')
}
function lift(o,floor){
 // Real physical 3D vintage HK Tonglau elevator shaft & walk-in cabin
 const a=group(o,0,0,floor?10.5:-5);a.rotation.y=floor?Math.PI:0
 const cab=group(a)
 // Outer door jambs & lintel
 for(const s of [-1,1]){
  box(a,s*1.58,1.45,.08,.28,2.9,.32,0x1a2024)
  box(a,s*1.45,1.42,.22,.04,2.82,.04,0x4a3b2c)
 }
 box(a,0,2.86,.08,3.48,.22,.32,0x161c20)
 box(a,1.95,1.34,.14,.26,.54,.08,0x1d2226)
 box(a,1.95,1.42,.19,.11,.11,.04,'#9e3222')
 // Walk-in 3D metal & wood-wainscot cabin extending 2.3m behind the doorway (local -z)
 const cabDepth=2.3,cabW=2.92,cabH=2.84
 box(cab,0,.02,-cabDepth/2,cabW,.06,cabDepth,0x1b2024)
 for(let j=-4;j<=4;j++)box(cab,j*.32,.052,-cabDepth/2,.06,.01,cabDepth-.12,0x272e33)
 box(cab,0,cabH,-cabDepth/2,cabW,.08,cabDepth,0x151a1e)
 // Back & side steel walls + wood wainscot + stainless handrails
 box(cab,0,cabH/2,-cabDepth,cabW,cabH,.1,0x232b2f)
 box(cab,0,.55,-cabDepth+.06,cabW-.1,1.02,.04,0x36241b)
 box(cab,0,1.02,-cabDepth+.12,cabW-.32,.055,.06,0x5e6669)
 for(const s of [-1,1]){
  box(cab,s*(cabW/2),cabH/2,-cabDepth/2,.1,cabH,cabDepth,0x21292d)
  box(cab,s*(cabW/2-.06),.55,-cabDepth/2,.04,1.02,cabDepth-.1,0x36241b)
  box(cab,s*(cabW/2-.12),1.02,-cabDepth/2,.06,.055,cabDepth-.28,0x5e6669)
 }
 // Ceiling grille & cabin light fixture
 box(cab,0,cabH-.06,-cabDepth/2,1.1,.05,.72,0x111518)
 const lampBar=box(cab,0,cabH-.09,-cabDepth/2,.96,.04,.56,'#7b9485')
 // Physical brass floor button panel inside right cabin wall
 box(cab,1.34,1.32,-.58,.08,.76,.34,0x2d241b)
 for(let f=0;f<7;f++){
  const col=f===6?'#b83024':'#574e41'
  box(cab,1.29,1.04+f*.095,-.58,.03,.042,.042,col)
 }
 // Caution threshold strip
 for(let j=-6;j<=6;j++)box(a,j*.22,.015,.22,.2,.02,.14,j%2?0x6e5324:0x14171a)
 // Dynamic 3D floor indicator canvas above doorway (updates live 1F..7F during ride)
 const dispCanvas=document.createElement('canvas');dispCanvas.width=128;dispCanvas.height=48
 const dispCtx=dispCanvas.getContext('2d')
 const dispTex=new T.CanvasTexture(dispCanvas);dispTex.colorSpace=T.SRGBColorSpace;dispTex.magFilter=T.NearestFilter
 const dispMat=new T.MeshBasicMaterial({map:dispTex})
 function setFloorDisp(text,color='#c97a34'){
  dispCtx.fillStyle='#0c0908';dispCtx.fillRect(0,0,128,48)
  dispCtx.strokeStyle='#3a2e25';dispCtx.lineWidth=3;dispCtx.strokeRect(2,2,124,44)
  dispCtx.fillStyle=color;dispCtx.font='900 28px monospace';dispCtx.textAlign='center';dispCtx.textBaseline='middle'
  dispCtx.fillText(text,64,25)
  dispTex.needsUpdate=true
 }
 setFloorDisp(floor?'7F':'1F',floor?'#b83628':'#c97a34')
 sheet(a,0,3.16,.18,.88,.34,dispMat)
 // Also an interior floor indicator above the inside of the cabin door
 sheet(cab,0,2.56,-.16,.72,.26,dispMat,Math.PI)
 // Physical sliding double steel doors + inner folding scissor-gate bars
 const leftDoor=group(a,-.72,0,-.02),rightDoor=group(a,.72,0,-.02)
 for(const [dg,s] of [[leftDoor,-1],[rightDoor,1]]){
  box(dg,0,1.39,0,1.44,2.78,.09,0x2c3438)
  box(dg,0,1.39,.055,1.28,2.62,.02,0x20272b)
  box(dg,-s*.52,1.38,.07,.06,.48,.05,0x594a39)
  // Peephole grille window in each elevator door
  box(dg,0,2.08,.055,.46,.34,.03,0x0b0f12)
  for(let k=0;k<4;k++)box(dg,0,1.97+k*.075,.075,.46,.016,.02,0x49443c)
  // Inner iron scissor gate bars
  for(let k=-2;k<=2;k++)box(dg,k*.26,1.38,-.09,.035,2.72,.04,0x3c3730)
 }
 const cabLight=bulb(cab,0,2.42,-1.1,floor?0x9e3528:0xb58547,floor?2.6:3.6,6.5)
 const shaftLight=bulb(a,0,2.35,1.1,0x8c6334,2.2,4.5)
 return {a,cab,leftDoor,rightDoor,cabLight,lampBar,shaftLight,setFloorDisp}
}
function poster(o,x,z,ry){
 let a=group(o,x,1.8,z);a.rotation.y=ry
 box(a,0,0,0,2.45,1.48,.09,0x2b1e18)
 box(a,0,0,.05,2.31,1.36,.05,0x453222)
 for(let i=0;i<9;i++){
  let p=group(a,(i%5-2)*.43+(i>4?.14:0),i>4?-.26:.25,.1+i*.004);p.rotation.z=Math.sin(i*5)*.12
  box(p,0,0,0,.38,.49,.009,i%3?0x998c6f:0x786244)
  for(let j=0;j<5;j++)box(p,0,.11-j*.05,.009,.2+(j%2)*.08,.014,.002,0x332d26)
  box(p,0,.2,.01,.04,.04,.02,0x7a2216)
 }
}
function officeSet(o){
 windowAt(o,-6.97,-2,Math.PI/2);windowAt(o,6.97,1.5,-Math.PI/2);windowAt(o,0,4.96,Math.PI)
 poster(o,-4.1,-4.86,0);sheet(o,-4.1,2.85,-4.78,2.3,.43,sign('夜 班 公 告'))
 sheet(o,4.12,2.2,-4.92,2.55,.68,sign('平安調查社','#101a1c','#7a8a85'))
 const [x,z,w,d]=office[0]
 box(o,x,.82,z,w,.14,d,0x593b21)
 for(const s of [-1,1])box(o,x+s*1.41,.38,z,.52,.77,.95,0x2e231d)
 box(o,-4.7,1.26,z,.94,.74,.64,0x6e6655);box(o,-4.7,1.27,z+.33,.79,.58,.05,0x091518)
 sheet(o,-4.7,1.27,z+.36,.69,.44,sign('02:17','#08171a','#469981',132,true))
 box(o,-4.7,.93,z+.39,.88,.07,.25,0x696252)
 for(let i=0;i<6;i++)box(o,-3.2,.91+i*.065,z,.65,.064,.47,i%2?0x737059:0x573026,i*.14)
 for(const s of [-1,1])box(o,4.75,.56,1.7+s*1.77,1.2,.88,.4,0x4a2017)
 box(o,5.23,.72,1.7,.38,1.26,3.42,0x3b1a12)
 for(let i=0;i<3;i++)box(o,4.55,.37,.61+i*1.09,1.06,.55,1.04,0x5c301f)
 box(o,3.25,.32,1.65,1,.59,2.2,0x38271b);box(o,3.25,.66,1.65,1.08,.09,2.28,0x5e4224)
 for(let i=0;i<3;i++)box(o,3.29,.83,1.05+.5*i,.14,.25,.14,0x6e7870)
 for(let j=0;j<3;j++){
  box(o,-6.3,1.26,1+j,1.14,2.5,.96,0x212c33);box(o,-5.71,1.3,1+j,.05,2.3,.87,0x2b3b40)
  for(let i=0;i<4;i++)box(o,-5.67,2.2-.075*i,1+j,.04,.038,.52,0x141d24)
  box(o,-5.66,1.34,1.25+j,.05,.35,.06,0x161d1e)
 }
 box(o,5.75,1.23,-3.9,1.5,2.46,1.3,0x541d15)
 sheet(o,5.75,2.17,-3.24,1.3,.33,sign('冰 凍 飲 料','#3d120f','#9e926e'))
 box(o,5.75,1.53,-3.2,1.28,.82,.06,0x141b24)
 for(let j=0;j<2;j++)for(let i=0;i<6;i++)box(o,5.25+i*.2,1.34+j*.37,-3.14,.13,.29,.12,['#4e7073','#783921','#826c37'][i%3])
 box(o,5.75,.39,-3.23,1.08,.31,.08,0x121218)
 for(const x of [-4,0,4])lamp(o,x,0)
 bulb(o,0,3,0,0x6a8e99,5.2,9);bulb(o,-4.3,2,-2.2,0xb0753a,3,5.5)
}
function flats(o){
 for(const [x,z,w,d] of flat){
  if(w===.18||w===6)box(o,x,1.8,z,w,3.6,d,surface('wall',Math.max(w,d),3.6))
 }
 for(const i of rooms){
  const s=side(i),z=roomZ(i),a=group(o,s*2.65,0,z);a.rotation.y=-s*Math.PI/2
  box(a,0,3.1,0,2.4,1,.18,0x2a3234)
  for(const n of [-1,1])box(a,n*1.21,1.34,0,.13,2.68,.26,0x2b1f19)
  box(a,0,2.63,0,2.54,.15,.25,0x2b1c15)
  box(a,-1.42,1.44,.12,.2,.28,.05,0x6b6658)
  box(a,2.65,1.8,.18,.15,3.6,.18,0x3b231b)
  for(let k=0;k<4;k++)box(a,2.65,k+.3,.18,.18,.12,.21,0x181f22)
  windowAt(o,8.62*s,z,-s*Math.PI/2)
  if(i%2===0){lamp(o,0,z);bulb(o,0,2.93,z,0x4d7874,1.9,5.4)}
 }
 windowAt(o,0,-10.46,0)
 for(let i=0;i<3;i++)box(o,1.85+i*.19,3.33,0,.12,.12,21,0x3d241a)
}
// Realistic grounded tabletop investigation objects (no floating glowing diamonds!)
function item(a,i){
 const b=(...args)=>box(a,...args)
 const part=group(a)
 if(i===0){
  // 701: Heavy black bakelite rotary telephone + vibrating handset
  b(0,.09,0,.38,.18,.34,0x16181c);b(0,.19,.04,.22,.05,.2,0x282b30)
  b(0,.22,.05,.15,.02,.15,0x857c6a)
  box(part,0,.25,-.02,.11,.08,.5,0x1c1e24)
  for(const s of [-1,1])box(part,0,.22,s*.2,.14,.14,.12,0x14161a)
 }else if(i===1){
  // 702: Tarnished brass mantel clock frozen at 02:17 + twitching hands
  b(0,.22,0,.18,.44,.42,0x3b2419);b(0,.22,.02,.2,.34,.34,0xb09f7e)
  box(part,0,.25,.05,.22,.16,.025,0x14161a)
  box(part,0,.22,.1,.22,.025,.12,0x14161a)
  for(const s of [-1,1])b(0,.46,s*.15,.12,.07,.12,0x6e4d26)
 }else if(i===2){
  // 703: Cracked CCTV VCR deck & CRT monitor
  b(0,.24,0,.46,.48,.62,0x252b30);b(0,.04,.24,.48,.1,.52,0x171b1f)
  box(part,0,.25,0,.48,.34,.48,'#4f7872')
  b(0,.05,.46,.18,.04,.04,'#8f241b')
 }else if(i===3){
  // 704: Vintage wooden shortwave radio with erratic tuning needle
  b(0,.2,0,.36,.4,.64,0x3d261a);b(0,.22,0,.38,.28,.54,0x181c20)
  for(let j=0;j<4;j++)b(0,.12+.05*j,0,.39,.016,.48,0x736246)
  box(part,0,.31,0,.4,.05,.04,'#a83224')
  const ant=b(0,.52,-.2,.018,.52,.018,0x686e70);ant.rotation.x=-.28
 }else if(i===4){
  // 705: Charred clay pot with rusted tin evidence box tucked underneath
  b(0,.07,0,.42,.14,.34,0x3d281f)
  box(part,0,.15,0,.44,.04,.36,0x4f3428)
  b(0,.26,0,.3,.24,.28,0x5e3422)
  for(let j=-2;j<=2;j++)b(0,.44,j*.07,.09,.28-Math.abs(j)*.04,.08,0x2a4530).rotation.x=j*.28
 }else{
  // 706: Worn porcelain doll with rotating head
  b(0,.18,0,.32,.36,.28,0x54382c)
  box(part,0,.44,0,.28,.28,.28,0x998873)
  for(const s of [-1,1]){
   box(part,s*.07,.46,.14,.045,.045,.02,0x0b0b0d)
   b(s*.18,.22,0,.09,.26,.1,0x4a3126)
  }
  box(part,0,.38,.14,.08,.025,.02,0x5e1d18)
 }
 return part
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
 o.background=new T.Color(floor?0x030508:0x060a0f);o.fog=new T.FogExp2(floor?0x03060a:0x070d14,floor?.102:.058)
 o.add(new T.HemisphereLight(floor?0x465d66:0x68808f,floor?0x1c1816:0x362e29,floor?.21:.52))
 sheet(o,0,0,0,w,d,surface('floor',w,d)).rotation.x=-Math.PI/2
 sheet(o,0,3.6,0,w,d,surface('ceiling',w,d)).rotation.x=Math.PI/2
 // Build perimeter walls, leaving a real open doorway at the elevator wall!
 const liftSide=floor?1:-1,otherSide=-liftSide
 sheet(o,0,1.8,otherSide*d/2,w,3.6,surface('wall',w,3.6),otherSide>0?Math.PI:0)
 const lw=(w-2.92)/2,lz=liftSide*d/2,lry=liftSide>0?Math.PI:0
 for(const s of [-1,1])sheet(o,s*(1.46+lw/2),1.8,lz,lw,3.6,surface('wall',lw,3.6),lry)
 sheet(o,0,3.22,lz,2.92,.76,surface('wall',2.92,.76),lry)
 for(const s of [-1,1])sheet(o,w/2*s,1.8,0,d,3.6,surface('wall',d,3.6),-s*Math.PI/2)
 if(floor)flats(o);else officeSet(o)
 const blob=texture(64,64,c=>{
  const g=c.createRadialGradient(32,32,3,32,32,32)
  g.addColorStop(0,'#04060fee');g.addColorStop(.56,'#04060fbb');g.addColorStop(1,'#04060f00');c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 const shadow=new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false})
 for(const [x,z,w,d] of floor?flat:office)if(w!==.18&&w!==6)sheet(o,x,.01,z,w*1.5+.75,d*1.5+.75,shadow).rotation.x=-Math.PI/2
 batch(o)
 const elevator=lift(o,floor)
 return {scene:o,elevator}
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
 const {scene:lobby,elevator:lobbyLift}=build(false),{scene:floor,elevator:floorLift}=build(true)
 const dress=furnish(floor,{box,group,sheet,texture,sign,stencil,batch})
 const liftGlow=bulb(floor,0,2.4,9.6,0x528f78,0,7)
 const light=new T.SpotLight(0xffe0aa,17,12,.45,.75,1.4)
 cam.add(light,light.target);light.position.set(.12,-.1,0);light.target.position.set(0,0,-4)
 const held=group(cam,.225,-.186,-.37);held.rotation.x=.19;held.rotation.y=.15;held.scale.setScalar(.76)
 // Tool 0: Heavy black flashlight (Torch)
 const toolTorch=group(held)
 box(toolTorch,0,0,0,.085,.085,.34,0x1d262e);box(toolTorch,0,0,-.17,.125,.125,.12,0x2b333d)
 box(toolTorch,0,0,-.14,.128,.128,.025,0x8f6629);box(toolTorch,0,-.045,.055,.12,.11,.11,0x7d5842)
 box(toolTorch,0,.044,.01,.044,.014,.04,'#9e7335')
 // Tool 1: Compact UV Lamp (reveals hidden fluorescent blood handprints & kerosene drag marks)
 const toolUV=group(held);toolUV.visible=false
 box(toolUV,0,0,0,.072,.072,.28,0x1b1826);box(toolUV,0,0,-.15,.11,.11,.09,0x2b2240)
 box(toolUV,0,0,-.2,.088,.088,.018,'#9d5cff')
 box(toolUV,0,.04,.02,.038,.012,.04,'#7a42cc');box(toolUV,0,-.042,.04,.11,.1,.1,0x7d5842)
 // Tool 2: 1980s Metal EMF Meter with 5 live 3D LED indicator bars
 const toolEMF=group(held);toolEMF.visible=false
 toolEMF.position.set(-.04,.02,.04);toolEMF.rotation.set(.32,-.28,0)
 box(toolEMF,0,0,0,.15,.22,.055,0x24292e);box(toolEMF,0,.01,.03,.12,.17,.01,0x0f1215)
 box(toolEMF,.05,.15,0,.014,.1,.014,0x595e61)
 box(toolEMF,0,-.09,.02,.12,.09,.09,0x7d5842)
 const emfColors=['#2ec770','#7ae05c','#e6c238','#e67628','#e6261f']
 const emfLeds=emfColors.map((col,k)=>{
  const m=new T.MeshBasicMaterial({color:0x1a1e21})
  const led=new T.Mesh(cube,m);led.scale.set(.085,.02,.015);led.position.set(0,-.05+k*.032,.038)
  toolEMF.add(led);return {mesh:led,mat:m,on:new T.Color(col),off:new T.Color(0x1a1e21)}
 })
 // Tall, gaunt, hunched Night Watchman (Chen Bo) with twitching head, swinging lantern & dragging iron hook
 const h=group(floor),aura=bulb(floor,0,0,0,0xc9411e,3.4,5.4)
 const coat=group(h),uniform=0x0d1218,tatter=0x161b21,trim=0x594226
 const b=(...v)=>box(coat,...v)
 // Hunched narrow torso & tattered long overcoat
 const torso=group(coat,0,1.18,0);torso.rotation.x=.14
 box(torso,0,.02,0,.52,1.06,.3,uniform)
 box(torso,0,.38,.03,.66,.26,.36,uniform)
 box(torso,0,-.52,-.02,.56,.34,.34,tatter)
 box(torso,0,-.08,0,.55,.11,.34,0x141316);box(torso,0,-.08,.18,.13,.09,.02,trim)
 // Gaunt drooping arms (left drags a rusted iron hook/chain, right holds swinging kerosene lantern)
 const armL=group(torso,-.36,.34,.02),armR=group(torso,.36,.34,.02)
 box(armL,0,-.38,.03,.13,.82,.15,uniform);box(armL,0,-.82,.04,.1,.14,.12,0x2b2522)
 // Dragging iron chain & hook on left hand
 for(let k=0;k<5;k++)box(armL,0,-.95-k*.12,.02-k*.02,.03,.1,.03,0x3c3b38)
 box(armL,0,-1.52,-.08,.04,.18,.12,0x4d3428)
 box(armR,0,-.34,.06,.13,.76,.15,uniform);box(armR,0,-.74,.1,.1,.13,.12,0x2b2522)
 const lantern=group(armR,0,-.78,.14)
 box(lantern,0,-.14,0,.05,.24,.05,trim)
 box(lantern,0,-.3,0,.18,.26,.18,'#d95826')
 for(const y of [-.44,-.16])box(lantern,0,y,0,.25,.05,.25,0x261d16)
 for(const n of [-1,1])box(lantern,n*.09,-.3,.09,.024,.28,.024,0x2a2018)
 // Independent gaunt twitching head in deep shadow with faint pinpoint pale-white eye glints
 const head=group(torso,0,.62,.08)
 box(head,0,.14,0,.32,.4,.34,0x0b0d11)
 box(head,0,.36,0,.44,.12,.44,uniform)
 box(head,0,.3,.12,.46,.04,.46,0x11131a)
 for(const n of [-1,1])box(head,n*.075,.15,.172,.032,.022,.012,'#cfc8b8')
 // Asymmetric limping legs
 const legs=[-1,1].map(n=>{const l=group(h,n*.14,.74,0);box(l,0,-.34,0,.17,.68,.2,0x10161d);box(l,0,-.7,.05,.18,.14,.32,0x0c0e12);return l})
 // Grounded tabletop objects in all 6 rooms
 const parts=[]
 const things=rooms.map(i=>{
  const {x,z}=target(i),a=group(floor,x,.925,z)
  a.rotation.y=-side(i)*Math.PI/2
  parts.push(item(a,i))
  return a
 })
 // Hidden UV fluorescent evidence (handprints + kerosene drag trails), visible ONLY under UV Lamp!
 const uvTex=texture(128,128,(c,w,h)=>{
  c.clearRect(0,0,w,h)
  c.fillStyle='#b86bff'
  // Smudged palm + 5 clawed fingers dragged downward
  for(const [ox,oy,sc] of [[38,44,1],[86,74,.82]]){
   c.beginPath();c.ellipse(ox,oy,12*sc,14*sc,0,0,Math.PI*2);c.fill()
   for(let f=-2;f<=2;f++){
    c.fillRect(ox+f*5*sc-2,oy-26*sc+Math.abs(f)*4,3.5*sc,18*sc)
    c.fillStyle='#8c3dff88';c.fillRect(ox+f*5*sc-1,oy+8*sc,2*sc,26*sc);c.fillStyle='#b86bff'
   }
  }
  for(let k=0;k<40;k++){c.fillStyle='#c98cff55';c.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*5,2+Math.random()*3)}
 })
 const mistTex=texture(128,128,(c,w,h)=>{
  const g=c.createRadialGradient(64,64,4,64,64,62)
  g.addColorStop(0,'#b8e4f555');g.addColorStop(.5,'#8cc4db28');g.addColorStop(1,'#8cc4db00')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const sealTex=texture(256,48,(c,w,h)=>{
  c.fillStyle='#781512';c.fillRect(0,0,w,h)
  c.strokeStyle='#c99a5b';c.lineWidth=3;c.strokeRect(3,3,w-6,h-6)
  c.fillStyle='#e6d6b8';c.font='900 24px serif';c.textAlign='center';c.textBaseline='middle'
  c.fillText('七 樓 封 條 · 禁 止 開 啟',w/2,h/2)
 })
 const sealMat=new T.MeshLambertMaterial({map:sealTex})
 const uvClues=[],coldMists=[],sealStrips=[]
 for(const i of rooms){
  const s=side(i),z=roomZ(i)
  const uMat=new T.MeshBasicMaterial({map:uvTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending})
  const uGroup=group(floor)
  // Floor kerosene/handprint smear + inner door-frame handprints
  const uFloor=sheet(uGroup,s*4.9,.032,z,1.9,1.9,uMat);uFloor.rotation.x=-Math.PI/2
  sheet(uGroup,s*2.82,1.35,z+s*1.25,1.25,1.25,uMat,s*Math.PI/2)
  uvClues.push({group:uGroup,mat:uMat})
  // Freezing cold visible mist layers inside cold rooms
  const mGroup=group(floor,s*5.3,1.1,z);mGroup.visible=false
  const mMat=new T.MeshBasicMaterial({map:mistTex,transparent:true,opacity:.32,depthWrite:false})
  for(let k=0;k<3;k++){
   const sp=sheet(mGroup,(k-1)*.9,.15+k*.22,(k%2?-.6:.6),2.8,2.2,mMat,-s*Math.PI/2)
   sp.rotation.y=-s*Math.PI/2+(k-1)*.35
  }
  coldMists.push(mGroup)
  // Physical 3D crossed crimson seal strips across the room iron gate when sealed!
  const sg=group(floor,s*2.48,1.35,z);sg.rotation.y=-s*Math.PI/2;sg.visible=false
  const s1=sheet(sg,0,0,0,2.3,.32,sealMat);s1.rotation.z=.22
  const s2=sheet(sg,0,0,.02,2.3,.32,sealMat);s2.rotation.z=-.22
  sealStrips.push(sg)
 }
 const glow=bulb(floor,0,0,0,0x9e6732,0,3.2)
 const fixedLights=[]
 floor.traverse(o=>{if(o.isPointLight&&o!==glow&&o!==aura&&o!==floorLift.cabLight&&o!==floorLift.shaftLight)fixedLights.push(o)})
 const hallLight=bulb(floor,0,2.95,0,0x85aeb8,5.8,7)
 const roomColors=[0xb07542,0x598d9e,0x49997b,0xa84836,0x4f9162,0xa66f46]
 const proofCam=new T.PerspectiveCamera(45,4/3,.08,12),alarmColor=new T.Color(0xb82418)
 const proofLight=bulb(floor,0,2,0,0xe6d5b3,3.5,3)
 proofLight.visible=false
 const decoyMesh=group(floor,0,.18,0);decoyMesh.visible=false
 box(decoyMesh,0,0,0,.22,.24,.14,0x7d2d1e);box(decoyMesh,0,0,.08,.16,.16,.02,'#bfb08a')
 for(const s of [-1,1])box(decoyMesh,s*.09,.15,0,.08,.06,.08,0x8a6a2a)
 const mimicMesh=avatar(floor,{x:0,z:0,slot:0,name:'同事…？'})
 mimicMesh.a.visible=false
 function photograph(i){
  const o=things[i],q=target(i),section=dress.sections[i],restore=[]
  function set(obj,key,value){const old=obj[key];restore.push(()=>{obj[key]=old});obj[key]=value}
  const film=document.createElement('canvas');film.width=264;film.height=198
  const ctx=film.getContext('2d'),w=canvas.width,h=canvas.height
  const ww=Math.min(w,h*4/3),hh=ww*.75
  try{
   set(o,'visible',true);set(section,'visible',true);set(cam,'visible',false);set(decoyMesh,'visible',false);set(mimicMesh.a,'visible',false)
   for(const {a} of peers.values())set(a,'visible',false)
   proofCam.position.set(q.x-side(i)*1.35,1.52,q.z+.32);proofCam.lookAt(q.x,1.12,q.z)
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
 // Smooth physical camera motion state (damped head-bob, breathing, strafe roll, flashlight sway)
 let bobPhase=0,bobAmp=0,rollCur=0,swayX=0,swayY=0,lastDrawT=0,headTwitch=0,nextTwitch=2,lastRideFloor=-1
 function resize(){
  cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?83:70;cam.updateProjectionMatrix()
  const r=Math.min(1,960/innerWidth,680/innerHeight)*quality
  renderer.setSize(Math.round(innerWidth*r),Math.round(innerHeight*r),false);held.position.x=Math.min(.247,.235*cam.aspect)
 }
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
 function setElevatorDoors(liftObj,open){
  const o=clamp(open,0,1)
  liftObj.leftDoor.position.x=-.72-o*1.22
  liftObj.rightDoor.position.x=.72+o*1.22
 }
 function draw(g,me,pitch,t,moving,brightness,calm=false,strafe=0,ride=null,work=null,tool=0,emfLevel=1){
  adapt()
  const dt=clamp(lastDrawT?t-lastDrawT:.016,0,.1)
  lastDrawT=t
  const riding=!!ride
  const scene=(riding&&ride.t<2.4)?lobby:(g.phase==='floor'?floor:lobby)
  const activeLift=scene===floor?floorLift:lobbyLift
  if(scene===floor)dress(g,me,calm)
  if(cam.parent!==scene)scene.add(cam)
  // Smooth damped head-bobbing + breathing + strafe roll
  const run=!!me.run
  const targetAmp=riding||me.hide!=null||me.held?0:moving?(run?.042:.024):0
  bobAmp+=(targetAmp-bobAmp)*Math.min(1,dt*8.5)
  if(moving&&!riding)bobPhase+=dt*(run?12.2:7.8)
  const breath=calm?0:.007*Math.sin(t*1.65)
  const bobY=calm?0:bobAmp*Math.sin(bobPhase*2)+breath
  const bobX=calm?0:bobAmp*.55*Math.cos(bobPhase)
  const targetRoll=calm||riding||me.hide!=null?0:clamp(-strafe*.018+bobAmp*.18*Math.cos(bobPhase),-.03,.03)
  rollCur+=(targetRoll-rollCur)*Math.min(1,dt*7)
  // Handheld tool natural delayed sway
  const tx=Math.min(.247,.235*cam.aspect)+bobX*.45,ty=(cam.aspect<.8?-.253:-.214)+bobY*.55
  swayX+=(tx-swayX)*Math.min(1,dt*9);swayY+=(ty-swayY)*Math.min(1,dt*9)
  held.position.set(swayX,swayY,-.37)
  held.rotation.z=-rollCur*1.4
  // Switch 3D handheld tools (0 = Torch, 1 = UV Lamp, 2 = EMF Meter)
  toolTorch.visible=tool===0
  toolUV.visible=tool===1
  toolEMF.visible=tool===2
  if(tool===2){
   const pulse=emfLevel>=5?(Math.sin(t*28)>-.2):true
   for(let k=0;k<5;k++){
    const on=k<emfLevel&&pulse
    emfLeds[k].mat.color.copy(on?emfLeds[k].on:emfLeds[k].off)
   }
  }
  const ghost=g.ghost,hidden=me.hide!=null
  const nearGuard=scene===floor&&!riding?Math.max(0,1-dist(ghost,me)/8):0
  const dreadTremor=!calm&&nearGuard>.45?(Math.sin(t*31)*nearGuard*.004):0
  if(riding){
   // Physical 3D elevator ride inside the real metal cabin!
   const rt=ride.t
   const doorOpen=rt<.75?1-rt/.75:rt>2.85?(rt-2.85)/.75:0
   setElevatorDoors(lobbyLift,rt<.75?doorOpen:0)
   setElevatorDoors(floorLift,rt>2.85?doorOpen:0)
   const floorNum=rt<.85?1:rt<2.55?Math.min(7,1+Math.floor((rt-.85)/.27)):7
   if(floorNum!==lastRideFloor){
    lastRideFloor=floorNum
    activeLift.setFloorDisp(floorNum+'F',floorNum===7?'#c93428':'#c97a34')
   }
   const movingCab=rt>=.75&&rt<=2.65
   const jolt=rt>2.55&&rt<2.78?Math.sin((rt-2.55)*28)*.032:0
   const vib=movingCab&&!calm?(Math.sin(t*44)*.005+Math.sin(t*19)*.004):0
   const lightDip=rt>2.58&&rt<2.85?.08:(!calm&&movingCab&&Math.sin(t*23)>.75?.35:1)
   activeLift.cabLight.intensity=(scene===floor?2.6:3.5)*lightDip
   activeLift.cabLight.color.setHex(floorNum===7?0xb0281e:0xb58547)
   if(scene===lobby){
    cam.position.set(0,1.52+vib+jolt,-6.05)
    cam.rotation.set(pitch*.35,Math.PI+Math.sin(t*1.2)*.01,vib*1.8,'YXZ')
   }else{
    cam.position.set(0,1.52+vib+jolt,11.55)
    cam.rotation.set(pitch*.35,Math.sin(t*1.2)*.01,vib*1.8,'YXZ')
   }
   held.visible=false
  }else{
   lastRideFloor=-1
   const canLeave=g.found.length===3||g.sealed!=null
   setElevatorDoors(lobbyLift,1)
   setElevatorDoors(floorLift,canLeave||g.time<4?1:.18)
   lobbyLift.setFloorDisp('1F','#c97a34')
   floorLift.setFloorDisp('7F',canLeave?'#58a885':'#b83628')
   floorLift.cabLight.intensity=canLeave?3.4+Math.sin(t*3)*.6:1.8
   floorLift.cabLight.color.setHex(canLeave?0x489c78:0x9e3528)
   const rightX=Math.cos(me.yaw),rightZ=-Math.sin(me.yaw)
   cam.position.set(me.x+rightX*bobX+dreadTremor,1.54+bobY,me.z+rightZ*bobX)
   cam.rotation.set(pitch+dreadTremor,me.yaw,rollCur,'YXZ')
   held.visible=!hidden&&!me.held
   if(hidden){
    const p=spot(me.hide)
    cam.position.set(p.x,me.hide===2?.72:1.37+breath*.8,p.z+.31*side(me.hide))
    cam.rotation.set(pitch,me.yaw,0,'YXZ')
   }
  }
  // Tool light beam: Torch = warm white 12m, UV = violet 6.8m, EMF = off (dark!)
  if(tool===1){light.color.setHex(0x9a4cff);light.intensity=14;light.distance=6.8;light.angle=.52}
  else{light.color.setHex(0xffe0aa);light.intensity=17;light.distance=12;light.angle=.45}
  light.visible=me.lit&&!riding&&tool!==2
  // Night Watchman hunched asymmetric limp & twitching head animation
  h.visible=scene===floor&&!riding&&dist(ghost,cam.position)>.49
  h.position.set(ghost.x,0,ghost.z);h.rotation.y=ghost.yaw||0
  const still=ghost.stun||ghost.check||ghost.lock!=null||ghost.mode==='search'||ghost.alert
  const speedFreq=ghost.mode==='chase'?11.5:6.2
  const phase=g.time*speedFreq
  const limp=still?0:Math.sin(phase)
  legs[0].rotation.x=limp*.48
  legs[1].rotation.x=Math.max(-.15,-limp*.24)
  coat.position.y=still?0:Math.max(0,-limp)*.07
  coat.rotation.z=ghost.stun?.24:(still?0:limp*.075-.04)
  lantern.rotation.x=still?Math.sin(t*1.8)*.08:Math.sin(phase-.6)*.34
  lantern.rotation.z=Math.sin(t*2.7)*.09
  if(t>nextTwitch){nextTwitch=t+1.4+Math.random()*2.6;headTwitch=(Math.random()<.5?-1:1)*(.22+Math.random()*.28)}
  const targetHeadZ=ghost.stun?-.45:ghost.alert||ghost.mode==='chase'?headTwitch:headTwitch*.45
  head.rotation.z+=(targetHeadZ-head.rotation.z)*Math.min(1,dt*10)
  head.rotation.y=ghost.mode==='search'?Math.sin(t*2.2)*.55:0
  // Lighting & horror flicker
  const economy=quality<.8,age=g.time-g.eventTime
  const dip=calm?0:Math.max(0,1-Math.abs(age-1.65)/1.65)
  const storm=calm?0:Math.max(0,1-Math.abs(g.time%23-7.5)/.75)
  const alarm=calm?0:(g.sealed!=null||g.found.length===3)?.52+.2*Math.sin(g.time*3.2):dip
  const flick=!calm&&Math.sin(t*29)*Math.sin(t*7.3)>.82?.28:1
  const inside=Math.abs(me.x)>2.72
  const ri=clamp(Math.round((7-me.z)/7),0,2)*2+(me.x>0?1:0)
  for(const l of fixedLights)l.visible=!economy
  hallLight.visible=true
  hallLight.position.set(inside?side(ri)*5.82:0,2.63,inside?roomZ(ri):clamp(me.z,-7,9))
  hallLight.color.setHex(inside?roomColors[ri]:0x4d7e7a).lerp(alarmColor,alarm)
  hallLight.intensity=((inside?2.1:economy?2.0:.62)*(1-dip*.8)+alarm*1.3)*flick
  liftGlow.intensity=(g.sealed!=null||g.found.length===3)?3.0+1.2*Math.sin(t*3.2):0
  const lanFlick=!calm&&ghost.mode==='chase'?(Math.sin(t*21)>.4?1.2:.35):(.85+.15*Math.sin(t*9))
  aura.intensity=3.4*lanFlick
  aura.position.set(h.position.x+.42*Math.cos(h.rotation.y)+.5*Math.sin(h.rotation.y),.72,h.position.z+.5*Math.cos(h.rotation.y)-.42*Math.sin(h.rotation.y));aura.visible=!economy&&h.visible
  floor.children[0].intensity=Math.max(.08,(economy?.24:.18)+storm*.22-dip*.12-(!calm?nearGuard*.08*(1+.4*Math.sin(4*t)):0))
  // All 6 rooms have physical props + 3D evidence (NO glowing task beacons!)
  glow.visible=false
  const uvOn=scene===floor&&tool===1&&me.lit&&!riding&&!hidden
  for(const i of rooms){
   const a=things[i],p=parts[i],ev=g.evidence?.[i]
   a.visible=true
   const haunted=i===g.culprit||(ev&&(ev.uv||ev.cold))
   if(haunted){
    if(i===0){p.position.y=Math.sin(t*30)>0?.012:0;p.rotation.z=Math.sin(t*38)*.04}
    else if(i===1){p.rotation.x=-t*(i===g.culprit?1.6:.5)}
    else if(i===2){p.visible=Math.sin(t*19)>-.65}
    else if(i===3){p.position.z=Math.sin(t*4.1)*.18}
    else if(i===4){p.position.y=.04+.03*Math.sin(t*2.4)}
    else if(i===5){p.rotation.y=Math.atan2(me.x-a.position.x,me.z-a.position.z)-a.rotation.y}
   }
   // UV evidence reveals ONLY when shining UV lamp nearby
   const uc=uvClues[i]
   const rCenter={x:side(i)*4.9,z:roomZ(i)}
   const showUV=uvOn&&!!ev?.uv&&dist(me,rCenter)<5.6
   const targetOp=showUV?(.78+.15*Math.sin(t*6)):0
   uc.mat.opacity+=(targetOp-uc.mat.opacity)*Math.min(1,dt*8)
   uc.group.visible=uc.mat.opacity>.02
   // Freezing cold mist visible inside cold rooms
   const cm=coldMists[i]
   cm.visible=scene===floor&&!!ev?.cold
   if(cm.visible){cm.position.y=1.05+.12*Math.sin(t*1.3+i);cm.rotation.y=Math.sin(t*.4+i)*.15}
   // Physical 3D crimson seal strips on iron gate when room is sealed
   sealStrips[i].visible=scene===floor&&g.sealed===i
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
