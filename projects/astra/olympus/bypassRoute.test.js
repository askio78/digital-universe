import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {pressure} from './pressure.js'
import {route05,vanTrips,carriage} from './bypassRoute.js'
import {distance,van} from './bypassLimits.js'
const map=passages(undefined,undefined,true,true,true),dc=pressure(map.fit,true)
assert.equal(route05(map,dc).length,216)
dc.s.id='G01'
assert.equal(route05(map,dc).length,216)
dc.s.id='AX'
for(const f of [true,false]){
 const r=route05(map,dc,f)
 assert.equal(r.length,f?395:259);assert.equal(r.branch,f?245:313)
 assert(!r.ids.includes('ax350')&&r.ids.includes('g387'))
 assert(r.lead.clear(dc)&&r.back.clear(dc))
 assert.equal(r.lead.at(r.lead.length).id,'cool')
 assert.equal(r.back.at(r.back.length).id,'engine')
}
const cut=dc.zone('G01')
dc.flag={allowed:(a,b)=>!cut.contains(b)}
const hold=route05(map,dc)
assert(hold.refuge&&!hold.branch&&hold.length===18.53)
assert(!vanTrips(map,dc))
dc.flag=null
const trips=vanTrips(map,dc)
for(const trip of trips)for(const {a,b}of trip.legs)assert(a.x===b.x||a.z===b.z)
for(const dt of [.033,.05,.1]){
 let last
 for(const trip of trips){
  const cart=carriage(trip,last?.angle)
  for(let i=0;i<30000&&!cart.position().done;i++){
   const a=cart.position()
   if(last)assert(distance(last,a)<1e-7)
   cart.advance(dt);last=cart.position()
   assert(distance(a,last)<=van.speed*dt+1e-6)
   if(a.angle!==last.angle)assert(a.v===0&&last.v===0)
  }
  assert(last.done)
 }
 assert(last.x===van.home&&last.z===-18.5)
}
console.log('05 primary / middle / fore / stop, closed trolley loop',trips.map(r=>r.length))
