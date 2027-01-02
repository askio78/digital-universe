import * as T from 'three'
import assert from 'node:assert/strict'
import {crewModel} from '../hangarCabin.js'
import {levels,hoists} from '../hangars.js'
import {clearance,footprint} from '../medicalRoute.js'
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
   // Raycast the stationary sill at every 20 mm, including both wheel tracks.
   const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
   for(const h of [0,...levels]){
    const low=h?center+depth/2:1.2,high=h?(i?5.74:6.36):center-depth/2
    for(const lateral of [-.28,0,.28])for(let v=low+.001;v<high;v+=.02){
     ray.ray.origin.set(x+lateral,h-.7,v*d)
     const hit=ray.intersectObject(fixed,true)[0]
     assert(hit&&Math.abs(hit.distance-1)<.001,'06 · sill gap')
    }
   }
   const s=clearance(i)
   assert(Math.abs(footprint.fold+s.depth-depth)<1e-4)
   assert.equal(throat,1.98);assert.equal(width,2.34);assert(outer.every(k=>k===2.37))
   result.push({d,i,x,center,jump,width,depth,throat,outer,inside:snap(Math.abs(z(2.43))),outside:snap(Math.abs(z(6.37))),edge:snap(Math.abs(z(2.05))),gapEnd:snap(s.end),free:snap(s.margin),sideGap:snap(throat-footprint.side)})
  }
  assert.equal(result.length,4);return result
 }finally{globalThis.document=before}
}
// Verified on the installed four shafts and both landings in each shaft.
import {passages} from '../passages.js'
import {pressure} from '../pressure.js'
import {planCarry,convoy} from '../medicalRoute.js'
import {site06,clearance06,energy06} from '../liftLimits.js'
import {medicalParty} from '../medicalScenes.js'
import {spec07} from '../shaftLimits.js'
import {place06} from '../liftView.js'
import {pose06} from '../liftSequence.js'
const dimensions=inspect()
const stub=()=>new Proxy({},{get:(a,k)=>a[k]??stub})
globalThis.document={createElement:()=>({getContext:stub})}
const ship=new T.Group(),party=medicalParty(ship)
const map=passages(undefined,undefined,true,true,true),dc=pressure(map.fit,true)
const v={dc,pair:true,signal:true,sight:true,brake:true,power:true,latches:true,clear:true,fold:true,people:3,request:()=>true}
const min={inside:10,outside:10,wall:10,brake:10},max={palm:0,creep:0,travel:0}
let poses=0,samples=0,runs=0,hands=0
const point=new T.Vector3(),box=new T.Box3()
for(const {d,i,width,depth,center,inside,outside,throat} of dimensions)for(const y of levels)for(const rev of [false,true]){
 const m=site06(d,i,y),a=m.plane+'shop',g=clearance06(m)
 for(const [k,n] of Object.entries({width,depth,center,inside,outside,throat}))assert.equal(m[k],n,k)
 assert(g.ok&&g.parallel<0&&g.end<0&&energy06(y).ok)
 min.brake=Math.min(min.brake,g.reserve)
 const pair=rev?['ax316',a]:[a,'ax316']
 const r=convoy(planCarry(map,dc,...pair,i?'backup':'main'))
 let count=0
 while(!r.s.done){
  const e=r.step()
  if(e.spec06){
   count++
   const n=Math.ceil(e.time/.025)
   let last
   for(let j=0;j<=n;j++){
    const q=pose06(e,j/n)
    samples++
    if(last&&['guide','roll'].includes(q.action))max.creep=Math.max(max.creep,Math.abs(q.z-last.z)*n/e.time)
    last=q
    if(q.speed)assert(q.locked&&!q.gate)
    max.travel=Math.max(max.travel,Math.abs(q.speed))
    if(j%5&&j!==n)continue
    poses++
    place06(party,q,e.time*j/n,true,0,-1.7)
    ship.updateMatrixWorld()
    if(q.grip06)for(const h of party.team)for(const arm of h.joints){
     const p=party.cart.worldToLocal(arm.elbow.children.at(-1).getWorldPosition(point))
     const side=q.grip06==='side'
     const err=Math.hypot(Math.abs(side?p.x:p.z)-spec07.span,Math.abs(side?p.z:p.x)-(side?spec07.sideBar:spec07.handle),p.y-spec07.height)
     hands++
     assert(err<1e-5,JSON.stringify({p,err,action:q.action}))
     max.palm=Math.max(max.palm,err)
    }
    for(const node of [party.cart,...party.team.map(h=>h.root)]){
     box.setFromObject(node,true)
     const lo=d>0?box.min.z:-box.max.z,hi=d>0?box.max.z:-box.min.z
     const wide=Math.max(m.x-box.min.x,box.max.x-m.x)
     if(lo<m.center+depth/2&&hi>m.center-depth/2)min.wall=Math.min(min.wall,width/2-wide)
     for(const [key,low,high,w] of [['inside',2.05,2.54,m.throat],['outside',6.26,6.48,m.outer]]){
      const z=n=>i?n*.85+.34:n
      if(hi<z(low)||lo>z(high))continue
      assert(q.gate===1&&w/2>wide,JSON.stringify({key,wide,lo,hi,gate:q.gate,action:q.action,m}))
      min[key]=Math.min(min[key],w/2-wide)
     }
    }
   }
  }
  r.advance(e.time,v)
  assert(!r.s.hold&&!r.s.stopped,r.s.hold)
 }
 assert.equal(count,11);runs++
}
assert(runs===16&&hands>0&&min.wall>0&&max.creep<=.45&&max.travel<=2.000001)
console.log(JSON.stringify({dimensions,runs,poses,samples,hands,min,max}))
