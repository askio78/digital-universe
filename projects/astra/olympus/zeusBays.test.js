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
 q.advance(240);assert.deepEqual(q.bays.map(b=>b.mode),['断电','保安'])
 // The old 3 kWh cell was replaced; never credit 2,160 s + 3,600 s.
 q.advance(1439);assert.equal(q.bays[1].mode,'保安')
 q.advance(1);assert.deepEqual(q.bays.map(b=>b.mode),['断电','断电'])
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

for(const [i,hull] of decks.entries())for(const first of [0,1])test(hull.id+' two independent closures, first '+(first+1),()=>{
 const {grid,control:c,dc}=rig(),b=c.bays[i],p=chart.nodes.get(stations[i])
 const [one,two]=[b.locks[first],b.locks[1-first]]
 const here={...p,x:one.x,z:hull.d*2.48}
 assert.equal(c.isolate(two.id,here),false)
 assert.ok(c.isolate(one.id,p))
 c.advance(60,p)
 assert.equal(c.exits(b),1);assert.equal(b.air,1800);assert.equal(c.alarm(),'')
 assert.ok(c.isolate(two.id,p))
 assert.ok(c.unsafe()&&!pathsTo(chart,'ax100',dc).costs.has(p))
 grid.trip()
 c.advance(60,p)
 assert.equal(c.seconds(b),1740);assert.match(c.hint(p),/就地待援/)
 assert.match(c.alarm(),/双口中断/);assert.equal(b.persons,1)
 assert.ok(c.isolate(one.id,p));c.advance(2,p)
 assert.ok(c.pending(b));assert.equal(b.air,1740)
 assert.ok(c.isolate(one.id,p));c.advance(10,p)
 assert.equal(b.air,1730);assert.equal(b.incident,1)
 assert.ok(c.isolate(one.id,p))
 c.advance(1,here);assert.ok(c.pending(b))
 c.advance(1,chart.nodes.get('ax118'));assert.equal(b.cleared,1)
 assert.ok(!c.unsafe());assert.equal(b.air,1730)
})
test('Z shares actual person-seconds, no phantom occupants or isolation across occupied doors',()=>{
 const {control:c}=rig(),b=c.bays[0],p=chart.nodes.get(stations[0])
 const crew={list:[{id:'Z1door',r:{id:'G04'}}],location:()=>({...p,x:114,z:3})}
 c.advance(.25,p,crew);assert.ok(!c.isolate('axis',p))
 crew.location=()=>p;c.advance(.25,p,crew);assert.ok(c.isolate('axis',p))
 c.advance(60,p,crew)
 assert.deepEqual(b.occupants,['舰长','G04']);assert.equal(c.seconds(b),840)
 assert.equal(c.bays[1].air,1800);assert.equal(c.bays[1].persons,0)
 c.advance(841,p,crew);assert.equal(b.air,0);assert.match(c.alarm(),/余氧耗尽/)
 assert.ok(c.isolate('axis',p));c.advance(1,chart.nodes.get('ax118'),crew)
 assert.equal(b.persons,1);assert.ok(c.pending(b))
 crew.list=[];c.advance(1,chart.nodes.get('ax118'),crew);assert.equal(b.cleared,1)
})
