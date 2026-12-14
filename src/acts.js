import * as T from 'three'
import {mesh,bake} from './craft.js'
export const titles=['月轮回廊','蔷薇剧场','星轨天穹']
export const actAt=d=>Math.floor(d/192)%3
const gem=new T.OctahedronGeometry(),ring=new T.TorusGeometry(1,.016,5,64)
const bright=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const velvet=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.26,roughness:.52})
const cache=[]
const palettes=[[0x65dbff,0x667cff,0xffde99],[0xff91b6,0xb63776,0xffd58e],[0x78ffed,0x8861f4,0xffecbd]]
function build(k){
 const fixed=new T.Group(),wheel=new T.Group(),cloth=new T.Group()
 const [a,b,gold]=palettes[k]
 function add(parent,geo,c,x,y,z,w,h=w,d=w,ang=0){
  const o=mesh(parent,geo,c,x,y,z);o.scale.set(w,h,d);o.rotation.z=ang;return o
 }
 // Recessed brass lane borders and distinct floor inlays.
 for(const s of [-1,1]){
  for(const x of [1.5,4.14,4.23])add(fixed,new T.BoxGeometry(),gold,s*x,.008,0,.018,.01,24)
  for(let n=-10;n<=10;n+=4){
   const x=s*1.5
   add(fixed,gem,gold,x,.016,n,.09,.012,.34)
   add(fixed,gem,a,x,.02,n,.045,.013,.19)
  }
  if(k===1){
   for(let j=-11;j<12;j+=2){
    const filigree=add(fixed,ring,gold,s*3.89,.014,j,.21,.91,.18)
    filigree.rotation.x=-Math.PI/2
   }
  }
  if(k===0){
   // Tall lancet windows and pipe-organ ranks
   for(let j=-4;j<=4;j++){
    const h=7.6-Math.abs(j)*.95
    add(cloth,new T.CylinderGeometry(.23,.23,h,10),0x58648a,s*(8+j*.5),h/2,-9,1)
    add(fixed,gem,j%2?a:gold,s*(8+j*.5),h,-9,.15,.56,.15)
    add(fixed,gem,b,s*(8+j*.5),h/2,-8.76,.044,h*.41,.06)
   }
  }else if(k===1){
   // Folded stage curtains, outer valance and strings of suspended lamps
   for(let i=0;i<13;i++){
    const x=s*(5.4+i*.43),h=12+Math.sin(i*.53)*1.36
    add(cloth,new T.CylinderGeometry(.34,.26,h,10),i%2?0x82194b:0x4b164c,x,13-h*.5,-6+.25*Math.sin(i*2),1)
    add(fixed,gem,gold,x,13-h,-5.55,.163,.51,.12)
   }
   for(let j=0;j<=40;j++){
    const f=j/40,y=9.1-2.94*Math.sin(f*Math.PI)
    add(fixed,gem,j%4?gold:a,s*5.05,y,12-24*f,.063,j%4?.07:.47,.07)
   }
  }else{
   for(let j=0;j<24;j++){
    const x=s*(5.6+Math.sin(j*.36)*.67),z=j-12,y=4+Math.cos(j*.36)*2.6
    add(fixed,gem,j%3?b:a,x,y,z,.106,.44,.106,j*.22)
    add(fixed,gem,gold,s*5.9,8-y,z,.099,.29,.099)
   }
   for(let j=0;j<3;j++)add(fixed,ring,j===1?a:gold,0,3.2,-8+j*.55,6.17,7.7,5).rotation.y=.12*(j-1)
  }
 }
 for(const r of [1,1.12,1.61,1.68])add(wheel,ring,r<1.2?a:gold,0,0,0,r)
 if(k===1){
  for(let j=-9;j<=9;j++){
   const x=j*.52,y=9.1-1.8*Math.cos(x*.58)
   add(cloth,new T.CylinderGeometry(.34,.3,4,10),j%2?0x82194b:0x4b164c,x,y+2,-6,1)
   add(fixed,gem,gold,x,y,-5.75,.19,.26,.13)
  }
 }
 if(k===2){
  for(let j=0;j<40;j++){
   const t=j*Math.PI/20
   add(fixed,gem,j%2?gold:a,Math.cos(t)*4.25,7.9+1.24*Math.sin(t),-7+Math.sin(t)*3.52,.073,.16,.073)
  }
 }
 const count=[12,8,16][k]
 for(let i=0;i<count;i++){
  const t=i*2*Math.PI/count,x=Math.cos(t),y=Math.sin(t)
  if(k!==2)add(wheel,ring,i%2?gold:a,x*.71,y*.71,.03,.68,k===0?.18:.33,.27,t)
  add(wheel,gem,i%2?b:a,x*1.37,y*1.37,0,.24,.071,.08,t)
  add(wheel,gem,gold,x*1.69,y*1.69,0,.14,.044,.048,t)
  if(k===2)add(wheel,ring,b,0,0,0,1.53,.52,.34,t)
 }
 add(wheel,gem,a,0,0,0,.19,.38,.17)
 bake(cloth,velvet);bake(fixed,bright);bake(wheel,bright)
 fixed.add(cloth);return {fixed,wheel}
}
export function scenery(g){
 const acts=palettes.map((_,i)=>{
  const {fixed,wheel}=cache[i]??=build(i)
  const set=fixed.clone()
  const wheels=[-1,1].map(s=>{
   const w=wheel.clone();w.position.set(s*5.94,4.37,-5.1);w.rotation.y=-s*.47;set.add(w);return w
  })
  g.add(set);return {set,wheels}
 })
 return {select(i){acts.forEach(({set},k)=>set.visible=k===i)},spin(t){
  for(const {set,wheels} of acts)if(set.visible)wheels.forEach((w,i)=>w.rotation.z=t*(i?1:-1))
 }}
}
// Authored lanes use relative mirror variants. Each 8-row phrase ends on the centre.
const paths=[[0,0,-1,0,1,1,0,0],[0,1,0,-1,-1,0,1,0],[0,-1,0,1,0,-1,0,0]]
export function phrase(n){
 const act=actAt(n*24),i=n%8,mirror=Math.floor(n/24)%2?-1:1
 const lane=paths[act][i]*mirror
 const bonus=lane?0:mirror*(i%4<2?1:-1)
 const pattern=[
  ['rest','boost','vault','duck','spring','fork','vault','duck'],
  ['rest','duck','shutter','fork','boost','vault','spring','shutter'],
  ['rest','spring','vault','shutter','duck','boost','fork','shutter']
 ][act][i]
 return {act,lane,bonus,pattern,mirror}
}
export function atmosphere(scene,rim){
 const colors=[0x343f78,0x73365b,0x244d63].map(c=>new T.Color(c))
 const dust=new T.BufferGeometry()
 const points=Array.from({length:540},()=>[Math.random()*32-16,Math.random()*14-2,Math.random()*75-67])
 dust.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
 const mat=new T.PointsMaterial({color:0xb8faff,size:.063,transparent:true,opacity:.77,blending:T.AdditiveBlending,depthWrite:false})
 const particles=new T.Points(dust,mat);particles.frustumCulled=false;scene.add(particles)
 const hues=palettes.map(p=>new T.Color(p[0]))
 let clock=0
 return (dist,dt)=>{
  const k=actAt(dist),f=1-Math.exp(-dt*2.3)
  scene.fog.color.lerp(colors[k],f);rim.color.lerp(hues[k],f);mat.color.lerp(hues[k],f)
  clock+=dt
  const attr=dust.attributes.position
  points.forEach(([x,y,z],i)=>attr.setXYZ(i,x+.38*Math.sin(clock+i),y+.47*Math.sin(i+clock*.72),((z+67+dist*.76)%75)-67))
  attr.needsUpdate=true
 }
}
