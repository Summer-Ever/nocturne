import {scenery,phrase} from './acts.js'
import * as T from 'three'
import {decor,halo} from './opera.js'
export const length=24
export function route(last,random=Math.random){
 return T.MathUtils.clamp(last+Math.floor(random()*3)-1,-1,1)
}
export function track(scene){
 const cyan=0x7effff,pink=0xffac99,gold=0xffdc99
 const cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),edge=new T.EdgesGeometry(cube)
 const mats=new Map()
 function solid(c){
  if(!mats.has(c))mats.set(c,new T.MeshBasicMaterial({color:c}))
  return mats.get(c)
 }
 function add(g,geo,c,x,y,z,w=1,h=1,d=1){
  const m=new T.Mesh(geo,c.isMaterial?c:solid(c))
  m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=768
 const ctx=canvas.getContext('2d'),data=ctx.createImageData(384,768)
 for(let y=0,i=0;y<768;y++)for(let x=0;x<384;x++){
  const v=Math.sin(x*.04+y*.029+2*Math.sin(y*.031+x*.019)+.18*Math.cos(x*.2-y*.08))
  const edge=Math.exp(-Math.min(x,384-x)*.041)
  const light=Math.pow(Math.cos(y*Math.PI/96+.062*Math.sin(x*1.4)),12)
  const a=14+5*v+18*Math.pow(Math.abs(v),130)+Math.random()*4+edge*(46+73*light)+13*light
  data.data.set([a+5+edge*(x>192?56:0),a+10+edge*(x<192?51:0),a+32+edge*32,255],i);i+=4
 }
 ctx.putImageData(data,0,0)
 ctx.strokeStyle='#a7cdef35'
 for(let i=0;i<3;i++)for(let j=0;j<8;j++)ctx.strokeRect(i*128+1,j*96+1,126,94)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const floor=new T.MeshStandardMaterial({map,roughness:.74})
 const arch=new T.TorusGeometry(5,.095,6,48,Math.PI)
 const glass=[0xff507c,0xffc26e,0x9e78ff].map(color=>new T.MeshPhongMaterial({color,emissive:color,emissiveIntensity:.34,transparent:true,opacity:.69,shininess:98}))
 const aura=halo()
 function bloom(parent,c,x,y,z,w,h){
  const sp=new T.Sprite(new T.SpriteMaterial({color:c,map:aura,depthWrite:false,transparent:true,blending:T.AdditiveBlending,opacity:.7}))
  sp.position.set(x,y,z);sp.scale.set(w,h,1);parent.add(sp)
 }
 const pool=Array.from({length:8},()=>{
  const g=new T.Group();scene.add(g);decor(g)
  add(g,cube,floor,0,-.2,0,9,.4,length)
  for(const s of [-1,1]){
   const c=s<0?cyan:pink
   bloom(g,c,s*5,3,.94,3.9,4.6)
   for(const z of [-9,-6,-3,3,6,9,12])bloom(g,c,s*4.74,.9,z,1.55,1.55)
   add(g,cube,c,s*4.46,.025,0,.105,.07,length)
   add(g,cube,c,s*4.32,.02,0,.024,.03,length)
   add(g,cube,0x52426e,s*5,2.6,0,.46,5.2,.48)
   add(g,cube,gold,s*4.78,2.6,.25,.055,5.2,.06)
   for(const y of [.4,4.95,5.3])add(g,cube,gold,s*5,y,0,.84,.15,.84)
   add(g,gem,glass[2],s*8,4,-7,1,2.6,1)
   add(g,gem,c,s*8,4,-7,.33,1.95,.33)
   add(g,gem,c,s*5,3,.45,.23,.66,.23)
  }
  add(g,arch,gold,0,5.2,0)
  add(g,arch,0x735798,0,5.2,0,1.1,1.1,1)
  for(let i=-3;i<=3;i++)add(g,gem,i?gold:cyan,Math.sin(i*.28)*5,5.2+5*Math.cos(i*.28),0,.21,i?.45:1,.23)
  const blocks=[-1,0,1].map(l=>{
   const b=add(g,cube,glass[0],3*l,0,0,2.63,1,.65)
   b.add(new T.LineSegments(edge,new T.LineBasicMaterial({color:0xfff1e0})))
   const crest=add(b,gem,0xfff4db,0,0,.54,.049,.119,.033)
   for(const s of [-1,1]){
    add(b,cube,gold,s*.459,0,.506,.007,.95,.008)
    add(b,cube,gold,0,s*.443,.506,.92,.009,.008)
    add(b,cube,0xffeac8,s*.097,0,.51,.129,.009,.008)
   }
   return b
  })
  const coins=[-6,-2,2,6].map(z=>{
   const m=add(g,gem,cyan,0,1,z,.24,.41,.24)
   bloom(m,cyan,0,0,0,6,3.6);add(m,gem,gold,0,0,0,1.22,.46,1.22);return m
  })
  const pad=add(g,cube,cyan,0,.05,9,2.35,.09,3)
  for(let i=-1;i<=1;i++)for(const s of [-1,1])add(pad,cube,0x152147,s*.17,.56,i*.29,.39,.2,.055).rotation.y=-s*.47
  const extras=[4,0,-4].map(z=>{
   const m=add(g,gem,0xffcd68,0,1,z,.29,.39,.29)
   bloom(m,0xffbe72,0,0,0,6,4);add(m,gem,0xfff4b1,0,0,0,1.18,.55,1.18)
   m.bonus=true;return m
  })
  return {g,blocks,coins,pad,extras,stage:scenery(g)}
 })
 let n
 function place(ch,z){
  ch.g.position.z=z
  const {lane,act,pattern,bonus}=phrase(n)
  ch.stage.select(act);ch.pattern=pattern;ch.act=act
  ch.blocks.forEach((b,i)=>{
   const special=i-1===bonus
   b.visible=pattern!=='rest'&&i-1!==lane&&!(pattern==='fork'&&special)
   b.userData.shutter=pattern==='shutter'
   const k=b.userData.shutter?1:special?({vault:0,duck:1,boost:2,spring:0}[pattern]??2):(act+n+i)%3
   b.material=glass[k];b.scale.y=[1.14,1.65,4][k]
   b.position.y=b.scale.y/2+(k===1?1.16:0)
  })
  ch.coins.forEach(m=>{m.visible=true;m.position.x=lane*3})
  ch.launch=pattern==='spring'
  ch.extras.forEach((m,i)=>{
   m.visible=pattern!=='rest'
   m.position.x=3*(ch.launch?lane:bonus)
   m.position.y=ch.launch?[4,6.5,7.5][i]:pattern==='vault'?[1.75,2.68,1.75][i]:(pattern==='duck'||pattern==='shutter')?.52:1
  })
  ch.pad.visible=pattern==='boost'||ch.launch
  ch.pad.position.x=3*lane
  ch.pad.material=solid(ch.launch?pink:cyan)
  n++
 }
 function reset(){n=0;pool.forEach((ch,i)=>place(ch,-i*length))}
 function move(ds){
  for(const ch of pool){
   ch.g.position.z+=ds
   if(ch.pattern==='shutter'){
    // Lower on approach, locking clear of crouching players before contact.
    const f=T.MathUtils.smoothstep(-ch.g.position.z,8,29)
    for(const b of ch.blocks)b.position.y=1.16+b.scale.y/2+3.3*f
   }
   if(ch.g.position.z>21)place(ch,ch.g.position.z-length*pool.length)
  }
 }
 return {pool,move,reset}
}
