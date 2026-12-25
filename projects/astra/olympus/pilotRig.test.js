import assert from 'node:assert/strict'
import * as T from 'three'
import {buildPilot} from './pilotRig.js'
import {pilot,routePoint,stroke,takeoff,personnel} from './pilotSpec.js'
import {fixed,spec,book,startPilot,progress} from './pilotLedger.js'
import {gauges} from './pilotFlow.js'
import {passages} from './passages.js'
import {pathsTo} from './pathfinder.js'
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>({addColorStop(){}}))})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const {buildWay}=await import('./crewWay.js')
const hall=buildWay(true),scene=new T.Group()
const p=buildPilot(scene,hall)
assert.equal(hall.root.getObjectByName('M02 / 试验段穿舱封板'),undefined)
assert.ok(!p.branch&&!p.future)
assert.ok(new T.Box3().setFromObject(p.root,true).min.z>takeoff.at(-1)[2]+14)
assert.deepEqual(routePoint(fixed.length+1),pilot.at(-1))
const graph=passages()
for(const [i,id] of personnel.entries()){
 const path=pathsTo(graph,personnel[1-i])
 assert.equal(+path.costs.get(graph.nodes.get(id)).toFixed(2),119.11)
}
for(let n=0;n<=100;n++){
 const fraction=n/100
 p.adjust(fraction)
 for(const [id,d] of Object.entries(stroke))assert.ok(Math.abs(p[id].position.y+fraction*d)<1e-7)
}
const state={recovered:[0,0,0,0,4,0]}
state.pilot=startPilot(state,'proof')
state.pilot=progress(state.pilot,state.pilot.job,spec.proofSeconds)
state.pilot=startPilot(state,'send')
for(const t of [0,1,4,44,105,123]){
 state.pilot=progress(state.pilot,state.pilot.job,t)
 const j=state.pilot.job,b=book(state.pilot)
 p.sync({j,b,g:gauges(j)})
 assert.equal(p.trace.visible,!!b.line)
}
console.log('Fitted P-01 · ports, isolated branch, three strokes, mass tracer and crew path OK')
