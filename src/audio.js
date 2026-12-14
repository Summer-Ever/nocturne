// Original score in D minor. A sixteenth-note clock schedules ahead of rendering.
const roots=[[50,46,53,48,50,43,46,45],[46,48,50,53,46,43,45,45],[50,53,48,46,43,46,45,50]]
const lines=[
 [81,0,77,76,74,0,72,0,74,77,81,84,82,0,81,0,81,0,79,77,76,0,72,0,74,76,77,79,76,0,73,0],
 [74,77,82,0,81,0,79,77,76,79,84,0,82,81,79,0,77,81,86,0,84,82,81,77,79,0,76,0,73,0,76,81],
 [86,0,81,77,81,0,84,0,88,86,84,81,82,0,77,0,79,82,86,89,88,0,86,0,85,81,76,73,74,0,0,0]
]
const hz=n=>440*2**((n-69)/12)
export function orchestra(opt){
 let ctx,music,fx,master,echo,noise,timer,next=0,tick=0,act=0,playing=false,burning=false
 function unlock(){
  if(!window.AudioContext)return
  if(!ctx){
   ctx=new AudioContext()
   master=ctx.createGain();music=ctx.createGain();fx=ctx.createGain()
   const limiter=ctx.createDynamicsCompressor()
   music.connect(master);fx.connect(master);master.connect(limiter).connect(ctx.destination)
   echo=ctx.createDelay();echo.delayTime.value=.375
   const tail=ctx.createGain();tail.gain.value=.21
   const low=ctx.createBiquadFilter();low.frequency.value=3400
   echo.connect(low).connect(tail);tail.connect(echo);tail.connect(music)
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
   const data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   timer=setInterval(schedule,34);mix()
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }
 function mix(){
  if(!ctx)return
  for(const [bus,target] of [[master,opt.mute?0:.83],[music,playing?opt.music/100:0],[fx,opt.effects/100]])
   bus.gain.setTargetAtTime(target,ctx.currentTime,.027)
 }
 function tone(freq,dur,vol,type='sine',at=ctx.currentTime,bus=fx,end=0,attack=.005,wet=false){
  const osc=ctx.createOscillator(),env=ctx.createGain()
  osc.type=type;osc.frequency.setValueAtTime(freq,at)
  if(end)osc.frequency.exponentialRampToValueAtTime(end,at+dur*.82)
  env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(vol,at+attack)
  env.gain.exponentialRampToValueAtTime(.0001,at+dur)
  osc.connect(env);env.connect(bus);if(wet)env.connect(echo)
  osc.start(at);osc.stop(at+dur+.01)
 }
 function air(f,to,d,v,at=ctx.currentTime,bus=fx){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain()
  src.buffer=noise;filter.type='bandpass';filter.Q.value=1.2
  filter.frequency.setValueAtTime(f,at);filter.frequency.exponentialRampToValueAtTime(to,at+d)
  env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(v,at+.01);env.gain.exponentialRampToValueAtTime(.0001,at+d)
  src.connect(filter).connect(env).connect(bus);src.start(at);src.stop(at+d)
 }
 function score(i,t){
  const bar=Math.floor(i/16)%8,k=i%16,r=roots[act][bar],third=r===50||r===43?3:4
  const chord=[r,r+third,r+7,r+12,r+12+third,r+19]
  if(!k)for(const n of chord.slice(0,4)){
   tone(hz(n),2.7,.078,'triangle',t,music,0,.27)
   tone(hz(n)*1.003,2.65,.057,'sine',t,music,0,.32)
  }
  if(i%2===0||burning||act===2){
   const n=chord[[0,2,3,4,5,4,3,2,1,2,4,5,3,4,2,1][k]]+12
   tone(hz(n),.49,i%2?.038:.083,'sine',t,music,0,.006,true)
  }
  if(!(i%2)){
   const n=lines[act][(i>>1)%32]
   if(n){
    tone(hz(n),.81,.104,'triangle',t,music,0,.041,true)
    tone(hz(n+12),.46,.032,'sine',t,music,0,.015,true)
   }
  }
  if(!(k%4)){
   tone(hz(r-12),.64,.175,'triangle',t,music,0,.018)
   if(act||burning||k%8===0)tone(151,.29,.34,'sine',t,music,43)
  }
  if(k===4||k===12)air(1800,460,.19,.21,t,music)
  if(k%4===2||burning&&k%2)air(9200,4500,.088,.094,t,music)
 }
 function schedule(){
  if(!playing||ctx.state!=='running')return
  if(next<ctx.currentTime)next=ctx.currentTime+.015
  while(next<ctx.currentTime+.18){score(tick++,next);next+=.125}
 }
 function state(run,section,rush,restart=false){
  act=section;burning=rush
  if(!ctx)return
  if(restart){tick=0;next=ctx.currentTime+.025}
  if(run!==playing||restart){playing=run;mix();schedule()}
 }
 function cue(name,index=0){
  if(!ctx||opt.mute)return
  const t=ctx.currentTime
  const bells=(notes,v=.13)=>notes.forEach((n,i)=>tone(hz(n),.64,v,'sine',t+i*.061))
  switch(name){
   case 'step':air(1400,350,.076,.084);tone(148,.064,.052,'sine',t,fx,74);break
   case 'turn':air(460,2400,.17,.16);break
   case 'jump':air(700,3200,.28,.22);tone(index?440:290,.23,.12,'sine',t,fx,index?988:660);break
   case 'drop':air(3400,120,.28,.32);break
   case 'slide':air(3400,480,.66,.28);break
   case 'land':tone(156,.16,.19,'sine',t,fx,48);air(730,160,.14,.31);break
   case 'gem':bells([[74,77,81,84,86,89][index%6]],.12);break
   case 'pad':air(160,5000,.81,.43);bells([62,69,74,81]);break
   case 'spring':tone(186,.6,.25,'triangle',t,fx,1200);bells([74,81,86]);break
   case 'dash':air(180,3900,.96,.53);bells([62,69,74,77,81,86,89],.2);break
   case 'glass':air(7000,1200,.4,.55);bells([98,102,93,105,87],.12);break
   case 'act':bells([62,74,81,86],.19);break
   case 'over':air(3100,220,.75,.45);tone(247,.94,.22,'triangle',t,fx,50);bells([77,73,69,62]);break
  }
 }
 return {unlock,state,cue,mix,dispose(){clearInterval(timer);ctx?.close()}}
}

