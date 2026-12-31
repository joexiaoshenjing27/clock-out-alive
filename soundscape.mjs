import {side,roomZ,insideRoom,dist,target} from './rules.mjs'

// Synthesized horror soundscape: sub-bass detuned drone, fluorescent hum, chain drag,
// discovery stinger, tinnitus, physical elevator mechanics, and 6 unique room tool loops.
export function soundscape(ctx,master){
 const samples=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
 const data=samples.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const muffle=ctx.createBiquadFilter()
 muffle.type='lowpass';muffle.frequency.value=16000;muffle.connect(master)
 // Rain / distant corridor draft
 const weather=ctx.createGain(),filter=ctx.createBiquadFilter(),noise=ctx.createBufferSource()
 noise.buffer=samples;noise.loop=true;filter.type='lowpass';filter.frequency.value=2400
 weather.gain.value=0;noise.connect(filter).connect(weather).connect(muffle);noise.start()
 // Dual detuned sub-bass horror drone (38Hz + 55.5Hz) + 100Hz fluorescent hum
 const drone1=ctx.createOscillator(),drone2=ctx.createOscillator(),hum=ctx.createOscillator()
 const droneGain=ctx.createGain(),humGain=ctx.createGain()
 drone1.type='sawtooth';drone1.frequency.value=38
 drone2.type='triangle';drone2.frequency.value=55.5
 hum.type='sawtooth';hum.frequency.value=100
 const droneLP=ctx.createBiquadFilter();droneLP.type='lowpass';droneLP.frequency.value=110
 const humBP=ctx.createBiquadFilter();humBP.type='bandpass';humBP.frequency.value=100;humBP.Q.value=4
 droneGain.gain.value=0;humGain.gain.value=0
 drone1.connect(droneLP);drone2.connect(droneLP);droneLP.connect(droneGain).connect(muffle)
 hum.connect(humBP).connect(humGain).connect(muffle)
 drone1.start();drone2.start();hum.start()
 // High-pitched tinnitus when Watchman is very close or chasing
 const ring=ctx.createOscillator(),ringGain=ctx.createGain()
 ring.type='sine';ring.frequency.value=3850;ringGain.gain.value=0
 ring.connect(ringGain).connect(master);ring.start()

 function play(freq,len,gain,pan=0,delay=0,end=freq,kind='sine',q=1.2){
  const t=ctx.currentTime+delay,amp=ctx.createGain(),st=ctx.createStereoPanner()
  st.pan.value=Math.max(-1,Math.min(1,pan))
  let src
  if(kind==='noise'){
   src=ctx.createBufferSource();src.buffer=samples
   const band=ctx.createBiquadFilter();band.type='bandpass';band.frequency.value=freq;band.Q.value=q
   src.connect(band).connect(amp)
  }else{
   src=ctx.createOscillator();src.type=kind;src.frequency.setValueAtTime(freq,t);src.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+len)
   src.connect(amp)
  }
  amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(Math.max(.0002,gain),t+Math.min(len*.2,.06));amp.gain.exponentialRampToValueAtTime(.0001,t+len)
  amp.connect(st).connect(muffle);src.start(t);src.stop(t+len+.03)
 }

 // Sharp horror stinger when the Watchman spots or chases you
 function stinger(){
  play(72,1.35,.22,0,0,54,'sawtooth')
  play(76,1.25,.18,-.2,.02,58,'sawtooth')
  play(920,.65,.11,.15,0,580,'sawtooth')
  play(2600,.35,.09,0,0,1400,'noise',3)
 }

 // Physical 3D elevator mechanical cues
 function elevator(kind){
  if(kind==='close'){
   play(420,.55,.18,0,0,190,'noise',2.2)
   play(92,.32,.22,0,.48,44,'triangle')
  }else if(kind==='motor'){
   play(58,1.8,.14,0,0,66,'sawtooth')
   play(180,1.7,.08,0,0,220,'noise',3.5)
  }else if(kind==='floor'){
   play(1280,.06,.07,0,0,820,'square')
  }else if(kind==='arrive'){
   play(68,.55,.26,0,0,32,'triangle')
   play(310,.28,.16,0,.05,120,'noise',1.8)
   play(840,.42,.08,0,.18,790,'sine')
  }else if(kind==='open'){
   play(520,.6,.16,0,0,260,'noise',2.2)
   play(140,.2,.14,0,.5,95,'triangle')
  }
 }

 // EMF meter click / EMF-5 shrill alarm
 function emfBeep(level){
  if(level<=1)return
  if(level>=5){
   play(2480,.13,.13,0,0,2620,'sawtooth')
   play(1240,.13,.09,0,.02,1310,'square')
  }else if(level>=3){
   play(920+level*180,.06,.07,0,0,860,'square')
  }else{
   play(640,.04,.045,0,0,580,'triangle')
  }
 }
 // Physical room sealing sound (success slam + resonance vs failure burn + watchman screech)
 function sealFx(ok){
  if(ok){
   play(84,.7,.26,0,0,34,'triangle')
   play(520,.9,.12,0,.06,260,'sawtooth')
   play(1400,.25,.14,0,0,620,'noise',2)
  }else{
   stinger()
   play(1800,.45,.15,0,0,420,'noise',1.6)
  }
 }
 // Unique interactive sound loop ticks for each of the 6 rooms while holding E
 function workTick(room){
  switch(room){
   case 0: // 701 Telephone handset static & broken dial tone
    play(1650,.18,.08,0,0,1650,'noise',4)
    play(440,.14,.05,0,.04,428,'sine')
    break
   case 1: // 702 Clock gear ratchet clicks
    play(1850,.045,.1,0,0,620,'square')
    play(1240,.04,.08,0,.14,480,'triangle')
    break
   case 2: // 703 VCR tape rewind motor whirr
    play(290,.24,.09,0,0,340,'sawtooth')
    play(2400,.22,.07,0,0,2100,'noise',2.5)
    break
   case 3: // 704 Shortwave radio frequency sweep & static
    play(1100+Math.random()*900,.2,.1,0,0,900,'noise',3.2)
    play(520+Math.random()*380,.18,.05,0,0,460,'sine')
    break
   case 4: // 705 Rusted tin box metal scrape
    play(1950,.2,.11,0,0,980,'noise',4.5)
    play(180,.16,.08,0,.05,110,'triangle')
    break
   case 5: // 706 Detuned music-box chime + fabric tear
    play([622,587,554,466][Math.floor(Math.random()*4)],.38,.09,0,0,440,'triangle')
    play(1400,.12,.06,0,.08,900,'noise',2)
    break
  }
 }

 let beat=-1,loop=-1,vol=0,cut=16000,dVol=0,hVol=0,rVol=0,doors='',count=0,keysAt=0,decoyAt=-1,wasChase=false,stepParity=0
 function stop(){
  const t=ctx.currentTime
  weather.gain.setTargetAtTime(0,t,.16)
  droneGain.gain.setTargetAtTime(0,t,.16)
  humGain.gain.setTargetAtTime(0,t,.16)
  ringGain.gain.setTargetAtTime(0,t,.12)
  muffle.frequency.setTargetAtTime(16000,t,.12)
  vol=dVol=hVol=rVol=0;cut=16000;beat=loop=-1;doors='';count=0;decoyAt=-1;wasChase=false
 }
 function step(g,p,paused){
  if(!g||g.phase==='pay'){if(vol||dVol||hVol||rVol)stop();return}
  const floor=g.phase==='floor',time=g.time,t=ctx.currentTime
  const volume=paused?.006:p.hide!=null?.024:floor?.058+.01*Math.min(5,Math.abs(p.x)):.026
  if(Math.abs(volume-vol)>.003){vol=volume;weather.gain.setTargetAtTime(vol,t,.28)}
  const targetDrone=!floor||paused?0:p.hide!=null?.048:.036
  if(Math.abs(targetDrone-dVol)>.002){dVol=targetDrone;droneGain.gain.setTargetAtTime(dVol,t,.32)}
  const targetHum=!floor||paused?0:.014
  if(Math.abs(targetHum-hVol)>.002){hVol=targetHum;humGain.gain.setTargetAtTime(hVol,t,.3)}
  const targetCut=p.hide===3?560:p.hide!=null?880:16000
  if(targetCut!==cut){cut=targetCut;muffle.frequency.setTargetAtTime(cut,t,.14)}
  if(!floor||paused){
   if(rVol){rVol=0;ringGain.gain.setTargetAtTime(0,t,.15)}
   doors='';count=g.found.length;wasChase=false;return
  }
  if(g.decoy?.rang&&g.decoy.at!==decoyAt){
   decoyAt=g.decoy.at
   const dd=Math.max(1,dist(p,g.decoy))
   const pan=((g.decoy.x-p.x)*Math.cos(p.yaw)-(g.decoy.z-p.z)*Math.sin(p.yaw))/dd
   const gain=.14*Math.min(1,4/dd)
   for(let j=0;j<6;j++)play(j%2?1380:1040,.11,gain,pan,j*.14,j%2?1320:980,'triangle')
  }
  const h=g.ghost,dg=dist(p,h)
  const chasing=(h.mode==='chase'||h.mode==='inspect')&&h.target===p.id
  if(chasing&&!wasChase)stinger()
  wasChase=chasing
  // Subtle high-pitched tinnitus under extreme proximity or chase
  const targetRing=!h.stun&&(chasing||dg<5)?(chasing?.018:.011*Math.max(0,1-dg/5)):0
  if(Math.abs(targetRing-rVol)>.002){rVol=targetRing;ringGain.gain.setTargetAtTime(rVol,t,.2)}

  // Asymmetric limping Watchman footsteps + dragging iron chain scrape + double heartbeat
  if(time<keysAt-1.5)keysAt=0
  if(dg<12&&!h.stun&&time>=keysAt){
   const chase=h.mode==='chase',pan=((h.x-p.x)*Math.cos(p.yaw)-(h.z-p.z)*Math.sin(p.yaw))/Math.max(1,dg)
   const level=(p.hide!=null?.072:.125)*Math.min(1,3.8/Math.max(1,dg))
   stepParity^=1
   const baseGap=h.lock!=null?.34:chase?(stepParity?.28:.42):dg<6?(stepParity?.52:.78):(stepParity?.66:.96)
   keysAt=time+baseGap
   if(h.lock!=null){
    // Metallic rattling against locked iron gate
    play(1150,.14,level*.9,pan,0,460,'noise',3)
    play(190,.16,level*1.1,pan,.04,72,'triangle')
   }else if(stepParity){
    // Heavy boot thud
    play(82,.26,level*1.7,pan,0,32,'triangle')
   }else{
    // Limping foot + rusted iron chain scraping terrazzo floor
    play(64,.22,level*1.2,pan,0,28,'triangle')
    play(1850,.34,level*.65,pan,.03,1150,'noise',3.8)
   }
   if(dg<7.5||chasing){
    const hb=chasing?.16:.095*Math.min(1,4.8/Math.max(1,dg))
    play(68,.24,hb,0,0,40);play(56,.2,hb*.75,0,.17,34)
   }
  }
  const bits=g.doors.map(Number).join('')
  if(doors&&doors!==bits){
   const i=g.doors.findIndex((v,i)=>Number(v)!==Number(doors[i]))
   const gain=.2/(1+dist(p,target(i))*.13)
   play(780,.62,gain,side(i)*.5,0,360,'noise',2);play(190,.4,gain*.75,side(i)*.5,.05,68,'triangle');play(115,.26,gain,0,.38,52)
  }
  doors=bits
  if(count<g.found.length){
   // Investigation completed: eerie metallic resonance
   play(110,1.15,.14,0,0,42,'sawtooth')
   play(1600,.14,.12,0,.04,740,'noise',2.5)
  }
  count=g.found.length
  // Distant thunder / building pipe groan every 23s
  if(loop!==Math.floor((time+15)/23)){
   loop=Math.floor((time+15)/23)
   if(time>1){play(94,3.8,.28,-.3,0,72,'noise',1.4);play(48,3,.08,.25,.16,28,'sawtooth')}
  }
  const b=Math.floor(time/3.4)
  if(beat===b)return
  beat=b
  // Ambient dripping water / distant iron creak
  if(b%4===1){
   const pan=Math.sin(p.yaw+1.8)
   play(1380,.08,.04,pan,0,1920,'sine')
   play(210,.55,.045,-pan,.4,135,'sawtooth')
  }
  // Room-specific ambient anomaly lure sound
  const active=g.tasks.filter(i=>!g.found.includes(i)).sort((a,b)=>dist(p,target(a))-dist(p,target(b)))[0]
  if(active==null)return
  const q=target(active),d=dist(p,q)
  if(d>9||(Math.abs(p.x)>2.7&&!insideRoom(p,active)))return
  const pan=((q.x-p.x)*Math.cos(p.yaw)-(q.z-p.z)*Math.sin(p.yaw))/Math.max(1,d)
  const gain=.09*Math.min(1,3.9/d)*(g.doors[active]?1:.61)
  switch(active){
   case 0:for(let i=0;i<5;i++){play(762,.16,gain,pan,i*.113);play(969,.14,gain*.44,pan,i*.113)}break
   case 1:for(let i=0;i<4;i++)play(i%2?925:680,.08,gain*1.3,pan,i*.52,190,'triangle');break
   case 2:play(2300,1.25,gain,pan,0,2300,'noise',2);play(462,.42,gain*.4,pan,.52,421);break
   case 3:play(970,1.6,gain*1.8,pan,0,970,'noise',2.4);play(337,.9,gain,pan,.28,199);break
   case 4:for(let i=0;i<3;i++)play(320+i*58,.48,gain,pan,i*.35,540+i*90);break
   case 5:[622,494,523,311].forEach((n,i)=>play(n,.76,gain,pan,.4*i,n*.97,'triangle'));break
  }
 }
 return {step,stop,elevator,workTick,stinger,emfBeep,sealFx}
}
