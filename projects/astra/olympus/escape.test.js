import assert from 'node:assert/strict'
import {rescueWay,boxes,crewScenario,rescue} from './escape.js'
import {pressure} from './pressure.js'
import {pathsTo,itinerary} from './pathfinder.js'
import {passages} from './passages.js'
import {fittings} from './portTransit.js'
import {outfitted} from './shipPlan.js'
import {gap} from './hades.js'
import {walkway} from './crewWay.js'
for(const height of [18,24,30]){
 const fit=fittings(height),m=passages(fit,undefined,true),dc=pressure(fit,true)
 for(const [id,b] of Object.entries(boxes)){
  const allowed={exit:['主轴'],inletM:['M02'],inletO:['O2']}
  assert.deepEqual(outfitted(fit).filter(u=>gap(u.box,b)<.0001).map(u=>u.id),allowed[id]||[])
 }
 const p={x:347,z:-31,y:0},way=dc.escape=rescueWay(p,dc),w=walkway(null,way)
 for(const id of ['L01','HAD','HL','HR'])dc.fail(id)
 for(const span of [true,false]){
  assert(way.configure(true,span))
  for(const goal of ['dc1','dc2'])for(const [part,src] of crewScenario){
   const node=m.nodes.get(src),path=pathsTo(m,goal,dc)
   assert.equal(path.costs.has(node),span)
   if(span){
    const seq=itinerary(path,node)
    assert.equal(seq.filter(e=>e.kind==='cross').length,2)
    assert(seq.some(e=>e.to.id===(part==='M02'?'cm':'co1')))
    assert(!seq.some(e=>e.to.id==='shopDoor'))
    if(goal==='dc1')assert(path.costs.get(node)<=90)
   }
  }
 }
 way.advance(200,w,false);assert.equal(way.state.air,1600)
 assert(way.configure(true,true,true))
 Object.assign(p,{x:332.4,z:-23.95});assert(way.ride())
 way.advance(8,w,false);assert.equal(p.y,2.3)
 way.advance(8,w,false);assert.equal(p.y,4.6)
 Object.assign(p,{x:321.45,z:-6,y:0})
 for(let j=0;j<140;j++){
  way.advance(.05,w,true);w.move(p,0,.11);assert(!way.state.doors.every(Boolean))
 }
 assert(p.z>0)
}
assert(rescue(6)<=720&&rescue(7)>720)
for(let i=0;i<360;i++)assert(Math.abs(Math.sin(Math.PI*i/180))+.325*Math.abs(Math.cos(Math.PI*i/180))<1.2)
console.log('PASS 18/24/30 · six crew · separate egress · shared bridge loss · four lifts down · manual lift · receiving lock')
