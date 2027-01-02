import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {exercise09} from './inspection09.js'
import {steps09,pace09,route09,anchor09,stair09,y09} from './fold09.js'
import {restoreLine,launch,inspect09,advance,manifest,seal,end} from './crossLine.js'
const map=passages(undefined,undefined,true,true)
let cost=0
for(let k=1;k<route09.length;k++){
 const a=anchor09(map.nodes.get(route09[k-1])),b=anchor09(map.nodes.get(route09[k]))
 const ramp=stair09(a,b),back=stair09(b,a)
 if(!ramp){cost+=Math.hypot(a.x-b.x,a.z-b.z);continue}
 cost+=ramp.cost
 assert.equal(ramp.cost,back.cost)
 for(let i=0;i<=100;i++){
  const p=ramp.location(i/100),u=back.location(1-i/100)
  assert(Math.abs(y09(p)-y09(u))<1e-10&&Math.abs(p.z-u.z)<1e-10)
  for(const d of [-1,1]){
   const z=p.z+pace09(p,.45*d,.1)
   assert(Math.hypot(p.z-z,y09(p)-y09({...p,z}))<=.130001)
  }
 }
}
assert.equal(steps09[0].n+steps09[1].n,50)
for(const k of ['in','back']){
 const a=exercise09(map,k)
 assert.equal(a.status.meeting,k==='back')
 let p=a.read().p,max=0
 while(!a.status.done&&a.status.t<105){
  a.tick(.05)
  const q=a.read()
  if(q.actor!=='舰长'){
   const dist=Math.hypot(q.p.x-p.x,q.p.z-p.z,y09(q.p)-y09(p))
   assert(dist<=.065001,k+' moved '+dist);max=Math.max(max,dist)
  }
  p=q.p
 }
 assert(max>.064)
 assert.equal(a.fold.s.count.length,1)
 assert.deepEqual(a.fold.s.count[0].visited,['Q01','B1'])
 assert.equal(a.fold.s.count[0].last,'到窗后返回')
 assert(!a.fold.occupied())
}
{
 const a=exercise09(map,'in')
 a.tick(13)
 assert(a.fold.occupied())
 assert.match(a.fold.action(),/撤回/)
 a.tick(76)
 assert.equal(a.fold.s.count[0].last,'提前撤回')
 assert(!a.fold.occupied())
}
for(const k of ['box','single','loss','clear']){
 const a=exercise09(map,k)
 assert(!a.act('box'))
 a.tick(200)
 if(k!=='box'){
  const {pilot,m}=a.read()
  assert(pilot.j.hold&&!pilot.g.v1&&!pilot.g.v2&&!pilot.g.pump)
  if(k==='single'){
   assert.equal(m.accepted,4);assert(!m.trip.paused)
  }else{
   assert.equal(m.accepted,0)
   assert(m.trip.paused&&m.trip.inspection)
   assert.equal(pilot.j.t,m.trip.t)
  }
  const data=structuredClone(a.work)
  a.tick(700);assert.deepEqual(data,a.work)
  if(k!=='clear'){
   assert(!a.act('start'))
   assert(a.act('proof'));a.tick(11.8)
   assert(!a.act('start'))
   a.tick(.3)
  }
  assert(a.act('start'));assert(!a.act('start'))
  if(k!=='single')assert(a.act('box'))
  assert(!a.act('box'))
  a.tick(200)
 }
 assert(a.status.done)
 const {m,pilot}=a.read()
 assert.equal(m.free,4)
 assert.equal(m.piped,4)
 assert.equal(m.accepted,4)
 assert.equal(pilot.b.received,3500)
 assert.equal(pilot.b.tails,500)
 assert.equal(m.free+m.piped+m.transit+m.accepted,12)
 assert.equal(m.loads.length,1)
}
const s={recovered:[0,0,0,0,16]}
for(let j=0;j<4;j++){
 let line=launch(s)
 for(const t of [0,3.4,25.25,39.999,seal,40.01,52,end-.001]){
  line=advance(line,t)
  const stop=inspect09(line,t,true)
  assert(stop.trip.inspection)
  const reload=restoreLine(s,structuredClone(stop))
  assert.deepEqual(advance(reload,end),stop)
  assert(!inspect09(stop,t,true))
  assert.throws(()=>restoreLine(s,{...stop,trip:{...stop.trip,paused:false}}))
  assert.throws(()=>restoreLine(s,{...stop,trip:{...stop.trip,inspection:2}}))
  assert(!inspect09(reload,t-.01,false))
  line=inspect09(reload,t,false)
  assert.equal(line.loads.length,j+Number(t>=seal))
 }
 s.bLine=advance(line,end)
}
assert.equal(manifest(s).accepted,16)
assert.throws(()=>launch(s))
console.log('09 walk each direction',cost,'m · 3-D speed limited, recall, four independently signed seats, held restarts, 12 kg balanced')
