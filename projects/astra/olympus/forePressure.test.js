import test from 'node:test'
import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {bayControl} from './zeusBays.js'
import {pressure} from './pressure.js'
import {prometheus} from './prometheus.js'
import {pathsTo} from './pathfinder.js'
import {liftState} from './lift.js'
import {matched,cleanAir} from './forePressure.js'
const graph=passages(undefined,undefined,true,true,true),at=id=>graph.nodes.get(id)
function rig(){
 const dc=pressure(graph.fit,true),c=dc.cores=bayControl(dc,prometheus())
 return {dc,c,f:c.front}
}
for(const jam of [false,true])for(const i of [0,1])for(const kind of ['leak','smoke']){
 test('Front '+i+' '+kind+' jam='+jam+' · isolation, actual gas, loss of power, acknowledgement',()=>{
  const {dc,c,f}=rig(),p=at('zeusCore')
  if(jam)assert(c.fault(i,'jam',p))
  assert(!c.fault(i,kind,at(i?'ax150':'ax114')))
  assert(c.fault(i,kind,p))
  c.advance(30,p)
  assert.equal(f.closed(132),!jam)
  assert(f.closed(i?152:112))
  assert.equal(f.closed(i?112:152),jam)
  assert(!pathsTo(graph,'ax100',dc).costs.has(at('ax161')))
  assert.equal(c.exits(c.bays[i]),0)
  assert.equal(c.exits(c.bays[1-i]),jam?0:2)
  const z=f.zones[i]
  if(kind==='leak')assert(z.p<6&&z.o<1.3)
  else assert(z.p===101&&z.smoke===1)
  const walk=liftState(()=>false,c.valid,f.obstruct)
  walk.s.x=100;walk.step(2,70,0)
  assert(walk.s.x<(jam||!i?112:132))
  assert(!c.fault(i,'release',p))
  assert(c.fault(i,'repair',p));dc.s.powered=false;c.advance(5,p)
  assert(Math.abs(dc.balance())<1e-6)
  dc.s.powered=true;c.advance(80,p)
  assert.equal(z.phase,'ready')
  assert(!c.fault(i,'release',p));assert(c.fault(i,'check',p))
  assert(c.fault(i,'sensor',p));assert(!c.fault(i,'release',p))
  c.fault(i,'sensor',p);c.advance(4,p);assert(!c.fault(i,'check',p));c.advance(1,p)
  assert(c.fault(i,'check',p));assert(c.fault(i,'release',p))
  assert(Math.abs(dc.balance())<1e-5)
  assert(f.state.gas>100&&f.state.lost>100)
  assert(pathsTo(graph,'ax100',dc).costs.has(at('ax161')))
 })
}
test('Low gas and air quality each block the command, the retained AX zone is independent',()=>{
 const {dc,c,f}=rig()
 for(const fault of [{p:99},{o:18},{o:24},{smoke:.005},{p:NaN},{signal:false}])assert(!matched(cleanAir(),{...cleanAir(),...fault}))
 assert(!matched({...cleanAir(),p:100.8},{...cleanAir(),p:101.2}))
 assert(dc.zone('AX'))
 dc.s.gas=1
 c.fault(0,'leak');c.advance(31);c.fault(0,'repair');c.advance(100)
 assert.equal(dc.s.gas,0)
 assert.equal(f.zones[0].phase,'fill')
 assert(!c.fault(0,'release'))
})

test('Existing life bus is charged for the shared pump, and DC snapshots retain both front sections',()=>{
 const {dc,c}=rig()
 assert.equal(dc.load(),0)
 assert(c.fault(1,'smoke'));assert.equal(dc.load(),.09)
 assert(dc.blocked('AX'))
 assert(c.fault(1,'repair'));c.advance(1)
 assert.equal(dc.load(),.28)
 assert.equal(dc.snapshot().front.zones.length,2)
 c.advance(40);assert(c.fault(1,'check'));assert(c.fault(1,'release'))
 assert.equal(dc.load(),0);assert(!dc.blocked('AX'))
})
