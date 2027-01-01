import assert from 'node:assert/strict'
import * as T from 'three'
import {cleanRoom,personnel} from '../../olympus/hadesInterior.js'
import {deckClear} from '../../olympus/hadesTransit.js'
// The model factory writes only signage to the stub. Dimensions below
// come from the production mesh, not the simplified GLB or a rendered image.
export function inspect(d){
 const before=globalThis.document
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
 try{
  const root=new T.Group(),{room}=cleanRoom(root)
  const w=personnel(root,{cars:d.lifts.map(()=>({y:0,gate:1}))},{s:{id:''}})
  root.updateMatrixWorld(true)
  const [x,z]=d.floor.refuge
  function gap(group,cx,z,yl,yh){
   let left=-Infinity,right=Infinity
   group.traverse(o=>{
    if(!o.isMesh||o.material.map)return
    const p=o.geometry.attributes.position,idx=o.geometry.index
    const q=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
    for(let k=0;k<(idx?.count||p.count);k+=3){
     q.forEach((a,i)=>a.fromBufferAttribute(p,idx?idx.getX(k+i):k+i).applyMatrix4(o.matrixWorld))
     if(q.every(a=>a.y<yl)||q.every(a=>a.y>yh)||q.every(a=>a.z<z)||q.every(a=>a.z>z))continue
     // Clip the triangle, including sloping side walls, to the test plane.
     let section=q
     for(const [axis,limit,sign] of [['z',z,1],['z',z,-1],['y',yl,1],['y',yh,-1]]){
      const clipped=[]
      for(let i=0;i<section.length;i++){
       const a=section[i],b=section[(i+1)%section.length]
       const u=(a[axis]-limit)*sign,v=(b[axis]-limit)*sign
       if(u>=0)clipped.push(a)
       if(u*v<0)clipped.push(a.clone().lerp(b,u/(u-v)))
      }
      section=clipped
     }
     for(const a of section)if(a.x<cx)left=Math.max(left,a.x);else right=Math.min(right,a.x)
    }
   })
   assert(Number.isFinite(right-left));return +(right-left).toFixed(4)
  }
  const bench=gap(room,x,z,-10.22,-10.10)
  const cabins=w.units.map((u,i)=>gap(u.cab,d.lifts[i],d.upper,-1,1))
  const entries=d.lifts.map(v=>gap(room,v,-43.18,-10,-8.65))
  const clear=dx=>deckClear(x+dx,z,()=>true)
  const edge=s=>{
   let lo=0,hi=1
   for(let k=0;k<28;k++){const m=(lo+hi)/2;if(clear(s*m))lo=m;else hi=m}
   return lo
  }
  // deckClear uses a 330 mm collision radius on each side.
  const centreSpan=+(edge(-1)+edge(1)).toFixed(3),guard=+(centreSpan+.66).toFixed(3)
  assert.equal(bench,1.94);assert.equal(guard,1.84)
  assert(cabins.every(v=>v>2.1)&&entries.every(v=>v>2))
  return {bench,centreSpan,guard,cabins,entries}
 }finally{if(before===undefined)delete globalThis.document;else globalThis.document=before}
}
