import {decorate,icon} from './pixels.mjs'
import {world} from './world.mjs'
import {action,game,join,walk,tick,inLift,insideRoom,nearItem,nearDoor,occupied,objects,clamp,dist,target,names,rooms,whispers,titleFor,shop} from './rules.mjs'
import {soundscape} from './soundscape.mjs'
import {shelters,nearHide,rescueTarget,exitSpot} from './night.mjs'
const $=id=>document.getElementById(id),show=(id,v=true)=>$(id).hidden=!v
decorate()
const canvas=$('view'),keys=new Set(),touch=matchMedia('(pointer:coarse)').matches
let g,me,draw,solo=false,conn=null,phase='',nickname='',yaw=0,pitch=0,joy=[0,0],drag=null
let muted=false,vol=.5,sense=1,brightness=1.06,audio,master,beat=0,melody=0,steps=0,transit=0,alertUntil=0
let now=0,last=performance.now(),activeModal='',raf
let ambient,calm=matchMedia('(prefers-reduced-motion: reduce)').matches,photos=[],photoUntil=0,lastPing=-1,lastMimic=-30
const loadBank=()=>{try{return Math.max(0,Number(localStorage.getItem('coa_bank'))||0)}catch{return 0}}
const saveBank=v=>{try{localStorage.setItem('coa_bank',String(Math.max(0,Math.floor(v||0))))}catch{}}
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
function ding(){tone(665,.48,.16);tone(937,.83,.13,'sine',.16)}
function music(){
 if(!audio||muted||now<beat||document.hidden)return
 const j=melody++%16
 if(j%4===0){tone([73,55,65,49][j/4],4,.08,'triangle');tone(110,3.6,.035)}
 const f=[294,440,0,330,261,220,0,196,294,0,349,392,220,0,196,0][j]
 if(f)tone(f,g?1.15:.7,.04,'sine',0,f*.989)
 beat=now+(g?.94:.64)
}
document.addEventListener('click',e=>{if(e.target.closest('button')){sound();tone(420,.12,.09,'triangle',0,660)}},true)
function setVolume(value){
 muted=value===0
 if(!muted)vol=value
 sound()
 $('mute').innerHTML=icon(muted?'silent':'audio')
 $('mute').ariaLabel=muted?'開啟聲音':'靜音'
 if(!muted)tone(325,.2)
}
$('mute').onclick=()=>setVolume(muted?vol:0)
function clear(){keys.clear();joy=[0,0];drag=null;$('pad').firstElementChild.style.transform=''}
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
 modal('how','夜班須知','<p>拍齊三處異常，回升降機撤離。快門、鐵閘與奔跑會引來查夜人。</p><div>'+[['移動 / 奔跑','WASD / Shift'],['互動 / 躲藏 / 救援','E'],['電筒 / 裝備 / 聲誘','F / B / Q'],['聯機無聲呼救','1 / 2'],['選單','Esc']].map(([k,v])=>'<div class="row">'+k+'<span>'+v+'</span></div>').join('')+'</div><p>甩開視線再躲入藍牌藏點。強光可令其停步。</p><button class="primary" id="ok">明白</button>')
 $('ok').onclick=()=>g?pause():close()
}
$('how').onclick=guide
function options(){
 modal('options','設定',[['vol','音量',0,100,muted?0:vol*100],['sense','靈敏度',35,200,sense*100],['bright','亮度',70,155,brightness*100]].map(([k,n,min,max,v])=>'<label>'+n+'<input id="'+k+'" type="range" min="'+min+'" max="'+max+'" value="'+v+'"></label>').join('')+'<label>減少閃爍與人影<input id="calm" type="checkbox"></label><button class="primary" id="done">完成</button>')
 $('calm').checked=calm;$('calm').onchange=e=>{calm=e.target.checked}
 $('vol').oninput=e=>setVolume(e.target.value/100)
 $('sense').oninput=e=>sense=e.target.value/100
 $('bright').oninput=e=>{brightness=e.target.value/100;$('home').style.filter='brightness('+brightness+')';canvas.style.filter='brightness('+brightness+')'}
 $('done').onclick=()=>g?pause():close()
}
$('settings').onclick=options
function pause(){
 if(!g||g.phase==='pay'||transit>now)return
 modal('pause',solo?'已暫停':'房間 '+g.code,'<p>'+(solo?'計時已暫停':'聯機進行中 · 房間碼 '+g.code)+'</p><button id="resume" class="primary">繼續</button><button id="controls">說明</button><button id="opts">設定</button><button id="leave">離開</button>')
 $('resume').onclick=close;$('controls').onclick=guide;$('opts').onclick=options;$('leave').onclick=quit
}
$('pause').onclick=pause
function quit(){
 ambient?.stop()
 disconnect();clear();g=me=null;phase='';transit=0;close()
 if(document.pointerLockElement)document.exitPointerLock()
 for(const id of ['end','view','hud','transit'])show(id,false)
 show('home');show('tools')
}
function fail(message){
 quit();modal('error','無法進入','<p id="message"></p><button id="back" class="primary">返回</button>');$('message').textContent=message;$('back').onclick=close
}
function init(){
 if(!draw)try{draw=world(canvas)}catch(err){console.error(err);fail('無法啟動 WebGL 2，請開啟硬件加速。');return false}
 return true
}
function roomForm(create){
 modal('form',create?'開設房間':'加入房間','<form id="form"><label>代號<input id="name" maxlength="12" placeholder="選填" autocomplete="off"></label>'+(create?'':'<label>六位房間碼<input id="pin" maxlength="6" minlength="6" placeholder="輸入房間碼" autocomplete="off" required></label>')+'<div id="err" role="status"></div><button class="primary" id="go">'+(create?'開設':'進入')+'</button></form>')
 $('name').value=nickname
 if(!create)$('pin').focus()
 $('form').onsubmit=e=>{
  e.preventDefault();if(conn||!init())return
  sound();nickname=$('name').value.trim()
  $('go').textContent='連線中…';$('go').disabled=true;$('err').textContent=''
  connect({hello:true,create,name:nickname,code:create?'':$('pin').value.trim().toUpperCase()})
 }
}
$('create').onclick=()=>roomForm(true);$('join').onclick=()=>roomForm(false)
$('single').onclick=()=>{
 if(!init())return
 solo=true;g=game();g.bank=loadBank();join(g,'solo',nickname);me=g.players[0];switchPhase()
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
 modal('shop','裝備庫','<p>經費 <b>￥'+bank+'</b></p>'+rows+'<button class="primary" id="shopClose">返回</button>')
 for(const b of $('content').querySelectorAll('[data-buy]'))b.onclick=()=>buyItem(b.dataset.buy)
 $('shopClose').onclick=close
}
$('shopBtn').onclick=openShop
function notice(s,seconds=2.4){$('notice').textContent=s;alertUntil=now+seconds}
function evidence(i){
 const pic=draw.photograph(i),paper=document.createElement('figure'),cap=document.createElement('figcaption')
 paper.className='film';cap.textContent='70'+(i+1)+' · '+['來電','逆時','雪花','雜音','新芽','玩偶'][i]
 paper.append(pic,cap);photos.push(paper)
 $('snapshot').replaceChildren(paper);photoUntil=now+3.15;show('snapshot')
}
function switchPhase(){
 show('snapshot',false);photoUntil=0;lastPing=-1;lastMimic=-30
 phase=g.phase;clear();yaw=pitch=0;close();show('tools',false);show('home',false)
 show('hud',phase!=='pay');show('view',phase!=='pay');show('end',phase==='pay')
 if(phase==='floor'){
  photos=[];$('report').replaceChildren()
  ding();transit=now+1.6;show('transit');notice('拍齊三處異常。',3.6)
 }else{
  transit=0;show('transit',false)
  if(phase==='pay'){
   if(solo)saveBank(g.bank)
   ding();tone(1050,1,.15,'triangle',.4)
   if(document.pointerLockElement)document.exitPointerLock()
   const s=Math.floor(g.time)
   $('report').innerHTML='<p>'+Math.floor(s/60)+' 分 '+s%60+' 秒 · 異常 3/3</p><div class="row">夜班津貼<span>￥300</span></div><div class="row">取證<span>￥180</span></div><div class="row">撤離<span>￥'+(g.pay-480)+'</span></div><div class="row">合計<b>￥'+g.pay+'</b></div><div class="row">經費<span>￥'+(g.bank||0)+'</span></div>'
   const album=document.createElement('div');album.className='album';album.append(...photos);$('report').firstElementChild.after(album)
   for(const p of g.players){
    const row=document.createElement('div');row.className='row'
    const who=document.createElement('div');who.textContent=p.name
    const tag=titleFor(p)
    if(tag){const em=document.createElement('em');em.className='badge';em.textContent=tag;who.append(em)}
    const n=document.createElement('span');n.textContent=p.count?p.count+' 張':'—';row.append(who,n);$('report').append(row)
   }
  }else notice(touch?'':'升降機集合 · B 裝備庫',2.6)
 }
}
function changes(found,held){
 if(g.phase!==phase){switchPhase();return}
 if(activeModal==='shop')openShop()
 if(g.found.length>found){
  for(const i of g.found.slice(found))evidence(i)
  notice(whispers[g.found.at(-1)],3.2)
 }
 if(g.mimicEvent>lastMimic&&g.mimicEvent>0){
  lastMimic=g.mimicEvent
  tone(330,.38,.09,'sine',0,196);tone(247,.52,.07,'triangle',.12,147)
  notice('那不是同事。',2.8)
 }
 const latest=g.pings?.at(-1)
 if(latest&&latest.at>lastPing){lastPing=latest.at;if(latest.id!==me.id)tone(880,.08,.06,'sine',0,660)}
 if(!held&&me.held>0){clear();tone(240,.46,.14,'triangle',0,85)}
 if(held&&!me.held)notice('脫困 · 8s 保護',1.8)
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
 const found=g?.found.length||0,held=me?.held||0
 if(me&&phase===msg.g.phase&&me.serial===player.serial&&player.hide==null&&!player.held&&dist(player,me)<2.4){
  const smooth={...player};walk(smooth,me.x-player.x,me.z-player.z,phase==='floor',msg.g.doors)
  if(dist(smooth,me)<.15){player.x=me.x;player.z=me.z}
  player.lit=me.lit
 }
 const count=g?.players.length
 g=msg.g;me=player;changes(found,held)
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
function act(){
 if(!g||activeModal||transit>now)return
 if(me.held)return
 const door=nearDoor(me,g),i=nearItem(me,g),q=phase==='floor'&&rescueTarget(g,me),s=phase==='floor'?nearHide(me,g):null
 const intent=me.hide!=null?{exit:true}:q?{rescue:q.id}:s!=null?{hide:s}:i!=null?{photo:i}:door!=null?{index:door,open:!g.doors[door]}:true
 if(intent.index!=null&&g.doors[door]&&occupied(g,door)){notice('門口有人',1.2);return}
 if(phase!=='pay'&&intent===true&&(!inLift(me,phase==='floor')||(phase==='floor'&&g.found.length<3))){
  notice(phase==='lobby'?'前往升降機':g.found.length===3?'回升降機撤離':'靠近異常目標',1.4);return
 }
 tone(550,.15)
 if(solo){const f=g.found.length;action(g,me,intent===true?null:intent);changes(f,me.held)}
 else if(conn?.ws?.readyState===1)conn.ws.send(JSON.stringify(pose(intent)))
 else if(conn)conn.act=intent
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
 if(solo){action(g,me,intent);notice('聲誘已置放',1.8)}
 else if(conn?.ws?.readyState===1)conn.ws.send(JSON.stringify(pose(intent)))
 else if(conn)conn.act=intent
}
$('decoyBtn').onclick=useDecoy
for(const b of $('pings').querySelectorAll('button'))b.onclick=()=>sendPing(Number(b.dataset.ping))
$('flash').onclick=flash;$('use').onclick=act
function running(){return g&&!activeModal&&phase!=='pay'&&now>=transit}
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat){if(activeModal)close();else pause();return}
 if(!running()||e.altKey||e.ctrlKey||e.metaKey)return
 if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault()
 keys.add(e.code)
 if(!e.repeat){
  if(e.code==='KeyE')act()
  if(e.code==='KeyF')flash()
  if(e.code==='KeyB'&&phase==='lobby')openShop()
  if(e.code==='KeyQ'&&phase==='floor')useDecoy()
  if(e.code==='Digit1')sendPing(0)
  if(e.code==='Digit2')sendPing(1)
 }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',clear)
window.addEventListener('pagehide',disconnect)
canvas.onpointerdown=e=>{
 if(!running())return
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
function hud(){
 const floor=phase==='floor',done=g.found.length===3,i=nearItem(me,g),lift=inLift(me,floor),ready=g.players.filter(p=>p.ready).length
 const k=touch?'':'E '
 const rem=g.tasks.filter(i=>!g.found.includes(i))
 let hint=''
 const door=nearDoor(me,g),room=floor?rooms.find(n=>insideRoom(me,n)):null
 const h=g.ghost,s=floor?nearHide(me,g):null,q=floor&&rescueTarget(g,me),hidden=me.hide!=null
 const seen=h.target===me.id,marked=seen&&h.mode==='inspect',dg=floor?dist(h,me):99
 let danger='',button='互動'
 if(floor){
  if(me.held)danger='留崗 '+Math.ceil(me.held)+'s'
  else if(me.immune)danger='保護 '+Math.ceil(me.immune)+'s'
  else if(marked)danger=h.check?'正開櫃！快走':'被看見進櫃！'
  else if(h.stun)danger='定身中'
  else if(h.lock!=null)danger='開閘中 · 70'+(h.lock+1)
  else if(h.alert===me.id)danger='它望過來了'
  else if(h.mode==='chase')danger=seen?'快跑！':'追逐隊友'
  else if(h.mode==='lost'||h.mode==='search')danger='搜尋中'
  else if(h.mode==='listen')danger='它聽見了'
  else if(g.time<10)danger='巡樓 '+Math.ceil(10-g.time)+'s'
  else if(dg<7)danger='鑰匙聲逼近'
  if(h.cool>0&&!me.held&&!hidden)danger+=(danger?' · ':'')+'強光 '+Math.ceil(h.cool)+'s'
 }
 const urgent=!!me.held||marked||(seen&&h.mode==='chase')
 const dread=floor&&!urgent&&dg<7.5&&!h.stun
 $('hud').classList.toggle('concealed',hidden);$('hud').classList.toggle('urgent',urgent);$('hud').classList.toggle('dread',dread)
 $('danger').classList.toggle('hot',urgent);show('stamp',!!me.held);show('slit',hidden)
 show('pings',floor&&!solo)
 show('shopBtn',!floor)
 show('decoyBtn',floor&&me.decoy>0&&!hidden&&!me.held&&!g.decoy)
 if(floor&&!solo){
  const wait=Math.ceil(5-(g.time-(me.pingAt??-10)))
  for(const b of $('pings').querySelectorAll('button'))b.disabled=wait>0
 }
 if(hidden&&$('slit').dataset.kind!==String(me.hide))$('slit').dataset.kind=me.hide
 if(me.held)hint='等待脫困'
 else if(hidden){hint=exitSpot(g,me)?k+'離開':'出口受阻';button='離開'}
 else if(q){hint=me.rescue?'救援 '+Math.floor(me.help/1.5*100)+'%':k+'救援';button='救援'}
 else if(s!=null){hint=g.players.some(p=>p.hide===s)?'裡面有人':k+'躲藏 · '+shelters[s];button='躲藏'}
 else if(i!=null){hint=k+'拍照 · '+objects[i];button='拍照'}
 else if(door!=null&&h.relock===door&&h.until>g.time)hint='閘門卡住 '+Math.ceil(h.until-g.time)+'s'
 else if(door!=null&&(!g.doors[door]||!occupied(g,door)))hint=k+(g.doors[door]?'關閘 ':'開閘 ')+'70'+(door+1)
 else if(lift&&(!floor||done))hint=me.ready?'已集合 '+ready+'/'+g.players.length:k+(floor?'撤離':'出發')
 else if(floor&&done)hint='回升降機撤離'
 else if(floor&&Math.abs(me.x)>3)hint=rem.some(n=>insideRoom(me,n))?'異常反應':'無異常'
 else if(!floor)hint='升降機 '+Math.ceil(dist(me,{x:0,z:-4}))+'m'
 const calls=floor&&!solo&&g.pings?.length?g.pings.map(m=>m.name+'：'+m.text).join(' · '):''
 const keyline='WASD 移動 · Shift 跑 · F 電筒 · E 互動'+(!floor?' · B 裝備':(me.decoy?' · Q 聲誘':'')+(!solo?' · 1/2 呼救':''))+' · Esc'
 const data={loc:(floor?(room!=null?'70'+(room+1)+' '+names[room]:'平安大廈 7F'):'調查社 1F')+(solo?'':' · '+g.code),
 goal:floor?(done?'回升降機 '+ready+'/'+g.players.length:'異常 '+g.found.length+'/3 · '+rem.map(j=>['前','中','盡'][j>>1]).join(' ')):'集合 '+ready+'/'+g.players.length+(g.gear?.length?' · 裝備 '+g.gear.length:''),
 party:solo?'￥'+(g.bank||0):g.players.map(p=>(p.ready?'✓':'')+p.name+(p.held?'[困]':p.hide!=null?'[藏]':'')).join(' · '),
 shopBtn:(touch?'':'B ')+'裝備 ￥'+(g.bank||0),hint,danger,calls,keyline,use:button}
 for(const [id,s] of Object.entries(data))if($(id).textContent!==s)$(id).textContent=s
 if(now>alertUntil)$('notice').textContent=''
 if(photoUntil&&now>photoUntil){show('snapshot',false);photoUntil=0}
}
let lastHide=null,baseYaw=0
function update(dt){
 now+=dt;music()
 ambient?.step(g,me,activeModal||document.hidden)
 if(!g||phase==='pay')return
 if(transit&&now>=transit){transit=0;show('transit',false)}
 if(activeModal&&solo)return
 let moving=false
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
  const l=Math.hypot(x,z),run=key('ShiftLeft')||key('ShiftRight')||(touch&&Math.hypot(...joy)>.96),speed=(run?5.3:3.25)*dt/Math.max(l,1)
  moving=l>.07&&me.hide==null&&!me.held
  me.run=!!run&&moving
  if(moving){
   walk(me,(x*Math.cos(yaw)+z*Math.sin(yaw))*speed,(z*Math.cos(yaw)-x*Math.sin(yaw))*speed,phase==='floor',g.doors)
   if(!inLift(me,phase==='floor'))me.ready=false
   if(now>steps){tone(95,.14,.1,'triangle',0,42);steps=now+(run?.29:.45)}
  }
  if(solo){const held=me.held;tick(g,dt);changes(g.found.length,held)}
 }else me.run=false
 hud()
 draw(g,me,pitch,now,moving,brightness,calm)
}
function frame(t){const dt=Math.min(.23,(t-last)/1000);last=t;update(Math.max(dt,0));raf=requestAnimationFrame(frame)}
raf=requestAnimationFrame(frame)
window.advanceTime=ms=>{update(Math.min(ms,5000)/1000);last=performance.now()}
window.render_game_to_text=()=>JSON.stringify({screen:activeModal||phase||'menu',mode:solo?'solo':'room',id:me?.id,coords:'+x east, -z north',player:me,room:g,hint:$('hint').textContent})
