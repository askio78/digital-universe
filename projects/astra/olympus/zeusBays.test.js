import test from 'node:test'
import assert from 'node:assert/strict'
import {decks,bayControl,loadCase,stations} from './zeusBays.js'
import {passages} from './passages.js'
import {pathsTo,itinerary} from './pathfinder.js'
import {pressure} from './pressure.js'
import {prometheus} from './prometheus.js'
import {liftState} from './lift.js'
const chart=passages(undefined,undefined,true,true,true)
function rig(){
 const dc=pressure(chart.fit,true),grid=prometheus(),control=dc.cores=bayControl(dc,grid)
 return {dc,grid,control}
}
test('Four proof-loaded frames, two separate feeders, no automatic restart',()=>{
 const {grid,control:q}=rig(),m=loadCase()
 assert.ok(m.proof<m.corner&&m.pads.every(p=>p.force<p.capacity))
 assert.equal(m.moment,0)
 grid.advance(.1,q.demand())
 assert.equal(grid.s.feeds.zeus.actual,.042);assert.equal(grid.s.feeds.athena.actual,.024)
 grid.isolate('zeus');q.advance(1)
 assert.deepEqual(q.bays.map(b=>b.mode),['保安','运行'])
 grid.isolate('zeus');q.advance(1)
 assert.equal(q.bays[0].mode,'保安');assert.ok(q.recover(q.bays[0]))
 grid.trip();q.bays.forEach(b=>b.cold=false)
 q.advance(1919);assert.deepEqual(q.bays.map(b=>b.mode),['保安','保安'])
 q.advance(1);assert.deepEqual(q.bays.map(b=>b.mode),['断电','保安'])
 q.advance(240);assert.deepEqual(q.bays.map(b=>b.mode),['断电','断电'])
})
for(const [i,b] of decks.entries())test(b.id+' automatic pressure locks, alternate physical route and refuge',()=>{
 const {dc,control:q}=rig(),node=chart.nodes.get(stations[i])
 const p=liftState(()=>false,q.valid)
 for(const l of q.bays[i].locks){
  p.s.x=l.x;p.s.z=0;l.p=91
  for(const dir of [1,-1]){
   for(let j=0;j<300;j++){
    const a={...p.s,plane:'axis'},dz=dir*b.d*.07
    q.request(a,dz);q.advance(.05,a)
    assert.ok(!l.outer||!l.inner)
    if(l.inner||l.outer)assert.ok(Math.abs(l.p-101)<.25)
    p.step(0,0,dz)
    if(dir===1?p.s.z*b.d>=6.42:p.s.z*b.d<=.06)break
   }
   assert.ok(Math.abs(p.s.z*b.d-(dir===1?6.5:0))<.1)
  }
  q.advance(1)
  assert.ok(q.isolate(l.id))
  const walk=itinerary(pathsTo(chart,'ax100',dc),node)
  assert.ok(!walk.some(e=>e.to.id===l.id+'door'))
  assert.ok(q.isolate(l.id))
 }
 assert.ok(q.isolate('axis',node))
 assert.ok(!pathsTo(chart,'ax100',dc).costs.has(node))
 q.advance(25,node);assert.equal(q.bays[i].air,1775)
 assert.equal(q.valid(b.x+4,b.d*2.5),false)
 assert.ok(q.isolate('axis',node))
})
