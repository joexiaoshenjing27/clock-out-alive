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
 $('mute').ariaLabel=muted?'开启声音':'静音'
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
 modal('how','操作指南','<p>在电梯黄线内集合。每对房间里有一件异常，找金光拍齐三张，再回电梯。快门、铁闸和跑步声会引来查夜人。</p><div>'+[['移动 / 奔跑','W A S D / Shift'],['转动视角','鼠标拖动 / 方向键'],['交互 / 躲藏 / 救人','E'],['手电筒','F'],['联机快捷消息','1 / 2（无声）'],['游戏菜单','Esc']].map(([k,v])=>'<div class="row">'+k+'<span>'+v+'</span></div>').join('')+'</div><p>先关闸或绕开视线，再面向蓝白工牌躲藏。被目击时赶快离开！用手电照住它可让它停步。被抓后 6 秒自救，队友可提前救你。</p><p>手机左侧摇杆推到底奔跑，滑动右侧转向，点右下按钮交互。</p><button class="primary" id="ok">知道了</button>')
 $('ok').onclick=()=>g?pause():close()
}
$('how').onclick=guide
function options(){
 modal('options','游戏设置',[['vol','音量',0,100,muted?0:vol*100],['sense','转向灵敏度',35,200,sense*100],['bright','画面亮度',70,155,brightness*100]].map(([k,n,min,max,v])=>'<label>'+n+'<input id="'+k+'" type="range" min="'+min+'" max="'+max+'" value="'+v+'"></label>').join('')+'<label>减少明暗变化与人影<input id="calm" type="checkbox"></label><button class="primary" id="done">完成</button>')
 $('calm').checked=calm;$('calm').onchange=e=>{calm=e.target.checked}
 $('vol').oninput=e=>setVolume(e.target.value/100)
 $('sense').oninput=e=>sense=e.target.value/100
 $('bright').oninput=e=>{brightness=e.target.value/100;$('home').style.filter='brightness('+brightness+')';canvas.style.filter='brightness('+brightness+')'}
 $('done').onclick=()=>g?pause():close()
}
$('settings').onclick=options
function pause(){
 if(!g||g.phase==='pay'||transit>now)return
 modal('pause',solo?'已暂停':'房间 '+g.code,'<p>'+(solo?'单人试玩 · 计时已暂停':'联机中，队友仍可行动。把房间码告诉朋友即可组队。')+'</p><button id="resume" class="primary">继续游戏</button><button id="controls">操作指南</button><button id="opts">游戏设置</button><button id="leave">离开房间</button>')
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
 quit();modal('error','暂时无法进入','<p id="message"></p><button id="back" class="primary">返回主菜单</button>');$('message').textContent=message;$('back').onclick=close
}
function init(){
 if(!draw)try{draw=world(canvas)}catch(err){console.error(err);fail('此设备无法启动 WebGL 2。请在浏览器开启硬件加速后重试。');return false}
 return true
}
function roomForm(create){
 modal('form',create?'创建房间':'加入房间','<form id="form"><label>调查员昵称<input id="name" maxlength="12" placeholder="选填，默认分配工号" autocomplete="off"></label>'+(create?'<p>1 至 4 人。进入办公室后，将左上角的房间码发给朋友。</p>':'<label>六位房间码<input id="pin" maxlength="6" minlength="6" placeholder="输入房间码" autocomplete="off" required></label>')+'<div id="err" role="status"></div><button class="primary" id="go">'+(create?'创建并进入':'进入房间')+'</button></form>')
 $('name').value=nickname
 if(!create)$('pin').focus()
 $('form').onsubmit=e=>{
  e.preventDefault();if(conn||!init())return
  sound();nickname=$('name').value.trim()
  $('go').textContent='连接中…';$('go').disabled=true;$('err').textContent=''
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
  return '<div class="gear-item"><div><b>'+it.name+'</b> · ￥'+it.cost+'<small>'+it.desc+'</small></div><button type="button" data-buy="'+it.id+'"'+(owned||!afford?' disabled':'')+'>'+(owned?'已装备':'购买')+'</button></div>'
 }).join('')
 modal('shop','公司装备库','<p>当前经费：<b>￥'+bank+'</b>（完成一局自动入账，购买后全队下局生效）</p>'+rows+'<button class="primary" id="shopClose">返回办公室</button>')
 for(const b of $('content').querySelectorAll('[data-buy]'))b.onclick=()=>buyItem(b.dataset.buy)
 $('shopClose').onclick=close
}
$('shopBtn').onclick=openShop
function notice(s,seconds=2.6){$('notice').textContent=s;alertUntil=now+seconds}
function evidence(i){
 const pic=draw.photograph(i),paper=document.createElement('figure'),cap=document.createElement('figcaption')
 paper.className='film';cap.textContent='70'+(i+1)+' · '+['来电','逆时','雪花','杂音','新芽','玩偶'][i]
 paper.append(pic,cap);photos.push(paper)
 $('snapshot').replaceChildren(paper);photoUntil=now+3.15;show('snapshot')
}
function switchPhase(){
 show('snapshot',false);photoUntil=0;lastPing=-1;lastMimic=-30
 phase=g.phase;clear();yaw=pitch=0;close();show('tools',false);show('home',false)
 show('hud',phase!=='pay');show('view',phase!=='pay');show('end',phase==='pay')
 if(phase==='floor'){
  photos=[];$('report').replaceChildren()
  ding();transit=now+1.6;show('transit');notice('找金光拍照。先甩开查夜人，再面向蓝牌躲藏。',7.8)
 }else{
  transit=0;show('transit',false)
  if(phase==='pay'){
   if(solo)saveBank(g.bank)
   ding();tone(1050,1,.15,'triangle',.4)
   if(document.pointerLockElement)document.exitPointerLock()
   const s=Math.floor(g.time)
   $('report').innerHTML='<p>用时 '+Math.floor(s/60)+' 分 '+s%60+' 秒　·　异常 3 / 3</p><div class="row">调查费<span>￥300</span></div><div class="row">取证奖励<span>￥180</span></div><div class="row">撤离奖金<span>￥'+(g.pay-480)+'</span></div><div class="row">全队收入<b>￥'+g.pay+'</b></div><div class="row">公司经费余额<span>￥'+(g.bank||0)+'</span></div>'
   const album=document.createElement('div');album.className='album';album.append(...photos);$('report').firstElementChild.after(album)
   for(const p of g.players){
    const row=document.createElement('div');row.className='row'
    const who=document.createElement('div');who.textContent=p.name
    const tag=titleFor(p)
    if(tag){const em=document.createElement('em');em.className='badge';em.textContent=tag;who.append(em)}
    const n=document.createElement('span');n.textContent=p.count?'调查 '+p.count+' 件':'气氛担当';row.append(who,n);$('report').append(row)
   }
  }else notice(touch?'左侧移动，滑动右侧转向':'走到前方电梯的黄线内，按 E 集合；按 B 打开装备库',3.6)
 }
}
function changes(found,held){
 if(g.phase!==phase){switchPhase();return}
 if(activeModal==='shop')openShop()
 if(g.found.length>found){
  for(const i of g.found.slice(found))evidence(i)
  notice(whispers[g.found.at(-1)],3.65)
 }
 if(g.mimicEvent>lastMimic&&g.mimicEvent>0){
  lastMimic=g.mimicEvent
  tone(330,.38,.09,'sine',0,196);tone(247,.52,.07,'triangle',.12,147)
  notice('刚才那位同事，一直在电梯口没动过。',3.4)
 }
 const latest=g.pings?.at(-1)
 if(latest&&latest.at>lastPing){lastPing=latest.at;if(latest.id!==me.id)tone(880,.08,.06,'sine',0,660)}
 if(!held&&me.held>0){clear();tone(240,.46,.14,'triangle',0,85)}
 if(held&&!me.held)notice('已脱困 · 8 秒保护',2)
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
  disconnect();$('err').textContent=msg.error;$('go').disabled=false;$('go').textContent='重试';return
 }
 c.id=msg.id||c.id;c.token=msg.token||c.token;c.code=msg.g?.code||c.code
 const player=msg.g.players.find(p=>p.id===c.id)
 if(!player)return fail('你已离开房间')
 const found=g?.found.length||0,held=me?.held||0
 if(me&&phase===msg.g.phase&&me.serial===player.serial&&player.hide==null&&!player.held&&dist(player,me)<2.4){
  const smooth={...player};walk(smooth,me.x-player.x,me.z-player.z,phase==='floor',msg.g.doors)
  if(dist(smooth,me)<.15){player.x=me.x;player.z=me.z}
  player.lit=me.lit
 }
 const count=g?.players.length
 g=msg.g;me=player;changes(found,held)
 if(count&&count!==g.players.length&&phase!=='pay')notice(count<g.players.length?'有队友加入了':'有队友离开了',1.4)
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
   }catch{if(conn===c)fail('联机服务暂时无法连接，请重试，或先选择单人试玩。');return}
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
  ws.onclose=()=>{if(conn===c&&!c.poll){if(c.id)fail('已与房间断开连接，请返回主菜单重新加入。');else polling()}}
  ws.onerror=()=>{if(!c.id)polling()}
 }catch{polling()}
}
function act(){
 if(!g||activeModal||transit>now)return
 if(me.held)return
 const door=nearDoor(me,g),i=nearItem(me,g),q=phase==='floor'&&rescueTarget(g,me),s=phase==='floor'?nearHide(me,g):null
 const intent=me.hide!=null?{exit:true}:q?{rescue:q.id}:s!=null?{hide:s}:i!=null?{photo:i}:door!=null?{index:door,open:!g.doors[door]}:true
 if(intent.index!=null&&g.doors[door]&&occupied(g,door)){notice('门口有人，先离开铁闸再关门。',1.4);return}
 if(phase!=='pay'&&intent===true&&(!inLift(me,phase==='floor')||(phase==='floor'&&g.found.length<3))){
  notice(phase==='lobby'?'先走到电梯前的黄线内':g.found.length===3?'回到走廊尽头的电梯前':'靠近悬浮着的金色光点再调查',1.5);return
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
 if(solo){action(g,me,intent);notice('发条声诱已启动，2.5 秒后响铃',2.2)}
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
 const k=touch?'交互':'E'
 const rem=g.tasks.filter(i=>!g.found.includes(i))
 let hint=''
 const door=nearDoor(me,g),room=floor?rooms.find(n=>insideRoom(me,n)):null
 const h=g.ghost,s=floor?nearHide(me,g):null,q=floor&&rescueTarget(g,me),hidden=me.hide!=null
 const seen=h.target===me.id,marked=seen&&h.mode==='inspect'
 let danger='',button='交互'
 if(floor){
  if(me.held)danger='留岗中 · '+Math.ceil(me.held)+' 秒后自动脱困'
  else if(me.immune)danger='脱困保护 · '+Math.ceil(me.immune)+' 秒'
  else if(marked)danger=h.check?'正在开柜！快离开':'它看见你躲进来了！'
  else if(h.stun)danger='手电生效 · 它停下了'
  else if(h.lock!=null)danger='查夜人正在开闸 · 70'+(h.lock+1)
  else if(h.alert===me.id)danger='它看向你了…'
  else if(h.mode==='chase')danger=seen?'它看见你了！快跑':'查夜人正在追队友'
  else if(h.mode==='lost'||h.mode==='search')danger='它正在搜寻 · 保持安静'
  else if(h.mode==='listen')danger='它听到了 · 正在靠近'
  else if(g.time<10)danger='巡楼倒计时 · '+Math.ceil(10-g.time)+' 秒'
  else if(dist(h,me)<6)danger='附近有钥匙声'
  if(h.cool>0&&!me.held&&!hidden)danger+=(danger?'　':'')+'强光 '+Math.ceil(h.cool)+'s'
 }
 const urgent=!!me.held||marked||(seen&&h.mode==='chase')
 $('hud').classList.toggle('concealed',hidden);$('hud').classList.toggle('urgent',urgent)
 $('danger').classList.toggle('hot',urgent);show('stamp',!!me.held);show('slit',hidden)
 show('pings',floor&&!solo)
 show('shopBtn',!floor)
 show('decoyBtn',floor&&me.decoy>0&&!hidden&&!me.held&&!g.decoy)
 if(floor&&!solo){
  const wait=Math.ceil(5-(g.time-(me.pingAt??-10)))
  for(const b of $('pings').querySelectorAll('button'))b.disabled=wait>0
 }
 if(hidden&&$('slit').dataset.kind!==String(me.hide))$('slit').dataset.kind=me.hide
 if(me.held)hint='等待自救，或让队友靠近救援'
 else if(hidden){hint=exitSpot(g,me)?'已躲藏 · '+shelters[me.hide]+'　'+k+' 离开':'出口被挡，稍等片刻';button='离开'}
 else if(q){hint=me.rescue?'救援中 · '+Math.floor(me.help/1.5*100)+'%':k+'　救援 · '+q.name;button='救援'}
 else if(s!=null){hint=g.players.some(p=>p.hide===s)?'里面有人':k+'　躲藏 · '+shelters[s];button='躲藏'}
 else if(i!=null){hint=k+'　拍照取证 · '+objects[i];button='拍照'}
 else if(door!=null&&h.relock===door&&h.until>g.time)hint='铁闸卡住了 · '+Math.ceil(h.until-g.time)+' 秒'
 else if(door!=null&&(!g.doors[door]||!occupied(g,door)))hint=k+(g.doors[door]?'　关上铁闸　':'　拉开铁闸　')+'70'+(door+1)
 else if(lift&&(!floor||done))hint=me.ready?'已集合 '+ready+'/'+g.players.length+'　·　'+k+' 取消':k+'　集合'+(floor?'撤离':'出发')
 else if(floor&&done)hint='电梯在 701 和 702 室之间的走廊尽头'
 else if(floor&&Math.abs(me.x)>3)hint=rem.some(n=>insideRoom(me,n))?'附近有异常反应':'本房间已无异常'
 else if(!floor)hint='前往电梯　·　'+Math.ceil(dist(me,{x:0,z:-4}))+' m'
 const calls=floor&&!solo&&g.pings?.length?g.pings.map(m=>m.name+'：'+m.text).join(' · '):''
 const keyline='WASD 移动　 拖动鼠标转向　 Shift 奔跑　 F 手电筒　 E 交互'+(!floor?'　 B 装备库':(me.decoy?'　 Q 声诱':'')+(!solo?'　 1/2 快捷消息':''))+'　 Esc 菜单'
 const data={loc:(floor?(room!=null?'70'+(room+1)+' · '+names[room]:'平安大厦 · 7F'):'调查社 · 1F')+(solo?'':'　房间 '+g.code),
 goal:floor?(done?'返回电梯　'+ready+'/'+g.players.length+' 已集合':'拍照取证　'+g.found.length+' / 3　·　'+rem.map(j=>['前段','中段','尽头'][j>>1]).join(' ')):'电梯集合　'+ready+' / '+g.players.length+(g.gear?.length?'　·　已配装备 '+g.gear.length:''),
 party:solo?'单人试玩 · 经费 ￥'+(g.bank||0):g.players.map(p=>(p.ready?'✓ ':'')+p.name+(p.held?'［求救］':p.hide!=null?'［藏］':'')).join(' · '),
 shopBtn:(touch?'':'B ')+'装备库 ￥'+(g.bank||0),hint,danger,calls,keyline,use:button}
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
