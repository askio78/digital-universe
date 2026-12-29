// Ship export survey against the original interferences, plus both carrier routes.
// Test the free interior of each slot, excluding mating faces and fitted D++ parts.
import {readShip} from '../../reviews/space-206/survey.mjs'
import {carrierPath} from '../flagRescue.js'
import {bridgeManifest,bays,paneProof,gate,world,flexure,frame} from '../flagSpec.js'
import {survey} from '../shipBalance.js'
import {passages} from '../passages.js'
import {pathsTo} from '../pathfinder.js'
import {commissioned} from '../hangars.js'
import {fittings} from '../portTransit.js'
import assert from 'node:assert/strict'
const {sha,scan}=await readShip(),tests=[]
function check(name,box){
 const hits=scan(box)
 const old=Object.fromEntries(Object.entries(hits).filter(([k])=>!k.startsWith('D++')&&!k.startsWith('DC / BR')))
 tests.push({name,box,old})
}
for(const y of [frame.low,frame.top])check('BR beam '+y,[...world([0,y,frame.z]),.838,.418,14.918])
for(const b of bays)check(b.name,[...world([b.x,b.y,-.13]),.98,b.h-.03,b.w-.03])
for(const d of [-1,1]){
 for(const x of [4.85,7.51])for(const y of [-2.29,4.38])
  check('bearing '+d*x+' '+y,[...world([d*x,y,2.932]),.335,.878,.908])
 check('brace '+d,[...world([d*5.96,-2.29,1.61]),2.53,.32,3.23])
 for(const [x,w] of [[1.26,2.46],[4.38,3.71],[7.52,2.51]])check('room '+d*x,[...world([d*x,1.19,17.03]),2.86,2.36,w])
 // Match the sealed leaves to the physical side of each pressure channel.
 const label='DC / BR / '+(d>0?'左列 P':'右列 S')
 for(const face of [gate.near,gate.far])
  assert.deepEqual(Object.keys(scan([79+face,29.3,d*gate.axis,.16,.25,.25])),[label])
 const path=carrierPath(d)
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j]
  check('carrier '+d+' / '+j,[...a.map((v,i)=>(v+b[i])/2-(i===1?.45:0)),...a.map((v,i)=>Math.abs(v-b[i])+(i===1?2.33:1.31))])
 }
}
const jets=[0,1,2].map(i=>({y:26*Math.cos(i*2*Math.PI/3),z:26*Math.sin(i*2*Math.PI/3)}))
const cases=survey(jets,[{id:'TK-01',at:[268,17,0],t:38},{id:'FR-02',at:[364,17,0],t:64}])
let trips=0
for(const r of [18,24,30])for(const b of commissioned){
 const graph=passages(fittings(r),b,true,true,true),base=graph.nodes.get('ax100'),back=pathsTo(graph,base.id)
 for(const p of graph.places){assert(back.costs.has(p)&&pathsTo(graph,p.id).costs.has(base));trips++}
}
assert.equal(trips,6624)
assert.equal(cases.length,192)
assert(cases.every(c=>c.forces.feasible))
assert.equal(tests.length,33)
assert.deepEqual(tests.filter(t=>Object.keys(t.old).length),[])
console.log(JSON.stringify({sha,tests,trips,layout:bridgeManifest(),frame:flexure(frame),glass:bays.map(b=>paneProof(b)),cases},null,1))
