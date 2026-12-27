import {side,roomZ,insideRoom,dist,target} from './rules.mjs'

// All sound is synthesized locally. The rain and room cues share the volume bus.
export function soundscape(ctx,master){
 const samples=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
 const data=samples.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const muffle=ctx.createBiquadFilter()
 muffle.type='lowpass';muffle.frequency.value=16000;muffle.connect(master)
 const weather=ctx.createGain(),filter=ctx.createBiquadFilter(),noise=ctx.createBufferSource()
 noise.buffer=samples;noise.loop=true;filter.type='lowpass';filter.frequency.value=3000
 weather.gain.value=0;noise.connect(filter).connect(weather).connect(muffle);noise.start()
 function play(freq,len,gain,pan=0,delay=0,end=freq,kind='sine'){
  const t=ctx.currentTime+delay,amp=ctx.createGain(),st=ctx.createStereoPanner()
  st.pan.value=Math.max(-1,Math.min(1,pan))
  let src
  if(kind==='noise'){
   src=ctx.createBufferSource();src.buffer=samples
   const band=ctx.createBiquadFilter();band.type='bandpass';band.frequency.value=freq;band.Q.value=1.05
   src.connect(band).connect(amp)
  }else{
   src=ctx.createOscillator();src.type=kind;src.frequency.setValueAtTime(freq,t);src.frequency.exponentialRampToValueAtTime(end,t+len)
   src.connect(amp)
  }
  amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(gain,t+Math.min(len*.21,.09));amp.gain.exponentialRampToValueAtTime(.0001,t+len)
  amp.connect(st).connect(muffle);src.start(t);src.stop(t+len)
 }
 const drone=ctx.createOscillator(),droneGain=ctx.createGain()
 drone.type='sine';drone.frequency.value=52;droneGain.gain.value=0
 drone.connect(droneGain).connect(muffle);drone.start()
 let beat=-1,loop=-1,vol=0,cut=16000,dVol=0,doors='',count=0,keysAt=0,decoyAt=-1
 function stop(){weather.gain.setTargetAtTime(0,ctx.currentTime,.16);droneGain.gain.setTargetAtTime(0,ctx.currentTime,.16);muffle.frequency.setTargetAtTime(16000,ctx.currentTime,.12);vol=dVol=0;cut=16000;beat=loop=-1;doors='';count=0;decoyAt=-1}
 function step(g,p,paused){
  if(!g||g.phase==='pay'){if(vol||dVol)stop();return}
  const floor=g.phase==='floor',time=g.time
  const volume=paused?.008:p.hide!=null?.027:floor?.064+.011*Math.min(5,Math.abs(p.x)):.031
  if(Math.abs(volume-vol)>.003){vol=volume;weather.gain.setTargetAtTime(vol,ctx.currentTime,.28)}
  const targetDrone=!floor||paused?0:p.hide!=null?.034:.024
  if(Math.abs(targetDrone-dVol)>.002){dVol=targetDrone;droneGain.gain.setTargetAtTime(dVol,ctx.currentTime,.35)}
  const targetCut=p.hide===3?620:p.hide!=null?980:16000
  if(targetCut!==cut){cut=targetCut;muffle.frequency.setTargetAtTime(cut,ctx.currentTime,.14)}
  if(!floor||paused){doors='';count=g.found.length;return}
  if(g.decoy?.rang&&g.decoy.at!==decoyAt){
   decoyAt=g.decoy.at
   const dd=Math.max(1,dist(p,g.decoy))
   const pan=((g.decoy.x-p.x)*Math.cos(p.yaw)-(g.decoy.z-p.z)*Math.sin(p.yaw))/dd
   const gain=.14*Math.min(1,4/dd)
   for(let j=0;j<6;j++)play(j%2?1380:1040,.11,gain,pan,j*.14,j%2?1320:980,'triangle')
  }
  const h=g.ghost,dg=dist(p,h)
  if(time<keysAt-1.5)keysAt=0
  if(dg<11&&!h.stun&&time>=keysAt){
   const chase=h.mode==='chase',pan=((h.x-p.x)*Math.cos(p.yaw)-(h.z-p.z)*Math.sin(p.yaw))/Math.max(1,dg)
   const level=(p.hide!=null?.062:.105)*Math.min(1,3.5/Math.max(1,dg))
   keysAt=time+(h.lock!=null?.32:chase?.38:dg<6?.64:.84)
   if(h.lock==null)play(94,.23,level*1.5,pan,0,38,'triangle')
   for(let j=0;j<3;j++)play([1540,2120,1340][j],.19,level*.35,pan,.05+j*.054)
   if(dg<7||(chase&&h.target===p.id)){const hb=chase?.13:.085*Math.min(1,4.5/Math.max(1,dg));play(78,.26,hb,0,0,46);play(62,.21,hb*.72,0,.17,40)}
  }
  const bits=g.doors.map(Number).join('')
  if(doors&&doors!==bits){
   const i=g.doors.findIndex((v,i)=>Number(v)!==Number(doors[i]))
   const gain=.18/(1+dist(p,target(i))*.13)
   play(825,.59,gain,side(i)*.5,0,420,'noise');play(215,.38,gain*.65,side(i)*.5,.05,77,'triangle');play(133,.22,gain,0,.37,65)
  }
  doors=bits
  if(count<g.found.length){
   play(2200,.092,.21,0,0,2200,'noise');play(1200,.13,.14,0,.11,1200,'noise')
   play(122,.97,.08,0,.38,48,'triangle')
  }
  count=g.found.length
  if(loop!==Math.floor((time+15)/23)){
   loop=Math.floor((time+15)/23)
   if(time>1){play(107,3.5,.3,-.3,0,107,'noise');play(59,2.7,.065,.25,.16,32)}
  }
  const b=Math.floor(time/3.4)
  if(beat===b)return
  beat=b
  if(b%4===1){const pan=Math.sin(p.yaw+1.8);for(const delay of [0,.34,.79])play(142,.31,.071,pan,delay,63,'triangle')}
  const active=g.tasks.filter(i=>!g.found.includes(i)).sort((a,b)=>dist(p,target(a))-dist(p,target(b)))[0]
  if(active==null)return
  const q=target(active),d=dist(p,q)
  if(d>9||(Math.abs(p.x)>2.7&&!insideRoom(p,active)))return
  const pan=((q.x-p.x)*Math.cos(p.yaw)-(q.z-p.z)*Math.sin(p.yaw))/Math.max(1,d)
  const gain=.085*Math.min(1,3.9/d)*(g.doors[active]?1:.61)
  switch(active){
   case 0:for(let i=0;i<5;i++){play(762,.18,gain,pan,i*.113);play(969,.16,gain*.44,pan,i*.113)}break
   case 1:for(let i=0;i<4;i++)play(i%2?925:680,.09,gain*1.3,pan,i*.52,190,'triangle');break
   case 2:play(2300,1.25,gain,pan,0,2300,'noise');play(462,.42,gain*.4,pan,.52,421);break
   case 3:play(970,1.6,gain*1.8,pan,0,970,'noise');play(337,.9,gain,pan,.28,199);break
   case 4:for(let i=0;i<3;i++)play(392+i*74,.45,gain,pan,i*.32,720+i*145);break
   case 5:[659,494,523,330].forEach((n,i)=>play(n,.73,gain,pan,.38*i,n*.992));break
  }
 }
 return {step,stop}
}
