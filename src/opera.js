import * as T from 'three'
import {bake,mesh} from './craft.js'
export function night(scene){
 const sky=new T.Mesh(new T.SphereGeometry(147,32,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 v;
  float hash(vec2 p){return fract(sin(dot(p,vec2(13.65,78.23)))*43758.54);}
  float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
  void main(){
   vec3 d=normalize(v);vec2 p=d.xy;
   float f=0.,a=.5;vec2 w=p*4.;
   for(int i=0;i<6;i++){f+=noise(w)*a;w=w*2.1+3.;a*=.5;}
   float h=exp(-abs(p.y+.025)*5.);
   vec3 c=vec3(.005,.006,.04)+h*mix(vec3(.028,.26,.49),vec3(.38,.105,.25),smoothstep(-.56,.6,p.x))*(.22+f*f*2.);
   c+=vec3(.065,.038,.15)*pow(f,3.)+vec3(.13,.15,.24)*exp(-abs(p.y+.055)*24.);
   float m=length(p-vec2(-.39,.115));
   c+=vec3(.36,.64,1.)*(exp(-m*13.)+.95*(1.-smoothstep(.067,.068,m))+.38*exp(-abs(m-.084)*720.));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 }))
 scene.add(sky)
}
const marble=new T.MeshStandardMaterial({vertexColors:true,metalness:.34,roughness:.36,side:T.DoubleSide})
const glow=new T.MeshBasicMaterial({vertexColors:true})
let template
function ornament(){
 const group=new T.Group(),light=new T.Group()
 const brass=0xffbf72,stone=0x30305b
 const cylinder=new T.CylinderGeometry(1,1,1,16),ring=new T.TorusGeometry(1,.036,6,32),crystal=new T.OctahedronGeometry()
 const item=(geo,c,x,y,z,w,h=w,d=w,p=group)=>{
  const m=mesh(p,geo,c,x,y,z);m.scale.set(w,h,d);return m
 }
 for(const s of [-1,1]){
  const neon=s<0?0x80faff:0xffb69e
  for(const z of [-9,-6,-3,0,3,6,9,12]){
   const x=s*4.74
   item(cylinder,stone,x,.34,z,.092,.69,.092)
   item(crystal,brass,x,.76,z,.116,.215,.116)
   item(crystal,neon,x,.93,z,.064,.145,.064,light)
  }
  for(const h of [.19,.67])item(cylinder,brass,s*4.74,h,0,.032,24,.032).rotation.x=Math.PI/2
  for(const z of [0,12]){
   const x=s*(z?7:5.23)
   item(cylinder,stone,x,1,z,.52,16,.52)
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    item(cylinder,brass,x+.513*Math.cos(a),3,z+.513*Math.sin(a),.028,5.8,.028)
   }
   for(const y of [.12,.33,.86,4.75,5.1,5.42,6.75,6.88,7.1]){
    item(cylinder,brass,x,y,z,.71,.076,.71)
    item(cylinder,stone,x,y-.104,z,.632,.122,.632)
   }
   for(let j=-2;j<=2;j++){
    item(crystal,brass,x+j*.24,5.86-.12*Math.abs(j),z+.53,.151,.66,.089)
    item(crystal,neon,x+j*.24,5.86-.12*Math.abs(j),z+.605,.064,.36,.06,light)
   }
   item(ring,brass,x,3,z+.6,.36,.84,.42)
   item(crystal,neon,x,3,z+.61,.152,.55,.16,light)
  }
  for(let j=0;j<12;j++){
   const x=s*(10+j*.76),h=5+Math.sin(j*1.39)*3+Math.cos(j*.49)*3
   item(cylinder,stone,x,h-12,-5,.52,24,.52)
   item(new T.ConeGeometry(.69,3,8),0x49457c,x,h+1.5,-5)
   for(let k=0;k<5;k++)item(crystal,neon,x,h-k*1.94-.92,-4.47,.065,.54,.05,light)
  }
 }
 for(let j=0;j<=32;j++){
  const a=j*Math.PI/32,x=Math.cos(a)*5.57,y=5.2+Math.sin(a)*5.57
  item(ring,brass,x,y,0,.283)
  item(crystal,0xffdc95,x,y,0,.065,.205,.065,light).rotation.z=a-Math.PI/2
 }
 for(const r of [5.29,5.89,6.1])item(new T.TorusGeometry(r,.047,6,64,Math.PI),brass,0,5.2,0,1)
 bake(group,marble);bake(light,glow);group.add(light);return group
}
export function decor(g){
 if(!template)template=ornament()
 g.add(template.clone())
}
export function halo(){
 const c=document.createElement('canvas');c.width=c.height=128
 const p=c.getContext('2d')
 if(!p.createRadialGradient)return new T.Texture()
 const g=p.createRadialGradient(64,64,0,64,64,64)
 ;['#ffffff','#ffffff55','#ffffff19','#ffffff00'].forEach((v,i)=>g.addColorStop([0,.16,.46,1][i],v))
 p.fillStyle=g;p.fillRect(0,0,128,128);return new T.CanvasTexture(c)
}

