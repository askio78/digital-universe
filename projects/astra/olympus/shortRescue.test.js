import test from 'node:test'
import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {bayControl,stations} from './zeusBays.js'
import {pressure} from './pressure.js'
import {pathsTo,itinerary} from './pathfinder.js'
import {prometheus} from './prometheus.js'
import {liftState} from './lift.js'
import {crewWatch} from './gaiaCrew.js'
const map=passages(undefined,undefined,true,true,true),node=k=>map.nodes.get(k)
function setup(){
 const dc=pressure(map.fit,true),grid=prometheus(),c=dc.cores=bayControl(dc,grid)
 return {dc,grid,c}
}
function arm(c,i,p){
 assert(!c.assist(i,'arm',p))
 for(const key of ['oxygen','receiver','arm'])assert(c.assist(i,key,p),key)
 assert(!c.assist(i,'oxygen',p))
}
for(const i of [0,1])test('Physical two-way short gate '+i+' with failed mid wall and measured receipts',()=>{
 const {dc,c}=setup(),b=c.bays[i],l=b.short,n=node(stations[i]),dest='ax'+l.stop
 const p=liftState(()=>false,c.valid,c.front.obstruct)
 Object.assign(p.s,{x:n.x,z:n.z,plane:'axis'})
 const pos=p.s
 assert(c.fault(i,'jam',pos));assert(c.fault(i,'leak',pos))
 c.advance(.1,pos);arm(c,i,pos)
 const path=pathsTo(map,dest,dc)
 assert.equal(path.costs.get(n),i?21.5:24.5)
 assert(!c.assist(i,'receipt',pos))
 function walk(route){
  for(const {to} of route){
   let count=0
   while(Math.hypot(to.x-pos.x,to.z-pos.z)>.001){
    assert(count++<550,JSON.stringify([to.id,pos,l]))
    const dx=Math.max(-.09,Math.min(.09,to.x-pos.x)),dz=Math.max(-.09,Math.min(.09,to.z-pos.z))
    c.request(pos,dz);c.advance(.05,pos)
    assert(!l.inner||!l.outer)
    p.step(.05,dx,dz)
    assert(!c.front.unsafe(pos))
    if(Math.abs(pos.x-l.x)<.4&&Math.abs(pos.z)<1)assert(!c.assist(i,'receipt',pos))
   }
  }
  c.advance(1,pos)
 }
 walk(itinerary(path,n))
 assert(c.pending(b));assert.equal(b.persons,0)
 assert(c.assist(i,'receipt',pos));assert(!c.pending(b))
 assert.deepEqual(l.received,['舰长']);assert(!c.assist(i,'receipt',pos))
 walk(itinerary(pathsTo(map,n.id,dc),node(dest)))
 assert.equal(b.persons,1);assert(c.pending(b))
})
test('One failed landing leaves the other available; empty proof cycles never create real receipts',()=>{
 const {dc,c}=setup()
 for(const i of [0,1])arm(c,i)
 assert(c.assist(0,'fail'))
 assert(!c.rescue.enabled(c.bays[0])&&c.rescue.enabled(c.bays[1]))
 assert(c.assist(1,'six'))
 const l=c.bays[1].short
 for(let k=0;k<2700;k++){c.advance(.1);assert(!l.inner||!l.outer)}
 assert.match(l.report,/270 s/)
 assert.equal(l.cycles,6)
 assert(c.assist(1,'cart'));c.advance(234)
 assert.equal(l.cycles,9);assert.equal(l.received.length,0)
 assert(!c.assist(1,'receipt'))
 assert(!pathsTo(map,'ax161',dc).costs.has(node('Z3door'))||c.exits(c.bays[0])===2)
})
test('Six real crew queue at Z3 and wait at X100 until individually accounted for',()=>{
 const {dc,c}=setup(),b=c.bays[0],crew=crewWatch(()=>map,dc),l=b.short
 crew.add(7,true);crew.advance(.01,0)
 for(const a of crew.list){a.id='zeusCore';a.wait=0;a.leg=null}
 c.advance(.01,undefined,crew)
 assert(c.fault(0,'leak'));arm(c,0)
 for(let k=0;k<2700&&l.arrived.length<6;k++){
  crew.advance(.1,k*.1);c.advance(.1,undefined,crew)
  const doors=crew.list.map(crew.location).filter(p=>p.z>1.2&&p.z<5.63&&Math.abs(p.x-l.x)<.5)
  assert(doors.length<=1,JSON.stringify([k,l.queue,doors.map(p=>p.z)]))
 }
 assert.equal(l.arrived.length,6,JSON.stringify([l,crew.list.map(a=>[a.id,a.leg?.id,a.status])]))
 assert(c.assist(0,'receipt'))
 assert.equal(l.received.length,6)
 assert(!c.pending(b))
})

test('Twelve occupants need two independent receivers. Neither a second signature nor a robot replaces one.',()=>{
 const {dc,c}=setup(),crew=crewWatch(()=>map,dc)
 crew.add(13,true);crew.advance(.01,0)
 for(const [j,a] of crew.list.entries()){a.id=stations[Number(j>=6)];a.wait=0;a.leg=null}
 c.advance(.1,node('ax100'),crew)
 assert(c.fault(0,'jam'));assert(c.fault(0,'leak'))
 assert.deepEqual(c.bays.map(b=>b.persons),[6,6])
 arm(c,0)
 assert(!c.assist(1,'receiver'))
 assert(!c.assist(1,'receipt'))
 assert(c.assist(1,'fail'))
 assert(!c.assist(1,'arm'))
 assert(c.assist(0,'fail'))
 assert(!c.assist(0,'receipt'))
 c.advance(2,node('ax100'),crew)
 for(const b of c.bays){
  assert(c.trapped(b));assert(c.pending(b));assert.equal(b.short.received.length,0)
  assert(!c.valid(b.x+b.d*6.79,b.d*6.5))
 }
})
test('Two sides work concurrently when two independent operators are available',()=>{
 const {dc,c}=setup(),crew=crewWatch(()=>map,dc)
 crew.add(13,true);crew.advance(.01,0)
 for(const [j,a] of crew.list.entries()){a.id=j<10?stations[j%2]:'ax161';a.wait=j<10?0:500;a.leg=null}
 c.advance(.1,node('ax100'),crew)
 assert(c.fault(0,'jam'));assert(c.fault(0,'smoke'))
 arm(c,0);arm(c,1)
 for(let k=0;k<2700&&!c.bays.every(b=>b.short.arrived.length===5);k++){
  crew.advance(.1,k*.1);c.advance(.1,node('ax100'),crew)
  for(const b of c.bays)assert(!b.short.inner||!b.short.outer)
 }
 assert.deepEqual(c.bays.map(b=>b.short.arrived.length),[5,5])
 assert(c.assist(1,'receipt'));assert(c.pending(c.bays[0]))
 assert(c.assist(0,'receipt'));assert(!c.unsafe())
})
