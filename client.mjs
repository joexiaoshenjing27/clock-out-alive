import {decorate,icon} from './pixels.mjs'
import {world} from './world.mjs'
import {action,game,join,walk,tick,inLift,insideRoom,nearItem,nearDoor,occupied,objects,clamp,dist,target,names,rooms,side,roomZ,whispers,titleFor,shop,archives,investigations} from './rules.mjs'
import {soundscape} from './soundscape.mjs'
import {shelters,nearHide,rescueTarget,exitSpot} from './night.mjs'
const $=id=>document.getElementById(id),show=(id,v=true)=>$(id).hidden=!v
decorate()
const canvas=$('view'),keys=new Set(),touch=matchMedia('(pointer:coarse)').matches
let g,me,draw,solo=false,conn=null,phase='',nickname='',yaw=0,pitch=0,joy=[0,0],drag=null
let muted=false,vol=.5,sense=1,brightness=1.06,audio,master,steps=0,transit=0,alertUntil=0
let now=0,last=performance.now(),activeModal='',raf
let ambient,calm=matchMedia('(prefers-reduced-motion: reduce)').matches,photos=[],photoUntil=0,lastPing=-1,lastMimic=-30
let ride=null,work=null,workSoundAt=0,touchHold=false,tool=0,emfLevel=1,emfBeepAt=0,sealWork=null,sealHold=false,notes={},lastSealAt=-30
const loadBank=()=>{try{return Math.max(0,Number(localStorage.getItem('coa_bank'))||0)}catch{return 0}}
const saveBank=v=>{try{localStorage.setItem('coa_bank',String(Math.max(0,Math.floor(v||0))))}catch{}}
const loadSolved=()=>{try{return Math.max(0,Number(localStorage.getItem('coa_solved'))||0)}catch{return 0}}
const saveSolved=v=>{try{localStorage.setItem('coa_solved',String(Math.max(0,Math.floor(v||0))))}catch{}}
function tone(hz,len,amp=.12,type='sine',offset=0,to=hz){
 if(!audio||muted)return
 const o=audio.createOscillator(),a=audio.createGain(),t=audio.currentTime+offset
 o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+len)
 a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(amp,t+.015);a.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(a).connect(master);o.start(t);o.stop(t+len+.05)
}
function sound(){
 if(!audio&&window.AudioContext){audio=new AudioContext();master=audio.createGain();master.connect(audio.destination);ambient=soundscape(audio,master)}
 if(audio){audio.resume().catch(()=>{});master.gain.value=muted?0:vol}
}
function ding(){tone(392,.42,.1,'sine',0,370);tone(294,.65,.08,'triangle',.14,277)}
document.addEventListener('click',e=>{if(e.target.closest('button')){sound();tone(190,.08,.07,'triangle',0,120)}},true)
function setVolume(value){
 muted=value===0
 if(!muted)vol=value
 sound()
 $('mute').innerHTML=icon(muted?'silent':'audio')
 $('mute').ariaLabel=muted?'開啟聲音':'靜音'
 if(!muted)tone(325,.2)
}
$('mute').onclick=()=>setVolume(muted?vol:0)
function clear(){keys.clear();joy=[0,0];drag=null;touchHold=false;sealHold=false;$('pad').firstElementChild.style.transform=''}
function modal(mode,title,body){
 clear();activeModal=mode;show('overlay');$('heading').textContent=title;$('content').innerHTML=body
 if(document.pointerLockElement)document.exitPointerLock()
}
function close(){
 if(!g&&conn)disconnect()
 activeModal='';show('overlay',false);$('content').replaceChildren()
}
$('close').onclick=close
$('overlay').onclick=e=>{if(e.target===$('overlay'))close()}
function guide(){
 modal('how','',[
  '<div class="demo-grid">',
  '<div class="demo-card"><div class="demo-orb" style="background:#9a4cff;box-shadow:0 0 18px #9a4cff"></div><div class="demo-frame" style="border-color:#9a4cff"></div><div class="tag"><kbd>2</kbd>'+icon('uv')+'</div></div>',
  '<div class="demo-card"><div class="demo-ring"></div><div class="demo-guard"></div><div class="tag"><kbd>3</kbd>'+icon('wave')+'</div></div>',
  '<div class="demo-card"><div class="demo-sweep"></div><div class="demo-slit"></div><div class="tag"><kbd>R</kbd>'+icon('seal')+'</div></div>',
  '<div class="demo-card"><div class="demo-beam"></div><div class="demo-foe"></div><div class="tag"><kbd>1</kbd>'+icon('torch')+'</div></div>',
  '</div>',
  '<button class="primary" id="ok">OK</button>'
 ].join(''))
 $('ok').onclick=()=>g?pause():close()
}
$('how').onclick=guide
function options(){
 modal('options','設定',[['vol','音量',0,100,muted?0:vol*100],['sense','靈敏度',35,200,sense*100],['bright','亮度',70,155,brightness*100]].map(([k,n,min,max,v])=>'<label>'+n+'<input id="'+k+'" type="range" min="'+min+'" max="'+max+'" value="'+v+'"></label>').join('')+'<label>減少閃爍<input id="calm" type="checkbox"></label><button class="primary" id="done">完成</button>')
 $('calm').checked=calm;$('calm').onchange=e=>{calm=e.target.checked}
 $('vol').oninput=e=>setVolume(e.target.value/100)
 $('sense').oninput=e=>sense=e.target.value/100
 $('bright').oninput=e=>{brightness=e.target.value/100;$('home').style.filter='brightness('+brightness+')';canvas.style.filter='brightness('+brightness+')'}
 $('done').onclick=()=>g?pause():close()
}
$('settings').onclick=options
function pause(){
 if(!g||g.phase==='pay'||transit>now)return
 modal('pause',solo?'已暫停':g.code,'<button id="resume" class="primary">繼續</button><button id="controls">演示</button><button id="opts">設定</button><button id="leave">離開</button>')
 $('resume').onclick=close;$('controls').onclick=guide;$('opts').onclick=options;$('leave').onclick=quit
}
$('pause').onclick=pause
function quit(){
 ambient?.stop()
 disconnect();clear();g=me=null;phase='';transit=0;ride=null;work=null;sealWork=null;tool=0;notes={};lastSealAt=-30;close()
 if(document.pointerLockElement)document.exitPointerLock()
 for(const id of ['end','view','hud','transit'])show(id,false)
 show('home');show('tools')
}
function fail(message){
 quit();modal('error','連線失敗','<p id="message"></p><button id="back" class="primary">返回</button>');$('message').textContent=message;$('back').onclick=close
}
function init(){
 if(!draw)try{draw=world(canvas)}catch(err){console.error(err);fail('無法啟動 WebGL 2。');return false}
 return true
}
function roomForm(create){
 modal('form',create?'開房':'加入','<form id="form"><label>代號<input id="name" maxlength="12" placeholder="選填" autocomplete="off"></label>'+(create?'':'<label>房間碼<input id="pin" maxlength="6" minlength="6" placeholder="6 位代碼" autocomplete="off" required></label>')+'<div id="err" role="status"></div><button class="primary" id="go">'+(create?'開房':'加入')+'</button></form>')
 $('name').value=nickname
 if(!create)$('pin').focus()
 $('form').onsubmit=e=>{
  e.preventDefault();if(conn||!init())return
  sound();nickname=$('name').value.trim()
  $('go').textContent='…';$('go').disabled=true;$('err').textContent=''
  connect({hello:true,create,name:nickname,code:create?'':$('pin').value.trim().toUpperCase()})
 }
}
$('create').onclick=()=>roomForm(true);$('join').onclick=()=>roomForm(false)
$('single').onclick=()=>{
 if(!init())return
 solo=true;g=game();g.bank=loadBank();g.solved=loadSolved();join(g,'solo',nickname);me=g.players[0];switchPhase()
}
function buyItem(id){
 if(!g||phase!=='lobby')return
 const intent={buy:id}
 if(solo){action(g,me,intent);saveBank(g.bank);openShop()}
 else if(conn?.ws?.readyState===1)conn.ws.send(JSON.stringify(pose(intent)))
 else if(conn)conn.act=intent
}
function openShop(){
 if(!g||phase!=='lobby')return
 const bank=g.bank||0
 const rows=shop.map(it=>{
  const owned=g.gear?.includes(it.id),afford=bank>=it.cost
  return '<div class="gear-item"><div><b>'+it.name+'</b> · ￥'+it.cost+'<small>'+it.desc+'</small></div><button type="button" data-buy="'+it.id+'"'+(owned||!afford?' disabled':'')+'>'+(owned?'已配':'購買')+'</button></div>'
 }).join('')
 modal('shop','裝備 ￥'+bank,rows+'<button class="primary" id="shopClose">返回</button>')
 for(const b of $('content').querySelectorAll('[data-buy]'))b.onclick=()=>buyItem(b.dataset.buy)
 $('shopClose').onclick=close
}
$('shopBtn').onclick=openShop
function notice(s,seconds=2.2){$('notice').textContent=s;alertUntil=now+seconds}
function clueListHtml(){
 const list=g.found.map(i=>g.clues?.[i]).filter(Boolean)
 if(!list.length)return ''
 return '<div class="clue-list">'+list.map(c=>'<div class="clue-row '+c.kind+'"><i>'+(c.kind==='x'?'✕':'●')+'</i><span>'+c.tag+'</span></div>').join('')+'</div>'
}
function evidence(i){
 const fx=$('flashfx');fx.classList.remove('snap');void fx.offsetWidth;fx.classList.add('snap')
 const pic=draw.photograph(i),paper=document.createElement('figure'),cap=document.createElement('figcaption')
 paper.className='film'
 const clue=g.clues?.[i]
 cap.innerHTML='70'+(i+1)+(clue?'<small class="'+clue.kind+'">'+(clue.kind==='x'?'✕ ':'● ')+clue.tag+'</small>':'')
 paper.append(pic,cap);photos.push(paper)
 $('snapshot').replaceChildren(paper);photoUntil=now+3.2;show('snapshot')
}
function accuse(roomIdx){
 if(!g||phase!=='pay'||g.verdict!=null)return
 const intent={accuse:roomIdx}
 if(solo){
  action(g,me,intent);saveBank(g.bank);saveSolved(g.solved)
  if(g.verdict?.right){ding();tone(1050,.85,.14,'triangle',.22)}
  else tone(155,.55,.15,'sawtooth',0,92)
  renderPay()
 }else if(conn?.ws?.readyState===1)conn.ws.send(JSON.stringify(pose(intent)))
 else if(conn)conn.act=intent
}
function renderPay(){
 const s=Math.floor(g.time),solved=Math.min(archives.length,g.solved||0)
 const parts=['<div class="case-meta"><span>'+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+'</span><span>卷宗 '+solved+'/'+archives.length+'</span></div>']
 const clues=clueListHtml()
 if(clues)parts.push(clues)
 if(g.verdict==null&&g.tasks?.length){
  parts.push('<div class="accuse-box"><div class="accuse-title">指認鎖門者</div><div class="accuse-row">'+g.tasks.map(i=>'<button type="button" data-accuse="'+i+'">70'+(i+1)+'</button>').join('')+'</div></div>')
 }else if(g.verdict){
  if(g.verdict.right){
   const note=archives[Math.min(archives.length-1,Math.max(0,(g.solved||1)-1))]
   parts.push('<div class="verdict ok">檔案已封存 · 70'+(g.verdict.truth+1)+'<b>+￥200</b></div><div class="archive-note">'+note+'</div>')
  }else{
   parts.push('<div class="verdict bad">誤判 · 真兇 70'+(g.verdict.truth+1)+'<span>仍在 7F</span></div>')
  }
 }
 parts.push('<div class="row">合計<b>￥'+g.pay+'</b></div><div class="row">經費<span>￥'+(g.bank||0)+'</span></div>')
 $('report').innerHTML=parts.join('')
 const album=document.createElement('div');album.className='album';album.append(...photos);$('report').firstElementChild.after(album)
 for(const b of $('report').querySelectorAll('[data-accuse]'))b.onclick=()=>accuse(Number(b.dataset.accuse))
 for(const p of g.players){
  const row=document.createElement('div');row.className='row'
  const who=document.createElement('div');who.textContent=p.name
  const tag=titleFor(p)
  if(tag){const em=document.createElement('em');em.className='badge';em.textContent=tag;who.append(em)}
  const n=document.createElement('span');n.textContent=p.count?p.count+'/3':'';row.append(who,n);$('report').append(row)
 }
}
function switchPhase(){
 show('snapshot',false);photoUntil=0;lastPing=-1;lastMimic=-30;$('notice').textContent='';alertUntil=0
 work=null;sealWork=null;touchHold=false;sealHold=false;lastSealAt=-30
 phase=g.phase;clear();yaw=pitch=0;close();show('tools',false);show('home',false)
 show('hud',phase!=='pay');show('view',phase!=='pay');show('end',phase==='pay')
 show('transit',false)
 if(phase==='floor'){
  photos=[];notes={};setTool(0,true);$('report').replaceChildren()
  ride={t:0,motor:false,arrive:false,open:false,floor:1}
  transit=now+3.6
  ambient?.elevator('close')
 }else{
  ride=null;transit=0;setTool(0,true)
  if(phase==='pay'){
   if(solo){saveBank(g.bank);saveSolved(g.solved)}
   ding()
   if(document.pointerLockElement)document.exitPointerLock()
   renderPay()
  }
 }
}
function changes(found,held,hadVerdict=false){
 if(g.phase!==phase){switchPhase();return}
 if(activeModal==='shop')openShop()
 if(phase==='pay'&&!hadVerdict&&g.verdict){
  if(g.verdict.right){ding();tone(1050,.85,.14,'triangle',.22)}
  else tone(155,.55,.15,'sawtooth',0,92)
  renderPay()
 }
 if(phase==='floor'&&g.sealAt>lastSealAt&&g.sealAt>0){
  lastSealAt=g.sealAt
  if(g.sealed!=null){
   ambient?.sealFx(true)
   if(solo){saveBank(g.bank);saveSolved(g.solved)}
   notice('兇室 70'+(g.sealed+1)+' 已封 · 速返升降機',3.5)
  }else{
   ambient?.sealFx(false)
   notice('封錯房間 · 它過來了',2.8)
  }
 }
 if(g.found.length>found&&g.sealed==null){
  for(const i of g.found.slice(found))evidence(i)
 }
 if(g.mimicEvent>lastMimic&&g.mimicEvent>0){
  lastMimic=g.mimicEvent
  tone(330,.38,.09,'sine',0,196);tone(247,.52,.07,'triangle',.12,147)
 }
 const latest=g.pings?.at(-1)
 if(latest&&latest.at>lastPing){lastPing=latest.at;if(latest.id!==me.id)tone(880,.08,.06,'sine',0,660)}
 if(!held&&me.held>0){clear();tone(240,.46,.14,'triangle',0,85)}
}
const raw=window.roomBase
const api=raw.startsWith('__PORT_')?location.origin:new URL(raw.replace(/\/$/,'')+'/',location.href).href.replace(/\/$/,'')
function disconnect(){
 const c=conn;conn=null
 if(!c)return
 clearInterval(c.timer);clearTimeout(c.timeout)
 if(c.ws)c.ws.close()
 if(c.token)fetch(api+'/sync',{method:'POST',body:JSON.stringify({token:c.token,leave:true}),keepalive:true}).catch(()=>{})
}
function pose(act=false){
 return {x:me.x,z:me.z,lit:me.lit,yaw,phase,round:g.round,act,run:me.run,serial:me.serial}
}
function receive(c,msg){
 if(conn!==c)return
 if(msg.error){
  if(g)return fail(msg.error)
  disconnect();$('err').textContent=msg.error;$('go').disabled=false;$('go').textContent='重試';return
 }
 c.id=msg.id||c.id;c.token=msg.token||c.token;c.code=msg.g?.code||c.code
 const player=msg.g.players.find(p=>p.id===c.id)
 if(!player)return fail('已離開房間')
 const found=g?.found.length||0,held=me?.held||0,hadVerdict=!!g?.verdict
 if(me&&phase===msg.g.phase&&me.serial===player.serial&&player.hide==null&&!player.held&&dist(player,me)<2.4){
  const smooth={...player};walk(smooth,me.x-player.x,me.z-player.z,phase==='floor',msg.g.doors)
  if(dist(smooth,me)<.15){player.x=me.x;player.z=me.z}
  player.lit=me.lit
 }
 const count=g?.players.length
 g=msg.g;me=player;changes(found,held,hadVerdict)
 if(count&&count!==g.players.length&&phase!=='pay')notice(count<g.players.length?'隊友加入':'隊友離開',1.4)
}
function connect(hello){
 solo=false
 const c=conn={act:false,code:hello.code||''}
 const qs=()=>c.code?'?code='+encodeURIComponent(c.code):hello.create?'?create=1':''
 async function polling(){
  if(c.poll||c!==conn)return
  c.poll=true;clearTimeout(c.timeout);c.ws?.close();c.ws=null
  while(conn===c){
   try{
    const body=c.token?{token:c.token,...pose(c.act)}:hello;c.act=false
    const resp=await fetch(api+'/sync'+qs(),{method:'POST',body:JSON.stringify(body),signal:AbortSignal.timeout(7500)})
    if(!resp.ok)throw Error()
    receive(c,await resp.json())
   }catch{if(conn===c)fail('聯機服務暫時無法連線，可先選擇單人值班。');return}
  await new Promise(r=>setTimeout(r,85))
  }
 }
 try{
  const ws=c.ws=new WebSocket(api.replace(/^http/,'ws')+'/ws'+qs())
  c.timeout=setTimeout(()=>{if(!c.id)polling()},3800)
  ws.onopen=()=>{if(!c.poll)ws.send(JSON.stringify(hello))}
  ws.onmessage=e=>{
   if(conn!==c||c.poll)return
   clearTimeout(c.timeout);receive(c,JSON.parse(e.data))
   if(!c.timer&&conn===c)c.timer=setInterval(()=>{if(ws.readyState===1&&me)ws.send(JSON.stringify(pose()))},65)
  }
  ws.onclose=()=>{if(conn===c&&!c.poll){if(c.id)fail('連線中斷，請重新加入。');else polling()}}
  ws.onerror=()=>{if(!c.id)polling()}
 }catch{polling()}
}
function submitIntent(intent){
 if(solo){const f=g.found.length;action(g,me,intent===true?null:intent);changes(f,me.held)}
 else if(conn?.ws?.readyState===1)conn.ws.send(JSON.stringify(pose(intent)))
 else if(conn)conn.act=intent
}
function act(){
 if(!g||activeModal||transit>now)return
 if(me.held)return
 const door=nearDoor(me,g),i=nearItem(me,g),q=phase==='floor'&&rescueTarget(g,me),s=phase==='floor'?nearHide(me,g):null
 // Tabletop anomalies use hold-to-investigate (handled in update loop) instead of instant photo!
 if(me.hide==null&&!q&&s==null&&i!=null)return
 const intent=me.hide!=null?{exit:true}:q?{rescue:q.id}:s!=null?{hide:s}:door!=null?{index:door,open:!g.doors[door]}:true
 if(intent.index!=null&&g.doors[door]&&occupied(g,door))return
 if(phase!=='pay'&&intent===true&&(!inLift(me,phase==='floor')||(phase==='floor'&&g.found.length<3)))return
 tone(260,.1,.08,'triangle',0,180)
 submitIntent(intent)
}
$('again').onclick=act;$('quit').onclick=quit
function flash(){if(me&&me.hide==null&&!me.held&&!activeModal){me.lit=!me.lit;tone(180,.07,.14,'square',0,90)}}
function sendPing(idx){
 if(!running()||phase!=='floor'||solo||g.time-(me.pingAt??-10)<5)return
 const intent={ping:idx}
 tone(740,.06,.06,'triangle',0,920)
 if(conn?.ws?.readyState===1)conn.ws.send(JSON.stringify(pose(intent)))
 else if(conn)conn.act=intent
}
function useDecoy(){
 if(!running()||phase!=='floor'||me.held||me.hide!=null||!me.decoy||g.decoy)return
 const intent={decoy:true}
 tone(520,.1,.09,'triangle',0,780)
 if(solo)action(g,me,intent)
 else if(conn?.ws?.readyState===1)conn.ws.send(JSON.stringify(pose(intent)))
 else if(conn)conn.act=intent
}
function setTool(n,silent=false){
 tool=((n%3)+3)%3
 for(const b of $('gearbar').querySelectorAll('[data-tool]'))b.classList.toggle('on',Number(b.dataset.tool)===tool)
 if(me&&me.hide==null&&!me.held)me.lit=tool!==2
 if(!silent)tone(tool===2?480:tool===1?310:220,.06,.08,'square',0,tool===2?620:150)
}
let boardOpen=false,lastBoard='',lastPrompt='',lastThreat='',lastUse=''
function toggleBoard(v){boardOpen=v==null?!boardOpen:!!v;show('board',boardOpen&&!!g&&phase!=='pay')}
$('slots').onclick=()=>toggleBoard()
$('decoyBtn').onclick=useDecoy
for(const b of $('pings').querySelectorAll('button'))b.onclick=()=>sendPing(Number(b.dataset.ping))
for(const b of $('gearbar').querySelectorAll('[data-tool]'))b.onclick=()=>{if(running())setTool(Number(b.dataset.tool))}
$('sealBtn').onpointerdown=()=>{if(running())sealHold=true}
$('sealBtn').onpointerup=$('sealBtn').onpointercancel=$('sealBtn').onpointerleave=()=>{sealHold=false}
$('flash').onclick=flash
$('use').onpointerdown=()=>{touchHold=true;act()}
$('use').onpointerup=$('use').onpointercancel=$('use').onpointerleave=()=>{touchHold=false}
function running(){return g&&!activeModal&&phase!=='pay'&&now>=transit&&!ride}
window.addEventListener('wheel',e=>{if(running()&&phase==='floor')setTool(tool+(e.deltaY>0?1:-1))},{passive:true})
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat){if(boardOpen){toggleBoard(false);return}if(activeModal)close();else pause();return}
 if(e.code==='Tab'&&running()){e.preventDefault();if(!e.repeat)toggleBoard();return}
 if(!running()||e.altKey||e.ctrlKey||e.metaKey)return
 if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault()
 keys.add(e.code)
 if(!e.repeat){
  if(e.code==='KeyE')act()
  if(e.code==='KeyF')flash()
  if(e.code==='KeyB'&&phase==='lobby')openShop()
  if(e.code==='KeyQ'&&phase==='floor')useDecoy()
  if(e.code==='Digit1'&&phase==='floor')setTool(0)
  if(e.code==='Digit2'&&phase==='floor')setTool(1)
  if(e.code==='Digit3'&&phase==='floor')setTool(2)
  if(e.code==='KeyZ')sendPing(0)
  if(e.code==='KeyX')sendPing(1)
 }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',clear)
window.addEventListener('pagehide',disconnect)
canvas.onpointerdown=e=>{
 if(!running())return
 if(boardOpen)toggleBoard(false)
 drag=e.pointerId;canvas.setPointerCapture(drag)
 if(e.pointerType==='mouse'&&window.top===window&&canvas.requestPointerLock&&!document.pointerLockElement){
  try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
 }
}
document.addEventListener('pointermove',e=>{
 if(running()&&(document.pointerLockElement===canvas||drag===e.pointerId)){
  const k=sense*(e.pointerType==='touch'?.006:.0036)
  yaw-=e.movementX*k;pitch=clamp(pitch-e.movementY*k,-1.28,1.28)
 }
})
canvas.onlostpointercapture=()=>drag=null
let wasLocked=false
document.addEventListener('pointerlockchange',()=>{const lock=document.pointerLockElement===canvas;if(wasLocked&&!lock&&running())pause();wasLocked=lock})
const pad=$('pad')
function stick(e){
 const r=pad.getBoundingClientRect(),x=e.clientX-r.left-55,z=e.clientY-r.top-55,l=Math.max(35,Math.hypot(x,z))
 joy=[x/l,z/l];pad.firstElementChild.style.transform='translate('+joy[0]*34+'px,'+joy[1]*34+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);stick(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))stick(e)}
pad.onlostpointercapture=()=>{joy=[0,0];pad.firstElementChild.style.transform=''}
function renderBoard(floor,done,ready){
 if(!boardOpen){show('board',false);return}
 show('board',true)
 const noteKey=rooms.map(i=>notes[i]||0).join('')
 const key=phase+':'+g.sealed+':'+(g.wrongSeals||[]).join(',')+':'+noteKey+':'+ready+':'+g.players.length
 if(key===lastBoard)return
 lastBoard=key
 const cell=i=>{
  const sealed=g.sealed===i,wrong=g.wrongSeals?.includes(i),m=notes[i]||0
  const cls=floor?(sealed?'sealed':wrong?'wrong':m===1?'mark':m===2?'elim':''):''
  return '<div class="clip-room '+cls+'" data-room="'+i+'">70'+(i+1)+'</div>'
 }
 const mapHtml=floor?[
  '<div class="clip-map">',
  cell(4),'<div class="clip-hall"></div>',cell(5),
  cell(2),'<div class="clip-hall"></div>',cell(3),
  cell(0),'<div class="clip-hall"></div>',cell(1),
  '<div class="clip-lift '+(done?'go':'')+'">'+icon('lift')+'<span>'+(done?ready+'/'+g.players.length:'1F')+'</span></div>',
  '</div>'
 ].join(''):'<div class="clip-map"><div class="clip-lift go">'+icon('lift')+'<span>7F '+ready+'/'+g.players.length+'</span></div></div>'
 $('board').innerHTML=[
  '<div class="clip-head"><span>7F · 驗鬼手冊</span><span>'+(g.sealed!=null?'已封 70'+(g.sealed+1):'尋兇室')+'</span></div>',
  mapHtml,
  '<div class="clip-keys">',
  '<span><kbd>1</kbd>'+icon('torch')+'</span>',
  '<span><kbd>2</kbd>'+icon('uv')+'</span>',
  '<span><kbd>3</kbd>'+icon('wave')+'</span>',
  '<span><kbd>R</kbd>'+icon('seal')+'</span>',
  '</div>'
 ].join('')
 for(const el of $('board').querySelectorAll('[data-room]')){
  el.onclick=()=>{
   const r=Number(el.dataset.room)
   notes[r]=((notes[r]||0)+1)%3
   lastBoard='';renderBoard(floor,done,ready)
  }
 }
}
function hud(){
 const floor=phase==='floor',done=g.sealed!=null||g.found.length===3,lift=inLift(me,floor),ready=g.players.filter(p=>p.ready).length
 const door=nearDoor(me,g),room=floor?rooms.find(n=>insideRoom(me,n)):null
 const sealRoom=floor&&g.sealed==null?(room!=null?room:door!=null?door:null):null
 const canSeal=sealRoom!=null&&!g.wrongSeals?.includes(sealRoom)&&me.hide==null&&!me.held&&!ride
 const h=g.ghost,s=floor?nearHide(me,g):null,q=floor&&rescueTarget(g,me),hidden=me.hide!=null
 const seen=h.target===me.id,marked=seen&&h.mode==='inspect',dg=floor?dist(h,me):99
 const urgent=!!me.held||marked||(seen&&h.mode==='chase')
 const dread=floor&&!urgent&&dg<7.5&&!h.stun
 const cold=floor&&!ride&&room!=null&&!!g.evidence?.[room]?.cold
 $('hud').classList.toggle('concealed',hidden)
 $('hud').classList.toggle('urgent',urgent)
 $('hud').classList.toggle('dread',dread)
 $('hud').classList.toggle('cold',cold)
 $('hud').classList.toggle('immune',!!me.immune&&!urgent)
 show('stamp',!!me.held);show('slit',hidden)
 if(me.held)$('heldRing').style.strokeDashoffset=String(113.1*(1-Math.min(1,me.held/6)))
 show('pings',floor&&!solo)
 show('gearbar',floor&&!ride&&!hidden&&!me.held)
 $('sealBtn').disabled=!canSeal
 $('sealBtn').classList.toggle('active',!!sealWork)
 show('shopBtn',!floor)
 show('decoyBtn',floor&&me.decoy>0&&!hidden&&!me.held&&!g.decoy)
 if(floor&&!solo){
  const wait=Math.ceil(5-(g.time-(me.pingAt??-10)))
  for(const b of $('pings').querySelectorAll('button'))b.disabled=wait>0
 }
 if(hidden&&$('slit').dataset.kind!==String(me.hide))$('slit').dataset.kind=me.hide
 // Top-left 3 slots reflect the 3 evidence/seal state
 const slots=$('slots')
 show('slots',floor)
 if(floor){
  slots.classList.toggle('done',done)
  const litCount=done?3:(tool===2&&emfLevel>=5?2:tool===1&&room!=null&&g.evidence?.[room]?.uv?1:0)
  for(let k=0;k<3;k++)slots.children[k].classList.toggle('on',k<litCount||done)
 }
 // Pure-icon threat indicator
 let tCls='',tHtml=''
 if(floor&&!me.held){
  if(marked||h.alert===me.id||(h.mode==='chase'&&seen)){tCls='eye';tHtml=icon('eye')}
  else if(h.stun){tCls='stun';tHtml=icon('torch')}
  else if(h.lock!=null){tCls='lock';tHtml=icon('lock')+'<span>70'+(h.lock+1)+'</span>'}
  else if(h.mode==='listen'||h.mode==='lost'||h.mode==='search'||dg<7){tCls='wave';tHtml=icon('wave')}
  if(h.cool>0&&!hidden){
   const pct=Math.max(0,Math.min(100,Math.round((1-h.cool/(g.gear?.includes('battery')?7:12))*100)))
   tHtml+='<span class="bar"><b style="width:'+pct+'%"></b></span>'
  }
 }
 const tKey=tCls+'|'+tHtml
 if(tKey!==lastThreat){
  lastThreat=tKey
  const el=$('threat')
  el.className=tCls;el.innerHTML=tHtml;show('threat',!!tHtml)
 }
 // Diegetic icon-first interaction prompt near crosshair
 let pHtml='',pDanger=false,useIcon='gate'
 const keycap=touch?'':'<kbd>E</kbd>'
 if(!me.held&&!ride){
  if(sealWork){
   const pct=Math.min(100,Math.floor(sealWork.pct*100))
   pHtml='<kbd>R</kbd>'+icon('seal')+'<span>封 70'+(sealWork.room+1)+'</span><span class="prog"><b style="width:'+pct+'%"></b></span>'
   useIcon='seal'
  }else if(hidden){
   const ok=!!exitSpot(g,me)
   pHtml=(ok?keycap:'')+icon(ok?'exit':'lock');pDanger=!ok;useIcon='exit'
  }else if(q){
   pHtml=keycap+icon('rescue')+(me.rescue?'<span class="prog"><b style="width:'+Math.floor(me.help/1.5*100)+'%"></b></span>':'');useIcon='rescue'
  }else if(s!=null){
   const busy=g.players.some(p=>p.hide===s)
   pHtml=(busy?'':keycap)+icon(busy?'lock':'hide');pDanger=busy;useIcon='hide'
  }else if(door!=null&&h.relock===door&&h.until>g.time){
   pHtml=icon('lock');pDanger=true;useIcon='gate'
  }else if(door!=null&&(!g.doors[door]||!occupied(g,door))){
   pHtml=keycap+icon('gate');useIcon='gate'
  }else if(lift&&(!floor||done)){
   pHtml=keycap+icon('lift')+(g.players.length>1?'<span>'+ready+'/'+g.players.length+'</span>':'');useIcon='lift'
  }
 }
 const pKey=(pDanger?'1':'0')+'|'+pHtml
 if(pKey!==lastPrompt){
  lastPrompt=pKey
  const el=$('prompt')
  el.classList.toggle('danger',pDanger);el.innerHTML=pHtml;show('prompt',!!pHtml)
 }
 if(useIcon!==lastUse){lastUse=useIcon;$('use').innerHTML=icon(useIcon)}
 renderBoard(floor,done,ready)
 const calls=floor&&!solo&&g.pings?.length?g.pings.map(m=>m.name+'：'+m.text).join(' · '):''
 const data={
  loc:(ride?'7F ▲':floor?(room!=null?'70'+(room+1):'7F'):'1F')+(solo?'':' · '+g.code),
  party:solo?'':g.players.map(p=>(p.ready?'✓':'')+p.name+(p.held?' !':p.hide!=null?' [ ]':'')).join(' · '),
  bankTag:'￥'+(g.bank||0),
  calls
 }
 for(const [id,s] of Object.entries(data))if($(id).textContent!==s)$(id).textContent=s
 if(now>alertUntil)$('notice').textContent=''
 if(photoUntil&&now>photoUntil){show('snapshot',false);photoUntil=0}
}
let lastHide=null,baseYaw=0
function update(dt){
 now+=dt
 ambient?.step(g,me,activeModal||document.hidden||!!ride)
 if(!g||phase==='pay')return
 if(ride){
  ride.t+=dt
  if(!ride.motor&&ride.t>=.75){ride.motor=true;ambient?.elevator('motor')}
  if(ride.t>=.85&&ride.t<2.55){
   const f=Math.min(7,1+Math.floor((ride.t-.85)/.27))
   if(f>ride.floor){ride.floor=f;ambient?.elevator('floor')}
  }
  if(!ride.arrive&&ride.t>=2.58){ride.arrive=true;ambient?.elevator('arrive')}
  if(!ride.open&&ride.t>=2.85){ride.open=true;ambient?.elevator('open')}
  if(ride.t>=3.6){ride=null;transit=0}
 }
 if(transit&&now>=transit&&!ride){transit=0;show('transit',false)}
 if(activeModal&&solo)return
 let moving=false,strafe=0
 if(running()){
  const key=n=>Number(keys.has(n))
  yaw+=(key('ArrowLeft')-key('ArrowRight'))*dt*2.26*sense
  pitch=clamp(pitch+(key('ArrowUp')-key('ArrowDown'))*dt*1.68*sense,-1.28,1.28)
  if(me.hide!==lastHide){
   lastHide=me.hide;pitch=0
   if(me.hide!=null){baseYaw=yaw=me.hide%2?.54:-Math.PI+.54;clear()}
  }
  if(me.hide!=null){yaw=clamp(yaw,baseYaw-.75,baseYaw+.75);pitch=clamp(pitch,-.3,.3)}
  me.yaw=yaw
  let x=key('KeyD')-key('KeyA')+joy[0],z=key('KeyS')-key('KeyW')+joy[1]
  strafe=x
  const l=Math.hypot(x,z),run=key('ShiftLeft')||key('ShiftRight')||(touch&&Math.hypot(...joy)>.96),speed=(run?5.3:3.25)*dt/Math.max(l,1)
  moving=l>.07&&me.hide==null&&!me.held
  me.run=!!run&&moving
  if(moving){
   walk(me,(x*Math.cos(yaw)+z*Math.sin(yaw))*speed,(z*Math.cos(yaw)-x*Math.sin(yaw))*speed,phase==='floor',g.doors)
   if(!inLift(me,phase==='floor'))me.ready=false
   if(now>steps){tone(82,.14,.11,'triangle',0,36);steps=now+(run?.29:.45)}
  }
  // Live EMF reading based on current room, nearby room doorway bleed, and Watchman interference
  if(phase==='floor'){
   const curRoom=rooms.find(n=>insideRoom(me,n))
   let lvl=1
   if(curRoom!=null&&g.evidence?.[curRoom])lvl=g.evidence[curRoom].emf
   else{
    for(const r of rooms){
     const ev=g.evidence?.[r]
     if(ev&&ev.emf>2&&dist(me,{x:side(r)*2.8,z:roomZ(r)})<3.4)lvl=Math.max(lvl,Math.min(3,ev.emf-2))
    }
   }
   if(dist(me,g.ghost)<5.5)lvl=Math.min(5,lvl+2)
   emfLevel=lvl
   if(tool===2&&me.hide==null&&!me.held&&now>=emfBeepAt&&emfLevel>=2){
    ambient?.emfBeep(emfLevel)
    emfBeepAt=now+(emfLevel>=5?.16:emfLevel>=3?.38:.68)
   }
  }else emfLevel=1
  // Hold R (or seal button) inside/at doorway of a room for 1.8s to physically seal it!
  const sealTarget=phase==='floor'&&g.sealed==null&&me.hide==null&&!me.held?(rooms.find(n=>insideRoom(me,n))??nearDoor(me,g)??null):null
  const holdingSeal=(keys.has('KeyR')||sealHold)&&sealTarget!=null&&!g.wrongSeals?.includes(sealTarget)
  if(holdingSeal){
   if(!sealWork||sealWork.room!==sealTarget)sealWork={room:sealTarget,t:0,pct:0}
   sealWork.t+=dt;sealWork.pct=Math.min(1,sealWork.t/1.8)
   if(now>=workSoundAt){ambient?.workTick(4);workSoundAt=now+.28}
   if(sealWork.t>=1.8){
    const r=sealWork.room;sealWork=null;sealHold=false;keys.delete('KeyR')
    submitIntent({seal:r})
   }
  }else sealWork=null
  if(solo){const held=me.held;tick(g,dt);changes(g.found.length,held)}
 }else{me.run=false;work=null;sealWork=null}
 hud()
 draw(g,me,pitch,now,moving,brightness,calm,strafe,ride,work,tool,emfLevel)
}
function frame(t){const dt=Math.min(.23,(t-last)/1000);last=t;update(Math.max(dt,0));raf=requestAnimationFrame(frame)}
raf=requestAnimationFrame(frame)
window.advanceTime=ms=>{update(Math.min(ms,5000)/1000);last=performance.now()}
window.render_game_to_text=()=>JSON.stringify({screen:activeModal||phase||'menu',mode:solo?'solo':'room',id:me?.id,coords:'+x east, -z north',player:me,room:g,board:boardOpen,prompt:$('prompt').hidden?'':lastUse})
