// Static solid / triangle checks against the actual flight build in hull metres.
// Node only. Texture drawing is a no-op. Door proposals stay outside the runtime.
import * as T from 'three'
import {corridor} from '../../olympus/interior.js'
import {bridge} from '../../olympus/bridge.js'
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>({addColorStop(){}}))})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const {baseline}=await import('../hades-043/baseline.js')
const {root}=baseline(true)
const hall=corridor().scene,br=bridge(new T.Group()).room
export function inspect(boxes){
 const buf=Object.fromEntries(Object.keys(boxes).map(n=>[n,{hull:0,passage:0,bridge:0}]))
 const ext=Object.entries(boxes).map(([id,b])=>[id,new T.Box3().setFromCenterAndSize(
    new T.Vector3(...b.slice(0,3)),new T.Vector3(...b.slice(3)))])
 const v=new T.Vector3(),tm=new T.Matrix4(),bounds=new T.Box3(),tri=new T.Triangle()
 for(const [kind,group] of Object.entries({hull:root,passage:hall,bridge:br})){
  group.updateWorldMatrix(true,true)
  group.traverseVisible(m=>{
   if(!m.isMesh)return
   const geo=m.geometry,pos=geo.attributes.position,idx=geo.index
   if(!geo.boundingBox)geo.computeBoundingBox()
   for(let i=0;i<(m.isInstancedMesh?m.count:1);i++){
    if(m.isInstancedMesh){m.getMatrixAt(i,tm);tm.premultiply(m.matrixWorld)}
    else tm.copy(m.matrixWorld)
    bounds.copy(geo.boundingBox).applyMatrix4(tm)
    const todo=ext.filter(([,b])=>b.intersectsBox(bounds))
    if(!todo.length)continue
    for(let f=0;f<(idx?.count??pos.count);f+=3){
     for(let j=0;j<3;j++){
      v.fromBufferAttribute(pos,idx?idx.getX(f+j):f+j).applyMatrix4(tm)
      ;[tri.a,tri.b,tri.c][j].copy(v)
     }
     for(const [id,b] of todo)if(b.intersectsTriangle(tri))buf[id][kind]++
    }
   }
  })
 }
 return buf
}
