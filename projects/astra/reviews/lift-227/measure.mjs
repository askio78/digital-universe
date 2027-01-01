import * as T from 'three'
import assert from 'node:assert/strict'
import {crewModel} from '../../olympus/hangarCabin.js'
import {levels,hoists} from '../../olympus/hangars.js'
import {clearance,footprint} from '../../olympus/medicalRoute.js'
const snap=x=>+x.toFixed(4)
export function inspect(){
 const before=globalThis.document
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
 try{
  const scene=new T.Group(),{root}=crewModel(scene)
  root.updateMatrixWorld(true)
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
  const result=[]
  for(const [n,side] of root.children.entries())for(const [i,x] of hoists.entries()){
   const d=n?-1:1,shaft=side.children[i],fixed=shaft.children[0],car=shaft.children.find(g=>g.name==='轿厢')
   assert(fixed.name.includes('固定门座')&&car)
   const z=u=>shaft.localToWorld(new T.Vector3(0,0,u*d)).z
   const center=snap(Math.abs(z(4.4))),jump=snap(4.4-center)
   const width=gap(car,x,z(4.4),-.6,.6)
   const depth=snap(Math.abs(z(4.4+1.77)-z(4.4-1.77)))
   const throat=gap(fixed,x,z(2.34),-1.45,.5)
   const outer=levels.map(y=>gap(fixed,x,z(6.39),y-1.45,y+.5))
   const s=clearance(i)
   assert(Math.abs(footprint.fold+s.depth-depth)<1e-4)
   assert.equal(throat,1.98);assert.equal(width,2.34);assert(outer.every(k=>k===2.37))
   result.push({d,i,x,center,jump,width,depth,throat,outer,inside:snap(Math.abs(z(2.43))),outside:snap(Math.abs(z(6.37))),edge:snap(Math.abs(z(2.05))),gapEnd:snap(s.end),free:snap(s.margin),sideGap:snap(throat-footprint.side)})
  }
  assert.equal(result.length,4);return result
 }finally{globalThis.document=before}
}
