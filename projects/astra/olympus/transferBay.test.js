import assert from 'node:assert/strict'
import * as T from 'three'
import {belly} from './belly.js'
import {cycleTime} from './transferBay.js'

const craft=new T.Group()
function box(parent,color,x,y,z,w,h,d){
 const obj=new T.Mesh(new T.BoxGeometry(w,h,d))
 obj.position.set(x,y,z);parent.add(obj)
}
const bay=belly(craft,box,()=>{})
const bounds=o=>new T.Box3().setFromObject(o,true)
for(let i=0;i<=cycleTime*60;i++){
 const t=i/60,s=bay.update(t,false)
 craft.updateMatrixWorld()
 assert(!(s.inner&&s.outer))
 if(s.inner)assert.equal(s.pressure,101)
 if(s.outer)assert.equal(s.pressure,0)
 if(s.pressure>0&&s.pressure<101)assert(!s.inner&&!s.outer)
 if(s.lift)assert.equal(s.door,1)
 if(s.fly)assert.equal(s.latch,1)
 if(s.outer||s.inner)assert(!s.door&&!s.lift&&!s.fly)
 const hulls=bay.escorts.map(({drone})=>{
  const body=new T.Box3()
  drone.children.filter(o=>o.geometry?.type==='BoxGeometry').forEach(o=>body.union(bounds(o)))
  assert(!body.intersectsBox(bounds(bay.fuselage)),'escort vs sampler '+t)
  for(const obstacle of [...bay.posts,...bay.doors])assert(!body.intersectsBox(bounds(obstacle)),'escort clearance '+t)
  return body
 })
 assert(hulls.length===2&&!hulls[0].intersectsBox(hulls[1]))
 const drone=bounds(bay.fuselage),cart=bounds(bay.trolley)
 for(const o of [...bay.posts,...bay.doors,bay.trolley])
  assert(!drone.intersectsBox(bounds(o)),'drone at '+t+' vs '+o.name)
 if(!s.lift)assert(drone.max.y< -2.12&&drone.min.y> -4.15)
 if(bay.capsule.visible){
  const c=bounds(bay.capsule)
  for(const o of [bay.inner,bay.outer,...bay.doors])
   assert(!c.intersectsBox(bounds(o)),'carrier at '+t+' vs '+o.name)
  assert(c.min.y>=cart.max.y-.015||!cart.intersectsBox(c),'carrier/cart '+t)
  if(c.max.y> -3.39&&t>20)assert(c.min.x>1.67&&c.max.x<2.17&&c.min.z> -5.21&&c.max.z< -4.71)
 }
}
console.log('D-01: 60 Hz stroke, capsule, closed pressure boundaries and gate timing OK')
