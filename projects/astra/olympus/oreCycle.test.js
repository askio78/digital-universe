import assert from 'node:assert/strict'
import {capture,sample,assay} from './oreLedger.js'
import {begin,duration,step,inspectBox,pose,demand,qcStart,settle} from './oreCycle.js'
import {decode,encode,initial} from './water.js'
import {prometheus} from './prometheus.js'
import {commissioned} from './hangars.js'
import {balance} from './warehouse.js'
assert.equal(inspectBox({seal:false}),'C · 隔离')
assert.match(inspectBox({seal:false},3),/三座满/)
assert.match(inspectBox({seal:true,liner:false}),/保位/)
for(const bay of commissioned){
 const s=initial(),g=prometheus(),box=sample('ORE-'+bay.id,bay.id)
 capture(s,box)
 const j=begin(s,'accept'),o=s.ore,t0=qcStart(o)
 let a=-bay.x,elapsed=0
 const peak=new Set()
 while(o.job&&elapsed<300){
  const q=pose(o,a),load=demand(o)
  assert(!(q.inner&&q.outer))
  g.advance(.1,{cargo:load/1.55,rings:2,phase:'待机',output:0})
  peak.add(load)
  assert(g.powered('cargo')&&!g.s.protect&&Math.abs(g.balance())<.0001)
  a-=.016
  step(s,.1,a,assay(box));elapsed+=.1
 }
 assert(j.t>=t0+118&&j.mj>0&&peak.has(.82))
 assert.deepEqual(balance(s.r02),[0,12.2,3.8])
 assert.equal(o.slot.sector,4)
 assert.throws(()=>settle(s,j,assay(box)))
 for(const k of ['metal','tail']){
  begin(s,k)
  const weight=k==='metal'?122:38
  for(let i=0;i<781&&o.job;i++){
   const q=pose(o,a)
   assert(!(q.inner&&q.outer)&&!(q.lid&&q.gate))
   if(i%65===0)assert.deepEqual(decode(encode(s)),s)
   step(s,.1,a,weight);a-=.016
  }
  assert.equal(o[k].mass,weight)
 }
 assert.deepEqual(balance(s.r02),[0,0,0])
 assert.throws(()=>begin(s,'filter'))
}
const fail=initial()
capture(fail,sample('ORE-F','HL-04'))
const j=begin(fail,'accept')
j.t=duration(fail.ore,'accept')-.05
assert.throws(()=>step(fail,.1,0,{...assay(fail.ore.box),tail:36}))
assert.equal(j.hold,'weigh');assert(!fail.r02)
assert.equal(demand(fail.ore),0)
console.log('PASS 16 EX-01 origins, charge, heat, pair locks, two returns, gates and mass hold')
