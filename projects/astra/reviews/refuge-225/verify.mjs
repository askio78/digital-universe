import {strict as assert} from 'node:assert'
import {writeFileSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {capture,snap} from './probe.mjs'
import {inspect} from './measure.mjs'
import {simulation,titles,route,widths,distance,register} from './motion.js'
import {deckClear} from '../../olympus/hadesTransit.js'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const out=resolve(process.env.OUT||'../../../../docs/olympus/refuge-225')
const d=capture()
d.measure=inspect(d);d.guard=d.measure.guard
const html=readFileSync(out+'/index.html','utf8')
assert(html.includes('const RECORD='+JSON.stringify(d)+', HULL='))
assert(!/<script[^>]*\bsrc=/.test(html))
const log={}
for(const id of Object.keys(titles)){
 const m=simulation(d,id)
 let shortest=Infinity,steps=0,maxStep=0,prior
 for(let i=0;i<=Math.ceil(m.duration*40);i++){
  const s=m.sample(i/40)
  assert(s.reserved<=4&&s.received<=4&&s.seatCount<=s.reserved)
  if(id==='dual')assert(s.beacon&&!s.received&&!s.enable.some(Boolean))
  if(id==='full')assert(s.people[4].p[2]>-20.5&&s.denial&&s.reserved===4)
  if(id==='rescue'){
   assert(s.received+s.reserved===4)
   if(i/40<d.rescue.open)assert(!s.enable.some(Boolean)&&s.beacon)
  }
  for(const [j,a]of s.people.entries()){
   steps++
   const [x,y,z]=a.p
   if(y===d.apron&&z< -24&&!(Math.abs(x-329.85)>.01&&Math.abs(x-329.85)<1.38&&z> -47))
    assert(deckClear(x,z,()=>true),id+' '+i+' '+a.p)
   assert(z>=-53.43)
   if(y>-9&&y<0)assert(a.ride&&s.cars.some(([level,g])=>Math.abs(y-level)<1e-5&&g===0))
   if(y===0||y===-9)for(const [k,lift] of d.lifts.entries()){
    const door=y===0?-20.572:-23.428
    if(Math.abs(x-lift)<1.1&&Math.abs(z-door)<.45)
     assert(s.enable[k]&&s.cars[k][0]===y&&s.cars[k][1]>.99,'door '+i+' '+a.p)
   }
   for(const p of s.people.slice(j+1))shortest=Math.min(shortest,distance(a.p,p.p))
   const last=prior?.people.find(b=>b.i===a.i)
   if(last)maxStep=Math.max(maxStep,distance(last.p,a.p))
  }
  prior=s
 }
 assert(maxStep<.11,id+' step '+maxStep)
 assert(shortest>1.1,id+' gap '+shortest)
 if(id==='rescue')assert.equal(prior.received,4)
 if(id==='dual')assert.equal(prior.seatCount,4)
 log[id]={duration:snap(m.duration),personSamples:steps,minSpacing:Number.isFinite(shortest)?snap(shortest):null,maxStep:snap(maxStep),arrival:prior.event}
}
const gate=register()
assert(!gate.dispatch(0,false))
for(let i=0;i<4;i++)assert(gate.dispatch(i,true))
assert(!gate.dispatch(4,true)&&!gate.accept(1,false)&&!gate.accept(8,true))
assert(gate.accept(1,true)&&!gate.dispatch(0,true)&&gate.dispatch(4,true))
const distances=[d.normal,d.single,...d.flee].map(k=>snap(route(d,k.points).length))
assert.equal(distances.at(-1),30.52)
const gaps=widths(d).map(g=>[g.name,snap(g.w),snap(g.need),snap(g.margin),snap(g.single)])
assert.deepEqual(gaps.map(k=>k[3]),[-.26,-.04,-.31])
const {trace,...coupling}=d.coupling
const result={version:'2.25',baseline:'2fe2eac865f6abe5472a8994f6b6fffe47bc6db1',runtime:'v0.52.1',stepSeconds:.025,distances,measure:d.measure,gaps,tests:log,interlocks:coupling,phases:d.rescue.phases,ready:d.rescue.ready,opened:d.rescue.open,limitSeconds:d.seconds,batteryMJ:d.battery,expiryVerified:true,appliedToShip:false}
writeFileSync(out+'/checks.json',JSON.stringify(result,null,2)+'\n')
console.log('PASS 08',distances,gaps,log.rescue)
