import {track} from './src/track.js'
import {Scene} from 'three'
import assert from 'node:assert/strict'
global.document={createElement:()=>({getContext:()=>({createImageData:()=>({data:new Uint8Array(384*768*4)}),putImageData(){},strokeRect(){}})})}
const patterns=new Set()
const t=track(new Scene())
t.reset()
let last=0
for(let i=0;i<10000;i++){
 const c=t.pool.find(c=>c.g.position.z===0)
 patterns.add(c.pattern)
 assert.equal(c.act,Math.floor(i/8)%3)
 if(c.pattern==="shutter")assert(c.blocks.every(b=>b.position.y-b.scale.y/2>1))
 const x=c.coins[0].position.x
 assert(Math.abs(x-last)<=3)
 assert(c.blocks.every(b=>!b.visible||Math.abs(b.position.x-x)>=3))
 assert(c.coins.every(m=>m.visible&&m.position.x===x))
 assert.equal(t.pool.length,8)
 last=x;t.move(24)
}
assert.equal(patterns.size,7)
console.log('10000 rows OK')
