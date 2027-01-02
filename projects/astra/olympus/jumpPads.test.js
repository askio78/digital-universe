import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {jumpSite,jumpTo,padBlock} from './jumpPads.js'
import {liftState} from './lift.js'
import {pressure} from './pressure.js'
import {airlock} from './eva.js'
import {sortie} from './sortie.js'
import {crewAccess} from './hangarCrew.js'
import {rescueLift} from './rescueLift.js'
import {transfer} from './transfer.js'
import {observation} from './lookout.js'
import {prometheus} from './prometheus.js'
import {portTransit} from './portTransit.js'
import {commissioned,traffic} from './hangars.js'

const none=()=>false
let count=0
for(const rise of [18,24,30])for(const home of commissioned){
 const lift=liftState(),person=lift.s,portOps=portTransit(person,rise),boat=sortie(person,()=>0,traffic(home))
 const graph=passages(portOps.s.fit,home)
 const s={lift,person,portOps,boat,graph,climb:crewAccess(person,boat),pressure:pressure(graph.fit),
  rail:transfer(person).s,backup:rescueLift(person),lock:airlock(person),skyLift:observation().s,grid:prometheus(),
  rings:[{rotation:{x:1}},{rotation:{x:1}}],systems:{slots:[true,true,false,false]},
  monitor:{inFlight:none,duty:none},hot:none,seated:none,prepare:none,face:none}
 assert.equal(graph.places.filter(n=>!padBlock(s,n.id)).length,111)
 const before=JSON.stringify(person)
 assert.ok(jumpTo(s,'bridge',false).block&&jumpTo(s,'KB1',true).block&&jumpTo(s,'P01-out',true).block)
 assert.equal(JSON.stringify(person),before)
 s.systems.slots.fill(true)
 const power=JSON.stringify(s.grid.snapshot())
 const slots=boat.desk.s.home
 for(const {id} of graph.places){
  const jump=jumpTo(s,id,true)
  if(id.endsWith('-out')){
   assert.ok(jump.block&&!jumpSite(graph,id));continue
  }
  const {site,at}=jump
  assert.ok(!jump.block,id+' '+jump.block)
  assert.deepEqual(at,{plane:site.plane,x:site.x,z:site.z},id)
  if(id==='EX-01')assert.ok(boat.present()&&Math.abs(person.z)<50&&!boat.passage())
  if(id==='P3'){
   assert(site.id==='engine'&&at.x===524&&at.z===8)
   s.pressure.service12={busy:()=>true,hold:()=>'12 · 检修'}
   assert.match(padBlock(s,'bridge'),/12/)
   delete s.pressure.service12
  }
  if(id==='B1')assert.ok(boat.wing.down&&boat.wing.depth>8)
  if(id==='O1')assert.equal(s.skyLift.height,15)
  if(id.startsWith('ship')){
   const expected=['lower','port','starboard'][+id.at(-1)]
   assert.equal(portOps.s.stop,expected);assert.equal(site.id,expected)
   assert.equal(portOps.gate.records.length,0)
   assert.equal(site.label,'登舰前')
  }
  assert.equal(slots,boat.desk.s.home);assert.ok(!portOps.active())
  count++
 }
 assert.equal(JSON.stringify(s.grid.snapshot()),power)
 s.pressure.fail('HL')
 assert.ok(graph.places.every(p=>jumpTo(s,p.id,true).block))
}
console.log(count+' 个落点配置 · 三档弧底、16 个实艇泊位、锁座、双闸、门禁及电力快照通过')
