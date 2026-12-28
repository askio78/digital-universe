// Additional route graph audit for release builds. Physical motion and
// chamber cycles are exercised separately by walk.py --operations.
// Only ONE zone is damaged at a time. All four main lifts are disabled.
import assert from 'node:assert/strict'
import {passages} from '../passages.js'
import {pathsTo,itinerary} from '../pathfinder.js'
import {pressure} from '../pressure.js'
import {fittings} from '../portTransit.js'
import {commissioned,hoists} from '../hangars.js'
import {edgeOpen} from '../pressureBoundary.js'
let trials=0, clean=0, inside=0, longest=0, example, incident=0, refuge=0
for(const r of [18,24,30])for(const b of commissioned){
 const map=passages(fittings(r),b,true,true,true)
 for (const z of pressure(map.fit,true).zones){
  const a=pressure(map.fit,true),src=map.nodes.get(z.target)
  assert(a.isolate(z.id,'leak',src))
  for(const k of ['HL','HR','L01','HAD'])assert(a.fail(k))
  incident++
  const shelter=z.id==='G01'?pathsTo(map,'shelter',a):null
  for(const safe of ['dc1','dc2','ax100']){
   const route=pathsTo(map,safe,a)
   for(const p of map.places){
    if(p.id.endsWith('-out'))continue
    if(z.id==='G01'&&p.plane==='hades'){
     assert(!route.costs.has(p))
     // Both upper landings are inaccessible. Count each local route
     // once, after checking the prohibited destination on every pass.
     if(safe==='ax100'){
      assert(shelter.costs.has(p)&&a.exit(p)==='shelter')
      assert(itinerary(shelter,p).every(v=>v.to.plane==='hades'))
      refuge++
     }
     continue
    }
    const steps=itinerary(route,p)
    assert(route.costs.has(p))
    if(p.plane==='hades')assert(steps.some(e=>e.to.id==='HX-B-top'))
    assert(!steps.length||steps.at(-1).to.id===safe)
    let allowed=z.contains(p),prev=p
    if(allowed)inside++
    else clean++
    for(const edge of steps){
     assert(edgeOpen(a,prev,edge.to,edge.kind));prev=edge.to
     assert(edge.kind!=='lift' && (edge.kind!=='hangar'||edge.to.x===hoists[1]))
     if(!allowed)assert(!z.contains(edge.to))
     if(!z.contains(edge.to))allowed=false
    }
    assert(!allowed)
    const metres=steps.reduce((sum,j)=>sum+(j.kind==='walk'?j.cost:0),0)
    if(metres>longest){longest=metres;example=[r,b.id,z.id,p.id,safe]}
    trials++
   }
  }
 }
}
assert.equal(refuge,6*3*16)
assert.equal(trials,(21*131-6)*3*16*3)
const report={incident,refuge,trials,clean,inside,longestWalkingMetres:longest,example}
console.log('PASS',report)
