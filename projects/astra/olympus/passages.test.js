import assert from 'node:assert/strict'
import {anchor09} from './fold09.js'
import {servicePoints,powerStation} from './powerSpec.js'
import {passages,gap} from './passages.js'
import {pathsTo,itinerary,nextLeg,changeName,restriction} from './pathfinder.js'
import {fittings} from './portTransit.js'
import {commissioned,bayAt} from './hangars.js'
import {riseOptions} from './harbour.js'

for(const height of riseOptions)for(const bay of commissioned){
 const graph=passages(fittings(height),bay)
 assert.equal(graph.places.length,115)
 for(const [id,p] of Object.entries(servicePoints)){
  const {x,z,plane}=graph.nodes.get(id)
  assert.equal(powerStation({x,z,y:plane==='bridge'?30:0}),id)
  assert.equal(powerStation({...p,y:p.y+1}),'')
 }
 assert.equal(new Set(graph.places.map(p=>p.id)).size,graph.places.length)
 assert.equal(graph.nodes.get('EX-01').x,bay.x)
 assert.equal(graph.nodes.get('EX-01').z,60*bay.d)
 assert.equal(graph.nodes.get('ship0').z,0)
 assert.equal(graph.nodes.get('safety01').x,330.4)
 assert.equal(graph.nodes.get('safety01').plane,'port-lower')
 const route=pathsTo(graph,'ax100')
 assert.equal(route.costs.size,graph.nodes.size)
 for(const a of graph.nodes.values()){
  for(const {to:b,cost,kind} of a.edges){
   assert.ok(b.edges.some(e=>e.to===a&&e.cost===cost&&e.kind===kind))
   assert.ok(Number.isFinite(cost)&&cost>0)
   if(kind==='walk')assert.ok(a.x===b.x||a.z===b.z)
  }
 }
 if(bay!==bayAt('HR-01'))continue
 for(const target of graph.places){
  const path=pathsTo(graph,target.id)
  for(const start of graph.places){
   let d=0
   for(const leg of itinerary(path,start)){
    d+=leg.cost
    assert.ok(leg.kind==='walk'||changeName(leg))
   }
   assert.ok(Math.abs(d-path.costs.get(start))<1e-6)
   const first=nextLeg(graph,path,start)
   if(start===target)assert.ok(!first.leg,start.id)
   else assert.ok(first.leg,start.id+' → '+target.id)
  }
 }
}
const g=passages()
const names=(a,b)=>itinerary(pathsTo(g,b),g.nodes.get(a)).map(q=>q.to.id)
assert.ok(names('M02','ship1').includes('pc-dock1'))
assert.ok(names('B1','C01').includes('junction'))
assert.ok(names('R02','B1').includes('turn'))
assert.ok(names('P01','S01-out').includes('ax161'))
assert.ok(names('O1','cold').includes('cargoCar'))
assert.ok(names('room2','EX-01').includes('HR-01'))
assert.ok(!names('room2','EX-01').includes('HL-01'))
assert.equal(restriction('KB2',{systems:{slots:[]}}).includes('空置'),true)
assert.ok(restriction('P3',{hot:()=>true}))
assert.ok(restriction('ship1',{portOps:{berthed:()=>false}}))
for(const {from,to,planes} of g.segments){
 const a=anchor09(from),b=anchor09(to)
 const mid={x:(a.x+b.x)/2,z:(a.z+b.z)/2,plane:planes[0]}
 if(from.walkX09||to.walkX09){
  for(const n of [from,to].filter(n=>n.walkX09)){
   assert.equal(n.x,304.5)
   assert.equal(anchor09(n).x,305.30)
   assert.ok(!nextLeg(g,pathsTo(g,n.id),anchor09(n)).leg)
  }
  const raw={x:(from.x+to.x)/2,z:mid.z,plane:mid.plane}
  const correction=nextLeg(g,pathsTo(g,to.id),raw)
  assert(correction.leg&&correction.leg.to.x>=305.30-1e-9)
 }
 const instr=nextLeg(g,pathsTo(g,to.id),mid)
 assert.ok(gap(b,instr.leg.to)<.01,from.id+' → '+to.id+' chose '+instr.leg.to.id)
}
console.log(g.places.length+' destinations · all pairs, three arch profiles, 16 EX-01 positions, reversible paths OK')

// Archived surveys import the old entry. Both interfaces must expose the same functions.
import * as routeGeometry from './routeGeometry.js'
import * as network from './passages.js'
for(const key of ['gap','deckId','cabinPlane'])assert.equal(network[key],routeGeometry[key])
assert.equal(gap({x:-3,z:1},{x:0,z:5}),5)
assert.equal(routeGeometry.deckId(1,28.5),'HL28.5')
assert.equal(routeGeometry.deckId(-1,41.5),'HR41.5')
assert.equal(routeGeometry.cabinPlane('axis'),'axis')
assert.equal(routeGeometry.cabinPlane('ship0'),'port-ship0')
