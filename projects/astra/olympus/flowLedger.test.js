import test from 'node:test'
import assert from 'node:assert/strict'
import {freshFlow,branchJob,labBook,labMeter,labSchedule,branchPressure,verifyLab} from './flowLedger.js'
import {startPilot} from './pilotLedger.js'
import {installed} from './flowSpec.js'
const source=()=>({recovered:[0,0,4,0,4,0],flow:{...freshFlow(),proofs:1}})
test('M01 · 实长、背压、在途克数与终端留样',()=>{
 assert.deepEqual(Object.values(installed).map(n=>+n.toFixed(3)),[49.822,74.95,130.45,102.22,123.61,89.422])
 assert.ok(branchPressure()>1100&&branchPressure()<1580)
 for(const kg of [1,2,3,4]){
  const s=source(),j=branchJob(s,'lab',kg,'concentrate')
  const {end}=labSchedule(j)
  for(let t=0;t<end+.05;t+=.05){
   const {source,pipe,pending,heel,sample}=labMeter({...j,t})
   assert.equal(source+pipe+pending+heel+sample,kg*1000)
   assert.ok(Math.min(source,pipe,pending,heel,sample)>=0)
  }
  assert.equal(labMeter({...j,t:end}).pending,kg*1000-250)
 }
})
test('M01 · 严格分源、原批锁定和共管互斥',()=>{
 const s=source()
 for(const medium of ['grey','filter','sludge','unknown'])assert.throws(()=>branchJob(s,'lab',1,medium))
 s.flow.job={...branchJob(s,'lab',3,'concentrate'),t:12,hold:''}
 assert.equal(labBook(s).free,1)
 assert.throws(()=>startPilot(s,'proof'))
 verifyLab(s,s.flow)
 s.flow.job.first=2
 assert.throws(()=>verifyLab(s,s.flow))
 delete s.flow.job
 s.pilot=startPilot(s,'proof')
 assert.throws(()=>branchJob(s,'proof'))
})
