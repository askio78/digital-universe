// Faults while crossing and turning. Compare positions, vehicle pose and gates before
// and after restoring each signal. Only explicit review can restart a trip.
import assert from 'node:assert/strict'
import {passages} from '../passages.js'
import {drill05} from '../bypassPlant.js'
import {distance,van} from '../bypassLimits.js'

const map=passages(undefined,undefined,true,true,true)
const faults=['signal','sight','latch','brake','power','stop']
const summary={stops:0,refused:0,resumed:0,doorStops:0,turnStops:0,byMode:{}}
for(const kind of ['normal','fault','front','dual']){
 const p=drill05(map,kind,false),{s,way}=p
 const keys=new Set()
 // During approach a watch member may face the next edge at zero distance.
 const stationary=()=>JSON.stringify([s.phase,s.metres,s.cart,way.open,way.bulk,way.doors,
  p.actors().map(a=>{const q=p.crew.location(a);return [a.r.id,q.x,q.z,q.plane,a.route05?.angle]})])
 function inject(key){
  if(!key||keys.has(key))return
  keys.add(key)
  for(const f of faults){
   if(f==='power'){p.grid.on=false;p.tick(.05)}
   else assert(p.command(f,false))
   assert(s.stop&&s.cart.v===0)
   const snapshot=stationary()
   p.tick(.35);assert.equal(stationary(),snapshot,key+'/'+f)
   summary.stops++
   if(key.startsWith('gate'))summary.doorStops++
   if(key.startsWith('turn'))summary.turnStops++
   if(f!=='stop'){
    assert(!p.command('resume'))
    summary.refused++
    if(f==='power')p.grid.on=true
    else assert(p.command(f,true))
   }
   p.tick(.2)
   assert(s.stop)
   assert.equal(stationary(),snapshot,key+' after restoring '+f)
   if(s.phase==='hold'){
    assert(!p.command('receive'));assert(!p.command('resume'))
   }else{
    assert(p.command('resume'),s.note)
    assert.equal(stationary(),snapshot)
    summary.resumed++
   }
  }
 }
 const before=summary.stops
 for(let k=0;k<12000&&p.active();k++){
  const last=s.cart
  p.tick(.1)
  assert(!s.stop)
  assert(distance(s.cart,last)<=van.speed*.1+1e-6)
  for(let i=0;i<6;i+=2)assert(!way.open[i]||!way.open[i+1])
  if(s.phase==='hold'){
   inject('hold')
   assert(!s.arrived&&!s.released&&!s.delivery)
   assert(p.command('lock',false));assert(p.command('receive'))
   break
  }
  if(!p.active())break
  if(s.phase==='muster'&&s.clock>=1)inject('approach')
  if(s.phase!=='muster')inject(s.phase)
  if(s.cart.angle!==last.angle)inject('turn/'+s.phase+'/'+s.cart.x.toFixed(2)+'/'+s.cart.z.toFixed(2))
  for(const [i,v] of [...way.open,...way.bulk,...way.doors].entries())
   if(v>0&&v<1)inject('gate/'+s.phase+'/'+i)
  if(s.cart.v>.44)inject('cruise/'+s.phase)
 }
 assert(!p.active())
 assert.equal(s.arrived,kind!=='dual')
 assert.equal(s.delivery,kind==='fault'||kind==='front')
 assert.equal(s.cart.x,van.home)
 assert.equal(s.cart.v,0)
 summary.byMode[kind]={count:summary.stops-before,phase:s.phase}
}
assert(summary.stops>200&&summary.doorStops>=100&&summary.turnStops>=60)
assert(summary.refused*6===summary.stops*5&&summary.resumed===summary.stops-6)
console.log(JSON.stringify(summary))
