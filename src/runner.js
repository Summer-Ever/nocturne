import {gait,pelvis} from './gait.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
export function runner(){
 const root=new T.Group(),bones=new Map(),loader=new GLTFLoader()
 let clock=0,model,lean=0,air=0
 const lining=new T.Group()
 for(const [top,bottom,h,y,color] of [[.15,.335,.43,.318,0xf3f5ff],[.326,.346,.037,.102,0xe6c193],[.33,.36,.063,.054,0x0c5167]]){
  const geo=new T.CylinderGeometry(top,bottom,h,96,6)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
   const a=Math.atan2(pos.getZ(i),pos.getX(i))
   const fold=1+.057*Math.cos(a*16)
   pos.setXYZ(i,pos.getX(i)*fold,pos.getY(i)+.012*Math.cos(a*16),pos.getZ(i)*fold)
  }
  geo.computeVertexNormals()
  const tier=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.47}))
  tier.position.y=y;lining.add(tier)
 }
 lining.scale.z=.94;root.add(lining);lining.visible=false
 async function load(){
  const {scene}=window.heroData?await loader.parseAsync(Uint8Array.from(atob(window.heroData),c=>c.charCodeAt(0)).buffer,''):await loader.loadAsync('./hero.glb')
  model=scene;scene.updateMatrixWorld(true)
  scene.traverse(o=>{
   if(o.isBone){
    const basis=o.parent.getWorldQuaternion(new T.Quaternion())
    bones.set(o.name,{o,basis,inverse:basis.clone().invert(),rest:o.quaternion.clone()})
   }
   if(o.isMesh){
    o.frustumCulled=false
    const m=o.material
    if(['Face+','附加表情'].includes(m.name))o.visible=false
    if(m.name==='Body'){
     // Cull the body underneath opaque clothing so bent poses cannot pierce the fabric.
     const geo=o.geometry, pos=geo.attributes.position, index=geo.index.array, keep=[]
     for(let i=0;i<index.length;i+=3){
      const j=index[i],h=pos.getY(j)
      if(h>.795&&h<1.23&&Math.abs(pos.getX(j))<.191)continue
      keep.push(index[i],index[i+1],index[i+2])
     }
     geo.setIndex(keep)
    }
    if(m.name==='Clothes'){
     m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
       vec3 base=diffuseColor.rgb;
       float sat=max(max(base.r,base.g),base.b)-min(min(base.r,base.g),base.b);
       diffuseColor.rgb=mix(base,vec3(.029,.15,.23)*(.55+base.g),smoothstep(.10,.28,sat));`)
     }
    }
    if(/Face|Eye|Hair/.test(m.name)){
     m.emissiveMap=m.map;m.emissive.setScalar(m.name.startsWith('Hair')?.18:.27)
     m.roughness=.75
    }
   }
  })
  model.scale.setScalar(1.22);root.add(model)
 }
 // Convert rotations in the rest coordinate system to each MMD joint's local basis.
 const axis=new T.Vector3(),delta=new T.Quaternion(),euler=new T.Euler()
 function bend(name,x=0,y=0,z=0,hinge=0){
  const b=bones.get(name);if(!b)return
  if(hinge)delta.setFromAxisAngle(axis.set(Math.cos(hinge),Math.sin(hinge),0),x)
  else delta.setFromEuler(euler.set(x,y,z,'XYZ'))
  b.o.quaternion.copy(b.inverse).multiply(delta).multiply(b.basis).multiply(b.rest)
 }
 function animate(dt,t,y,slide,tilt,running,menu){
  if(!model)return
  clock+=dt;lining.visible=!!slide
  air=T.MathUtils.damp(air,y>0?1:0,y>0?19:24,dt)
  lean=T.MathUtils.damp(lean,tilt,18,dt)
  root.rotation.z=lean
  model.rotation.y=menu?-.43:Math.PI
  const idle=Math.sin(clock*2.2),onFoot=running&&!slide?1-air:0
  const sway=onFoot*Math.sin(t+.48),twist=onFoot*Math.cos(t+.36)
  const load=onFoot*Math.sin(2*t)
  model.position.y=slide?-.905:running?T.MathUtils.lerp(pelvis(t),.015,air):.006*idle
  model.position.x=.017*sway
  // Pelvis leads. Absorb compression in the knees and counter-rotate the spine.
  bend('腰',0,-.051*twist,-.026*sway)
  const pitch=slide?1.28:running?.217-.041*load:.025
  bend('上半身',pitch,running?.101*twist:.048*idle,.039*sway)
  bend('上半身2',onFoot?-.012*load:0,.048*twist,.007*sway)
  bend('首',onFoot?-.065+.029*load:0,-.044*twist,-.011*sway)
  bend('頭',slide?-.42:running?-.088+.018*load:.014*idle,menu?.35:-.041*twist,-.007*sway)
  // The twelve radial chains belong to the skirt. Compensate for chest lean.
  for(let i=1;i<=12;i++){
   const front=Math.cos((i-10)*Math.PI/6)
   bend('chain_'+i+'_1',slide?-1.25:running?-.206+.037*load:0)
   bend('chain_'+i+'_3',slide?(-.5-1.1*front):running?-.15-.43*front+.05*Math.sin(t+i):0)
   bend('chain_'+i+'_5',running&&!slide?.065*Math.sin(t+i*.3):0)
  }
  for(const s of [-1,1]){
   const side=s>0?'L':'R',pose=gait(t,s<0)
   const thigh=slide?-1.47+s*.055:running?T.MathUtils.lerp(pose[0],-.69+s*.58,air):.055*s
   const knee=slide?.135:running?T.MathUtils.lerp(pose[1],1.05,air):.047
   for(const tag of ['', 'D']){
    bend('足'+tag+side,thigh,0,.045*s)
    bend('ひざ'+tag+side,knee)
    bend('足首'+tag+side,T.MathUtils.lerp(-.13*knee,pose[2]-thigh-knee,onFoot))
   }
   bend('腕'+side,slide?.18:running?.29+pose[3]*.64:.09,0,-s*(.84-.38*air))
   bend('ひじ'+side,running?-1.13+.21*pose[3]:-.21,0,0,s*.84)
   bend('肩'+side,onFoot?.037*pose[3]:0,0,onFoot?.036*s*pose[3]:0)
   for(let i=1;i<=20;i++){
    const phase=clock*3-i*.39+s
    bend('Bhair_'+i+side,(running?.024:.005)*Math.sin(phase)+(running&&i<5?.072:0),0,.012*Math.cos(phase)-tilt*.04)
   }
  }
 }
 return {root,load,animate}
}

