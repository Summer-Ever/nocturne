import assert from 'node:assert/strict'
import fs from 'node:fs'
import {runner} from './src/runner.js'
import {Vector3} from 'three'
const buf=fs.readFileSync('public/hero.glb'),end=20+buf.readUInt32LE(12)
const j=JSON.parse(buf.toString('utf8',20,end))
j.materials.forEach(m=>{delete m.normalTexture;m.pbrMetallicRoughness={}})
j.buffers[0].uri='data:application/octet-stream;base64,'+buf.subarray(end+8).toString('base64')
global.window={heroData:Buffer.from(JSON.stringify(j)).toString('base64')}
global.ProgressEvent=class {}
global.self=global
const hero=runner();await hero.load()
const ankle=hero.root.getObjectByName('足首DL')
const v=new Vector3(),samples=[]
const right=hero.root.getObjectByName('足首DR')
for(let i=0;i<16;i++){
 hero.animate(.01,i*Math.PI/8,0,0,0,true,false)
 hero.root.updateMatrixWorld(true)
 ankle.getWorldPosition(v)
 samples.push({z:v.z,y:v.y,right:right.getWorldPosition(new Vector3()).z})
}

for(let i=1;i<=4;i++)assert(samples[i].z>samples[i-1].z,'reverse support phase')
for(let i=0;i<8;i++)assert(Math.abs(samples[i].z-samples[i+8].right)<.05,'asymmetric stride')
assert(samples[7].y>samples[0].y+.45)
assert(samples[12].z<samples[9].z)
console.log('Forward support and airborne recovery OK')
const shoe=[]
hero.root.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='Shoes')shoe.push(o)})
const head=hero.root.getObjectByName('頭'),hip=hero.root.getObjectByName('腰')
const data=[]
for(let i=0;i<96;i++){
 hero.animate(1/220,i*Math.PI/48,0,0,0,true,false)
 hero.root.updateMatrixWorld(true)
 let bottom=10
 for(const o of shoe){
  for(let j=0;j<o.geometry.attributes.position.count;j++){
   o.getVertexPosition(j,v).applyMatrix4(o.matrixWorld)
   bottom=Math.min(bottom,v.y)
  }
 }
 data.push([hip.getWorldPosition(v).y,head.getWorldPosition(v).y,ankle.getWorldPosition(v).y,bottom])
}
console.log('hip/head/ankle/sole',data.filter((_,i)=>i%6===0).map(r=>r.map(x=>+x.toFixed(3))))
for(let i=0;i<4;i++){
 const ys=data.map(a=>a[i])
 console.log(i,Math.min(...ys),Math.max(...ys),Math.max(...ys)-Math.min(...ys))
}
const span=i=>Math.max(...data.map(r=>r[i]))-Math.min(...data.map(r=>r[i]))
assert(span(0)<.04 && span(1)<.035)
assert(Math.min(...data.map(r=>r[3]))>=-.001)
for(let i=0;i<96;i++)if(i%48<=24)assert(data[i][3]<.02)
console.log('96 samples: steady torso and shoe clearance OK')
