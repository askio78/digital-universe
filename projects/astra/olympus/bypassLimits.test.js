import assert from 'node:assert/strict'
import * as T from 'three'
import {van,margin,budget,roll,safeLine} from './bypassLimits.js'
import {trolley05} from './bypassCart.js'
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,[x,y])
const cart=trolley05(new T.Group())
const rect=new T.Box3().setFromObject(cart,true)
for(const [x,n] of [[rect.max.x,van.half],[rect.min.x,-van.half],[rect.max.z,van.nose],[rect.min.z,-van.rear],
 [rect.max.y,van.height],[rect.min.y,0],[margin.pair,-.31],[margin.brake,.24204545]])close(x,n)
assert(margin.ok&&safeLine()&&margin.residual>.103&&margin.corner>.15&&margin.door>.38)
for(const change of [{speed:.6},{decel:0},{decel:.2},{lag:NaN},{half:.95},{nose:.98},{height:2.6}])
 assert(!budget({...van,...change}).ok)
for(let i=0;i<=900;i++){
 cart.rotation.y=i*Math.PI/1800
 const b=new T.Box3().setFromObject(cart,true)
 assert(Math.max(...b.max.toArray().filter((_,j)=>j!==1))<=margin.sweep+1e-6)
}
for(const dt of [.01,.033,.05,.1]){
 let v=0,d=0
 for(let i=0;i<5000&&d<4-1e-8;i++){
  const m=roll(v,4-d,dt)
  assert(m.speed<=van.speed&&Math.abs(v-m.speed)<=dt*van.decel+1e-6)
  v=m.speed;d+=m.step
 }
 close(d,4);close(v,0)
}
console.log('05 cart',JSON.stringify(margin))
