import assert from 'node:assert/strict'
import {traffic05} from './bypassTraffic.js'
import {route05} from './bypassRoute.js'
import {split} from './bypassLimits.js'
import {pressure} from './pressure.js'
import {passages} from './passages.js'
import {walkway} from './crewWay.js'
import {pathsTo} from './pathfinder.js'
import {rescueWay} from './escape.js'
const graph=passages(undefined,undefined,true,true,true)
const p={...split(316,0),y:0},dc=pressure(graph.fit,true),way=walkway()
dc.escape=rescueWay(p,dc)
let agents=[],freeze=false
const ctrl=traffic05({dc,way,position:()=>p,crew:{list:[]},travellers:()=>agents,active:()=>true,frozen:()=>freeze})
assert(dc.isolate('AX','isolate',p))
assert.equal(route05(graph,dc).branch,313)
assert(ctrl.change(true))
assert(route05(graph,dc).refuge)
for(const [a,b] of [['ax316','engine'],['engine','ax316']])assert(!pathsTo(graph,a,dc).costs.has(graph.nodes.get(b)))
assert.equal(ctrl.clip(split(313,-3.99),0,-.12).dz,0)
assert(ctrl.change(false))
for(const [i,x] of [313,245,387].entries()){
 agents=[split(x,-4.2),split(x,-14.1)]
 assert(!ctrl.change(true))
 for(let k=0;k<18;k++)way.tick(p,.09)
 assert.equal(way.open[i*2],1)
 assert.equal(way.open[i*2+1],0)
 assert(!ctrl.clear(split(x,-13),split(x,-14)))
 freeze=true
 agents.shift()
 for(let k=0;k<20;k++)way.tick(p,.1)
 assert.equal(way.open[i*2],1)
 freeze=false
 for(let k=0;k<20;k++){
  way.tick(p,.1);assert.equal(way.open[i*2]*way.open[i*2+1],0)
 }
 assert.equal(way.open[i*2+1],1)
 assert(ctrl.clear(split(x,-13),split(x,-14)))
}
assert(ctrl.block('G01'))
agents=[]
assert(ctrl.change(true))
dc.s.powered=false;assert(!ctrl.change(false))
console.log('05 real routing, access veto, doors and frozen thresholds passed')
