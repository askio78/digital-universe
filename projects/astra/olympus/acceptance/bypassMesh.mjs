// Installed geometry, not the cutaway. Survey door jambs, leaves, trolley
// sweep, light and two fitted watch uniforms in ship metres.
import assert from 'node:assert/strict'
import * as T from 'three'
import {person} from '../gaiaPerson.js'
import {buildWay,links,gates} from '../crewWay.js'
import {trolley05} from '../bypassCart.js'
import {van,margin,limits} from '../bypassLimits.js'
import {passages} from '../passages.js'
import {pressure} from '../pressure.js'
import {carriage,vanTrips} from '../bypassRoute.js'

const stub=()=>new Proxy({},{get:(a,k)=>a[k]??stub})
globalThis.document={createElement:()=>({getContext:stub})}
const way=buildWay(true,true),root=way.root,cart=trolley05(new T.Group())
const near=(a,b)=>Math.abs(a-b)<.0001
const boxes=[],apertures=[],m=new T.Matrix4(),unit=new T.Box3(
 new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5))
way.sync(Array(6).fill(1),[1,1])
root.updateMatrixWorld(true)
root.traverse(o=>{
 if(o.isInstancedMesh){
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m)
   boxes.push(unit.clone().applyMatrix4(m.premultiply(o.matrixWorld)))
  }
 }else if(o.isMesh&&!o.material.map)boxes.push(new T.Box3().setFromObject(o,true))
})
for(const x of links)for(const z of gates){
 const jamb=boxes.filter(b=>Math.abs((b.min.x+b.max.x)/2-x)<2&&
  near((b.min.z+b.max.z)/2,z)&&near(b.max.x-b.min.x,.67))
 assert.equal(jamb.length,2)
 jamb.sort((a,b)=>a.min.x-b.min.x)
 const gap=jamb[1].min.x-jamb[0].max.x
 assert(near(gap,limits.clear))
 apertures.push(gap)
 const check=new T.Box3(new T.Vector3(x-1.064,-1.64,z-.26),new T.Vector3(x+1.064,.94,z+.26))
 assert(!boxes.some(b=>check.intersectsBox(b)))
}
const crew=[]
for(const i of [1,3]){
 const a=person(new T.Group(),i,0,false)
 let width=0,height=0,reach=0
 for(let s=0;s<=120;s++){
  a.pose(s?'walk':'stand',Math.PI*s/60)
  const b=new T.Box3().setFromObject(a.root,true)
  width=Math.max(width,b.max.x*2,-b.min.x*2)
  height=Math.max(height,b.max.y)
  reach=Math.max(reach,b.max.z,-b.min.z)
 }
 assert(width<=limits.person&&height+van.tolerance<2.6&&reach*2+limits.gap<limits.spacing)
 crew.push({id:'G0'+(i+1),width,height,reach})
}
// Project the swept envelope against the installed gallery, including the
// adjacent rooms. Floor markings below 60 mm and ceiling equipment are excluded.
const obstacles=boxes.filter(b=>b.max.y> -1.64&&b.min.y< -1.665+van.height+van.tolerance&&
 b.max.x>302&&b.min.x<394&&b.max.z> -20.5&&b.min.z<2)
const map=passages(undefined,undefined,true,true,true),dc=pressure(map.fit,true)
dc.s.id='AX'
let angle=-Math.PI/2,frames=0,turns=0,clearance=Infinity
const shape=new T.Box3().setFromObject(cart,true)
for(const trip of vanTrips(map,dc)){
 const run=carriage(trip,angle)
 for(let i=0;i<35000;i++){
  run.advance(.01)
  const p=run.position()
  if(p.angle!==angle){turns++;assert.equal(p.v,0)}
  angle=p.angle
  cart.rotation.y=angle;cart.position.set(p.x,-1.665,p.z);cart.updateMatrix()
  const body=shape.clone().applyMatrix4(cart.matrix)
  for(const b of obstacles){
   const dx=Math.max(0,b.min.x-body.max.x,body.min.x-b.max.x)
   if(dx>clearance)continue
   const dz=Math.max(0,b.min.z-body.max.z,body.min.z-b.max.z)
   if(dz>clearance)continue
   clearance=Math.min(clearance,Math.hypot(dx,dz))
   assert(clearance>van.tolerance+limits.gap,JSON.stringify([p,b]))
  }
  frames++
  if(p.done)break
 }
 assert(run.position().done)
}
assert(frames>53000&&turns>1000&&margin.ok)
console.log(JSON.stringify({frames,turns,clearance,apertures,crew,margin}))
