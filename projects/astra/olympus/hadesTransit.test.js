import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {pathsTo,itinerary,restriction} from './pathfinder.js'
import {pressure} from './pressure.js'
import {apron,lifts as xs,upper} from './hadesSpec.js'
import {hadesTransit,deckClear,inShelter,station} from './hadesTransit.js'
import {walkway} from './crewWay.js'
import {jumpSite} from './jumpPads.js'
import {worldPoint} from './passagePlot.js'
import {layout} from './shipPlan.js'
import {fittings} from './portTransit.js'

for(const rise of [18,24,30]){
 const graph=passages(fittings(rise)),dc=pressure(graph.fit)
 const zone=graph.places.filter(n=>n.plane==='hades')
 assert.equal(zone.length,6)
 for(const n of zone){
  const p=jumpSite(graph,n.id)
  assert.ok(deckClear(p.x,p.z,()=>false))
  assert.deepEqual(worldPoint(n,graph.fit),[p.x,p.y,p.z])
 }
 for(const {from:a,to:b,planes} of graph.segments)if(planes.includes('hades')){
  for(let t=0;t<=200;t++)assert.ok(deckClear(a.x+(b.x-a.x)*t/200,a.z+(b.z-a.z)*t/200,()=>true),a.id+' → '+b.id)
 }
 const items=layout(graph.fit)
 assert.ok(items.some(o=>o.id==='X02 下挂预留'&&o.planned))
 assert.ok(items.some(o=>o.id==='HAD-01 清洁侧'&&!o.planned))
 for(const x of xs){
  const p={x,y:0,z:-18.5,target:0},a=hadesTransit(p,dc),g=walkway(a)
  assert.ok(!a.ride())
  g.move(p,0,-3.5);assert.ok(a.aboard())
  assert.ok(a.ride())
  for(let n=0;n<60;n++){
   const y=p.y
   a.tick(.1)
   assert.ok(Math.abs(y-p.y)<.31)
   if(p.y!==apron&&p.y<0)assert.equal(a.current().gate,0)
  }
  a.tick(.05)
  assert.equal(p.y,apron)
  a.step(0,-29.3)
  assert.equal(station(p),'work')
  a.step(0,-26);assert.ok(p.z>-53.46&&p.z< -51.2)
  Object.assign(p,{y:0,z:-18.5,target:0})
  g.move(p,0,-4)
  assert.ok(p.z>=-20&&a.moving()&&!a.riding())
  a.tick(6.1);g.move(p,0,-2)
  assert.ok(a.aboard());assert.equal(a.current().y,0)
 }
 const origin=graph.nodes.get('had1'),safe=graph.nodes.get('shelter')
 assert.ok(inShelter(safe))
 assert.ok(dc.fail('HAD'))
 const route=(to,from=origin)=>itinerary(pathsTo(graph,to,dc),from).filter(n=>n.kind==='hades').map(n=>n.to.id)
 assert.deepEqual(route('ax100'),['HX-B-top'])
 assert.ok(dc.isolate('HAD','fire',origin))
 assert.deepEqual(route('ax100'),['HX-B-top'])
 assert.equal(dc.s.masked,true)
 const saved=pressure(graph.fit)
 assert.ok(saved.isolate('G01','leak',origin))
 assert.equal(saved.exit(origin),'shelter')
 assert.ok(!pathsTo(graph,'ax100',saved).costs.has(origin))
 assert.ok(!restriction('shelter',{pressure:saved,graph}))
 assert.ok(pathsTo(graph,'shelter',saved).costs.has(origin))
 saved.advance(10,origin);assert.ok(!saved.repair(origin))
 saved.advance(30,safe,false)
 assert.ok(saved.s.shelter.inside&&saved.s.shelter.beacon)
 assert.ok(Math.abs(saved.s.shelter.battery-3.52)<1e-6)
 saved.advance(1,safe)
 assert.ok(saved.repair(safe));saved.advance(30,safe)
 assert.ok(!saved.unseal(origin)&&saved.unseal(safe));saved.advance(1,safe)
 assert.ok(!saved.busy()&&saved.s.rescued===1&&saved.refill())
 assert.ok(saved.isolate('G01','leak',origin))
 saved.advance(1801,safe,false)
 assert.ok(saved.s.overdue===1&&!saved.s.shelter.beacon)
}
console.log('X02 · twin guided lifts, safe pads, solids, emergency detour and independent refuge timing passed')
