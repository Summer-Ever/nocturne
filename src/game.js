import {orchestra} from './audio.js'
import {actAt,atmosphere} from './acts.js'
import * as T from 'three'
import {night,halo} from './opera.js'
import {track} from './track'
import {runner} from './runner'
export function game(host,opt,report){
 const r=new T.WebGLRenderer({antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.1,200)
 host.append(r.domElement)
 scene.background=new T.Color(0x090b2b);scene.fog=new T.FogExp2(0x403d79,.021)
 night(scene);scene.add(new T.HemisphereLight(0xfff6ff,0xcdbfdc,1.48))
 const sun=new T.DirectionalLight(0xffebdc,1.54);sun.position.set(4,8,5);scene.add(sun)
 const stars=new T.BufferGeometry()
 stars.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:6600},()=>Math.random()*130-65),3))
 scene.add(new T.Points(stars,new T.PointsMaterial({color:0xbbdfff,size:.085})))
 const road=track(scene),hero=runner(),sound=orchestra(opt)
 opt.mix=sound.mix
 scene.add(hero.root)
 let loaded=false,error=false
 hero.load().then(()=>loaded=true).catch(e=>{error=true;console.error(e)})
 const rim=new T.DirectionalLight(0x93dcff,2.3);rim.position.set(-3,4,-5);scene.add(rim)
 const ambiance=atmosphere(scene,rim)
 const shadow=new T.Mesh(new T.PlaneGeometry(2.1,1.36),new T.MeshBasicMaterial({color:0x09092a,map:halo(),transparent:true,opacity:.94,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.015;scene.add(shadow)
 const shards=Array.from({length:36},()=>{
  const m=new T.Mesh(new T.OctahedronGeometry(.13),new T.MeshBasicMaterial({color:Math.random()<.5?0xffbbde:0x91ffff}))
  scene.add(m);m.visible=false;m.v=new T.Vector3();return m
 })
 let cadence=11.3,points=0,bonusCount=0,mode,x,lane,y,vy,jumps,slide,dist,charge,boost,dash,shake,time,speed
 function reset(state){
  cadence=11.3;points=bonusCount=0;sound.state(state==='play',0,false,true)
  mode=state;x=lane=y=vy=jumps=slide=dist=charge=boost=dash=shake=time=speed=0
  road.reset();shards.forEach(m=>m.visible=false)
 }
 reset('ready')
 function key(e){
  if(e.repeat)return
  if(e.code==='KeyM'){opt.mute=!opt.mute;sound.mix();return}
  if(!loaded)return
  const k=e.code
  if(!/^(Arrow(Up|Down|Left|Right)|Key[WASDPR]|Space|Enter)$/.test(k))return
  e.preventDefault()
  sound.unlock()
  if(k==='KeyR')return reset('play')
  if(k==='KeyP'||k==='Space'||k==='Enter'){
   if(mode==='play')mode='pause'
   else if(mode==='pause')mode='play'
   else reset('play')
   return
  }
  if(mode==='ready')reset('play')
  if(mode!=='play')return
  const before=lane
  if(k==='ArrowLeft'||k==='KeyA')lane=Math.max(-1,lane-1)
  if(k==='ArrowRight'||k==='KeyD')lane=Math.min(1,lane+1)
  if(lane!==before)sound.cue('turn')
  if((k==='ArrowUp'||k==='KeyW')&&jumps<2){
   sound.cue("jump",jumps);slide=0;vy=Math.sqrt(2*opt.gravity*opt.height);jumps++
  }
  if(k==='ArrowDown'||k==='KeyS'){
   sound.cue(y>0?"drop":"slide");if(y>0)vy=-29
   else slide=.74
  }
 }
 function step(dt){
  if(mode!=='play')return
  slide=Math.max(0,slide-dt);boost=Math.max(0,boost-dt);dash=Math.max(0,dash-dt)
  speed=Math.min(25,opt.speed+dist*.004)*(dash?1.65:boost?1.35:1)
  const ds=speed*dt,old=time
  cadence=T.MathUtils.damp(cadence,Math.min(14,9.35+speed*.13),5.5,dt)
  time+=dt*cadence
  if(!slide&&!y&&Math.floor(old/Math.PI)!==Math.floor(time/Math.PI))sound.cue('step')
  if(actAt(dist)!==actAt(dist+ds))sound.cue('act')
  dist+=ds;road.move(ds)
  x=T.MathUtils.damp(x,lane*3,14,dt)
  const airborne=y>0;vy-=opt.gravity*dt;y+=vy*dt
  if(y<=0){if(airborne)sound.cue("land");y=vy=jumps=0}
  for(const {g,blocks,coins,pad,launch,extras} of road.pool){
   const z=g.position.z
   if(z>1)for(const b of blocks)b.visible=false; if(z < -12||z>9)continue
   if(pad.visible&&Math.abs(z+9)<1.5&&Math.abs(x-pad.position.x)<1.25&&y<.18){
    pad.visible=false
    sound.cue(launch?'spring':'pad')
    if(launch){vy=Math.sqrt(14*opt.gravity);jumps=1;slide=0
     for(const m of extras){
      const flight=Math.max(0,-(z+m.position.z)/speed)
      m.position.y=1+Math.max(0,vy*flight-.5*opt.gravity*flight*flight)
     }
    }
    else boost=2.3
   }
   for(const set of [coins,extras])for(const m of set)if(m.visible&&Math.abs(z+m.position.z)<.63&&Math.abs(x-m.position.x)<.86&&y<m.position.y+.39&&y+(slide?.92:2.04)>m.position.y-.34){
    m.visible=false
    points+=m.bonus?50:10
    sound.cue('gem',charge+bonusCount)
    if(m.bonus)bonusCount++
    if(!dash)charge+=m.bonus?2:1
    if(charge>=12){charge-=12;dash=3.6;sound.cue('dash')}
   }
   if(Math.abs(z)>.61)continue
   for(const b of blocks){
    const low=b.position.y-b.scale.y/2
    if(!b.visible||Math.abs(x-b.position.x)>1.59||y>=low+b.scale.y||y+(slide?.92:2.04)<=low)continue
    if(!boost&&!dash){sound.cue('over');mode='over';return}
    sound.cue('glass');points+=100;b.visible=false;shake=.18
    for(const m of shards){
     m.visible=true;m.position.set(b.position.x+Math.random()*2-1,low+Math.random()*b.scale.y,z)
     m.v.set(Math.random()*15-7.5,Math.random()*10,Math.random()*12-4)
    }
   }
  }
 }
 function resize(){
  cam.aspect=innerWidth/innerHeight;r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.setSize(innerWidth,innerHeight);cam.updateProjectionMatrix()
 }
 function blur(){if(mode==='play')mode='pause'}
 resize();window.addEventListener('resize',resize);window.addEventListener('keydown',key);window.addEventListener('blur',blur)
 let last=performance.now(),frames=0,start=performance.now(),fps=0,stamp=0,prev=''
 r.setAnimationLoop(now=>{
  const dt=Math.min(.08,Math.max(0,(now-last)/1000));last=now
  const steps=Math.ceil(dt*120)
  for(let i=0;i<steps;i++)step(dt/steps)
  const active=mode==='play',delta=active?dt:0
  for(const m of shards)if(m.visible){
   m.position.addScaledVector(m.v,delta);m.v.y-=24*delta;m.rotation.x+=delta*12
   if(m.position.y<0)m.visible=false
  }
  const menu=mode==="ready"
  sound.state(active,actAt(dist),!!(boost||dash))
  ambiance(dist,menu?dt:delta)
  for(const ch of road.pool){
   ch.stage.spin(time*.016)
   if(menu)for(const m of [...ch.coins,...ch.extras,...ch.blocks,ch.pad])m.visible=false
   else if(ch.g.position.z>-72)for(const m of ch.extras)m.rotation.y=time*.3
  }
  hero.root.position.set(menu?.67:x,y,0);shadow.position.x=x;shadow.material.opacity=.94/(1+y)
  hero.animate(menu?dt:delta,time,y,slide,(x-lane*3)*.113,active||mode==="pause",menu)
  shake=Math.max(0,shake-delta)
  cam.position.set(x*.46+(Math.random()-.5)*shake,3.18+y*.69,opt.camera)
  cam.lookAt(x*.4,1.34+y*.61,-4)
  cam.fov=T.MathUtils.damp(cam.fov,51+(dash?17:boost?10:0),7,dt);cam.updateProjectionMatrix()
  if(menu){cam.position.set(0,1.72,2.56);cam.lookAt(0,1.39,0);cam.fov=36;cam.updateProjectionMatrix()}
  r.render(scene,cam)
  frames++;if(now-start>=500){fps=1000*frames/(now-start);frames=0;start=now}
  if(now-stamp>80||mode!==prev){
   report({points:points+Math.floor(dist),bonusCount,act:actAt(dist),loaded,error,mode,dist:Math.floor(dist),speed:Math.round(speed),charge,dash,boost,fps:Math.round(fps)})
   stamp=now;prev=mode
  }
 })
 return ()=>{sound.dispose();r.setAnimationLoop(null);window.removeEventListener('keydown',key);window.removeEventListener('resize',resize);window.removeEventListener('blur',blur);r.dispose();r.domElement.remove()}
}
