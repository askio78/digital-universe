import assert from 'node:assert/strict'
import {flagRescue,remaining} from './flagRescue.js'
import {height,walkable} from './flagDeck.js'
import {passages} from './passages.js'
import {pressure} from './pressure.js'
import {design as D} from './flagSpec.js'
import {pathsTo,nextLeg} from './pathfinder.js'
const graph=passages(undefined,undefined,true,true,true)
function staff(extra=[]){
 // Fixtures place both trained reception officers at their actual posts.
 // The stock-page case walks the original roster up from their duty posts.
 const list=[{r:{id:'G04'},id:'ax154'},{r:{id:'G08'},id:'ax158'},...extra]
 return {list,location(a){
  const p=graph.nodes.get(a.id)
  return a.id==='ax154'||a.id==='ax158'?{...p,x:p.x+1.23,z:a.id==='ax154'?-.58:.58}:p
 }}
}
function setup(){
 const dc=pressure(graph.fit,true),p={plane:'bridge',x:93.86,y:30,z:1.01}
 const f=flagRescue(dc,p),crew=staff()
 function run(t,grid=false){
  for(let j=0;j<Math.round(t*20);j++){
   dc.advance(.05,p,grid);f.advance(.05,p,crew,grid)
   for(const l of f.lanes){
    assert.ok([l.entry,l.exit,l.side].filter(Boolean).length<=1)
    if(l.exit||l.side)assert.ok(l.p>=100.70&&!l.smoke)
    assert.ok(l.kwh>=0&&l.heat<=D.heatMJ+1e-8&&l.air>=0)
    assert.ok(Math.abs(D.air-l.air+(101-l.p)*D.volume/101-l.exhaust)<1e-6)
   }
  }
 }
 function walk(id,limit=145){
  const path=pathsTo(graph,id,dc)
  for(let i=0;i<limit*20;i++){
   const leg=nextLeg(graph,path,p)?.leg
   if(!leg)return
   const dx=leg.to.x-p.x,dz=leg.to.z-p.z,k=Math.min(1,.041/Math.hypot(dx,dz))
   f.request(p,dx,dz)
   if(walkable(p.x+dx*k,p.z+dz*k,f)){p.x+=dx*k;p.z+=dz*k}
   run(.05)
  }
  throw Error(JSON.stringify({id,p,lanes:f.snapshot()}))
 }
 return {dc,p,f,walk,run}
}
{
 const {p,walk}=setup()
 for(const id of ['bow','brSsystems','brPsystems','emergency','upper','bridge','brShold','brPhold','bridge']){
  walk(id)
  const b=graph.nodes.get(id)
  assert(Math.hypot(p.x-b.x,p.z-b.z)<.05)
 }
 assert.equal(height(81.69,0),-1.5)
}
for(const d of [1,-1]){
 const {p,f,dc,run,walk}=setup(),l=f.by(d)
 assert(dc.isolate('BR','leak',p))
 f.block(true)
 l.manual=d===-1
 run(7)
 walk(d>0?'brPhold':'brShold')
 run(6)
 assert(!dc.s.rescued&&dc.s.masked&&!dc.repair(p))
 assert.ok(remaining(l)>1800)
 assert(!f.receive(d))
 assert(!f.dispatch(d))
 assert(f.custody.reserve(d)&&f.custody.grant(d,'舰长')&&f.dispatch(d))
 run(5)
 l.receiver.signal=false
 const at=[...l.at];run(2);assert.deepEqual(at,l.at)
 assert(!f.receive(d));l.receiver.signal=true
 run(3);assert.deepEqual(l.at,at);assert(!f.custody.resume(d))
 assert(f.custody.grant(d,'舰长')&&f.custody.resume(d))
 run(95)
 assert.equal(l.ticket.state,'arrived')
 assert.equal(dc.s.rescued,0)
 assert(f.receive(d));assert(!f.receive(d));assert.equal(dc.s.rescued,0)
 assert(f.count(d)&&!f.count(d));assert.equal(dc.s.rescued,1)
 run(100)
 assert(!l.ticket&&Math.abs(dc.balance())<1e-6)
 console.log(l.name,'received',l.receipts,'reserve',remaining(l))
}
{
 const {p,f,dc,run}=setup(),l=f.by(1)
 f.advance(.1,p)
 for(const fault of [{valid:false},{air:1},{locked:true}]){
  Object.assign(l,{valid:true,locked:false,air:D.air},fault)
  f.request(p,1,0);assert(!l.want)
 }
 Object.assign(l,{locked:false,air:D.air})
 for(let i=0;i<50;i++){f.request(p,1,0);run(.05)}
 assert.equal(l.entry,1)
 p.x=94.68;p.z=.62;run(12)
 assert.equal(l.entry,1);assert(!l.side&&!l.exit)
 assert(!dc.isolate('BR','fire',p))
 p.x=96.03;p.z=.62;run(1800)
 assert.ok(!l.expired&&remaining(l)>0)
 run(3000);assert.ok(l.expired)
}
// Wait under local power for 30 minutes with both rooms occupied, then
// lose just the starboard receiving signal. The other receipt must stand.
{
 const {f,p,dc}=setup()
 Object.assign(p,{x:96.03,z:4.19})
 const actor={r:{id:'G05'},id:'brShold'}
 const crew=staff([actor])
 const left=f.by(1),right=f.by(-1)
 assert(f.block(true))
 const step=n=>{for(let i=0;i<10*n;i++){dc.advance(.1,p,false);f.advance(.1,p,crew,false)}}
 step(1800)
 for(const l of f.lanes){
  assert(!l.feed&&!l.expired)
  assert.ok(Math.abs(l.kwh-.31)<1e-6&&Math.abs(l.heat-.756)<1e-6)
  assert.ok(Math.abs(l.oxygen-218.4)<1e-6&&Math.abs(l.scrub-192)<1e-6)
 }
 assert(f.custody.reserve(1)&&f.custody.reserve(-1))
 assert(f.custody.grant(1,'舰长')&&f.custody.grant(-1,actor.r.id))
 assert(f.dispatch(1)&&f.dispatch(-1,actor.r.id))
 step(3);right.receiver.signal=false
 step(65)
 assert(f.receive(1)&&!f.receive(-1))
 assert(!left.receipts.length&&f.count(1)&&!f.count(1))
 assert.equal(left.receipts[0].x,154)
 assert(actor.transport&&right.ticket.state==='out')
 right.receiver.signal=true
 assert(f.custody.grant(-1,actor.r.id)&&f.custody.resume(-1))
 step(70)
 assert(f.receive(-1)&&!f.receive(-1)&&actor.transport)
 assert(f.count(-1)&&!f.count(-1)&&!actor.transport)
 assert.equal(actor.id,'ax158')
 step(80)
 for(const l of f.lanes)assert(!l.ticket&&l.kwh>0&&l.receipts.length===1)
 console.log('Dual independent receipt after 1800 s power loss',f.lanes.map(l=>[l.stop,l.kwh,l.heat]))
}
