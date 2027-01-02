// Solid inspection of both as-built side passages and the walking and
// standing limits of the twelve existing suit models in EVA cut 2.
import * as T from 'three'
import assert from 'node:assert/strict'
import {person} from '../gaiaPerson.js'
import {port} from '../port.js'
import {PORT,INNER,OUTER} from '../eva.js'
import {limits03 as G} from '../evaSeal.js'
const stub=()=>new Proxy({},{get:(a,k)=>a[k]??stub})
globalThis.document={createElement:()=>({getContext:stub})}
const root=new T.Group(),body=new T.Box3(),x=new T.Vector3()
let poses=0
for(let i=0;i<12;i++){
 const p=person(root,i,2,true)
 for(let f=-1;f<80;f++){
  p.pose(f<0?'stand':'walk',f*Math.PI/40)
  body.union(new T.Box3().setFromObject(p.root,true))
  poses++
 }
}
const width=Math.max(-body.min.x,body.max.x),reach=Math.max(-body.min.z,body.max.z)
assert(width<=G.halfWidth&&reach<=G.reach)
assert(body.max.y-1.679<G.overhead&&1.679-body.min.y<G.boot)
assert(Math.hypot(G.halfWidth,G.reach,G.boot)+G.tracking<G.clear)
console.log('03 suits',poses,body.min.toArray(),body.max.toArray())
const geometry=obj=>{obj.updateWorldMatrix(true,true);return new T.Box3().setFromObject(obj,true)}
let gap=Infinity,sweeps=0,maxTravel=0
for(const d of [1,-1]){
 const assembly=port(root,d)
 const c={inner:0,outer:0,pressure:101}
 for(const [index,key,mid]of [[0,'inner',INNER],[1,'outer',OUTER]]){
  c.pressure=index?0:101
  const leaves=assembly.gates[index]
  const fixed=[]
  assembly.group.traverse(m=>{
   if(m.isMesh&&!leaves.includes(m.parent))fixed.push(geometry(m))
  })
  for(const leaf of leaves){
   let prior
   for(let f=0;f<=100;f++){
    c[key]=f*.01;assembly.update(c)
    const b=geometry(leaf)
    const center=b.getCenter(x).x
    if(f===0)assert(Math.abs(Math.abs(center-PORT)-.4)<1e-6)
    if(f===100)assert(Math.abs(Math.abs(center-PORT)-1.21)<1e-6)
    if(prior)maxTravel=Math.max(maxTravel,Math.abs(center-prior))
    prior=center
    assert(b.max.z<=d*mid+.276&&b.min.z>=d*mid-.276)
    sweeps++
   }
  }
  // The pocketed leaves are still solids. The far gate remains shut.
  fixed.push(...leaves.map(geometry))
  const start=mid===INNER?23.7:30.2,end=mid===INNER?30.2:36.08
  const bounds=new T.Box3(
   new T.Vector3(PORT-G.guide-G.halfWidth-G.tracking,-1.659,Math.min(d*start,d*end)-G.reach),
   new T.Vector3(PORT+G.guide+G.halfWidth+G.tracking,G.overhead,Math.max(d*start,d*end)+G.reach))
  for(const b of fixed){
   if(b.max.y<bounds.min.y||b.min.y>bounds.max.y||b.max.z<bounds.min.z||b.min.z>bounds.max.z)continue
   gap=Math.min(gap,Math.max(b.min.x-bounds.max.x,bounds.min.x-b.max.x))
  }
  c[key]=0;assembly.update(c)
 }
}
const sill=G.threshold-G.reach-.275-G.tracking
assert(gap>=.0499&&gap<=.0501&&sill>=.01499&&maxTravel<.00811)
console.log('03 doors',sweeps,'sampled leaf positions. Side, approach, radial free (m)',gap,sill,G.turn-36-G.clear)
assert(OUTER-INNER>2*G.threshold&&36.08-36<G.clear&&G.turn-36>G.clear)
