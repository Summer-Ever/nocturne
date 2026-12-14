import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export function mesh(parent,geo,color,x=0,y=0,z=0){
 const m=new T.Mesh(geo,color.isMaterial?color:new T.MeshBasicMaterial({color}))
 parent.add(m);m.position.set(x,y,z);return m
}
// Batch the rigid surfaces of each moving joint into a single draw.
export function bake(parent,material){
 const parts=[]
 for(const m of [...parent.children]){
  if(!m.isMesh||m.material.transparent||m.userData.keep)continue
  m.updateMatrix()
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  g.applyMatrix4(m.matrix)
  const colors=new Float32Array(3*g.attributes.position.count)
  for(let i=0;i<colors.length;i+=3)m.material.color.toArray(colors,i)
  g.setAttribute('color',new T.BufferAttribute(colors,3));g.deleteAttribute('uv')
  parts.push(g);parent.remove(m)
 }
 if(parts.length)mesh(parent,mergeGeometries(parts),material)
}
