import assert from 'node:assert/strict'
import {pressure,cleanAir} from './pressure.js'
import {gatePoint,qAt,gateTolerance,reserve} from './pressureSpec.js'
import {clipMotion,edgeOpen,chamberHint,closedStop} from './pressureBoundary.js'
import {passages} from './passages.js'
import {demands,ratings} from './powerSpec.js'
import {fittings} from './portTransit.js'

const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b)
const place=(g,q)=>{
 const [x,,z]=gatePoint(g,q)
 return {x,z,plane:g.plane}
}
function walk(dc,g,p,d){
 const v=d*g.d
 const {dx,dz}=clipMotion(dc,p,g.axis==='x'?v:0,g.axis==='z'?v:0)
 p.x+=dx;p.z+=dz
}
let runs=0
for(const rise of [18,24,30])for(const kind of ['leak','fire','isolate']){
 const map=passages(fittings(rise)),dc=pressure(map.fit)
 assert.equal(dc.zones.length,21)
 for(const z of dc.zones)for(const [i,g] of z.gates.entries()){
  const R=g.tolerance??gateTolerance
  assert.equal(R,/^C[0-3]$/.test(z.id)?.76:.56)
  const at=q=>place(g,q),p=at(g.length+1)
  assert.ok(z.contains(p),z.id)
  for(const q of [-R+1e-7,-gateTolerance,0,.5,g.length,g.length+R/2,g.length+R-1e-7])assert.ok(!dc.isolate(z.id,kind,at(q)))
  assert.ok(dc.isolate(z.id,kind,p))
  assert.ok(dc.s.masked&&!dc.isolate(z.id,kind,p))
  const t=dc.state(),c=t.gates[i]
  assert.ok(!edgeOpen(dc,at(-1),p)&&edgeOpen(dc,p,at(-1)))
  assert.ok(closedStop(dc,p))
  assert.ok(!dc.repair(p)&&!dc.unseal(p)&&!dc.refill())
  dc.advance(.3,p)
  if(z.id==='G01')assert.ok(!c.a&&!c.b&&t.p===101)
  else assert.ok(c.a<1&&c.a>0&&c.b===c.a&&t.p===101)
  dc.advance(6,p,false)
  assert.ok(!c.a&&!c.b&&t.phase===kind)
  if(kind==='leak')assert.ok(t.p<63)
  if(kind==='fire')assert.ok(t.smoke>.3&&t.frac*t.p<19.5&&t.temp>300)
  for(const item of dc.zones)if(item!==z){
   const r=dc.state(item.id)
   assert.ok(r.phase==='normal'&&cleanAir(r.p,r.frac,r.smoke))
  }
  assert.ok(!dc.repair(p)&&chamberHint(dc,p))
  walk(dc,g,p,-80);near(qAt(g,p),g.length+R)
  const bystander=at(-1)
  walk(dc,g,bystander,80);near(qAt(g,bystander),-R)
  let seen=false,hold=false
  for(let k=0;k<380&&dc.s.masked;k++){
   dc.advance(.063,p)
   assert.ok(!(c.a&&c.b))
   if(c.a)assert.ok(cleanAir(c.pressure,c.oxygen,c.smoke))
   if(c.b===1&&!seen){
    seen=true
    walk(dc,g,p,-80);near(qAt(g,p),R)
   }
   if(c.mode==='clean'&&!hold){
    hold=true
    const saved=c.pressure
    dc.advance(2,p,false)
    assert.equal(c.pressure,saved)
    walk(dc,g,p,80);near(qAt(g,p),g.length-R)
    walk(dc,g,p,-80);near(qAt(g,p),R)
   }
   walk(dc,g,p,-.2)
   near(dc.balance(),0)
  }
  assert.ok(hold&&seen&&!dc.s.masked,z.id+' '+c.mode)
  assert.ok(!dc.repair(p))
  dc.advance(2,p)
  walk(dc,g,p,40);near(qAt(g,p),-R)
  walk(dc,g,p,-1)
  assert.ok(dc.repair(p))
  dc.advance(3,p,false)
  assert.equal(t.timer,kind==='fire'?6:4)
  for(let k=0;k<180&&t.phase!=='test';k++){
   dc.advance(.15,p)
   assert.ok(!dc.unseal(p))
  }
  assert.equal(t.phase,'test')
  dc.advance(4.7,p);assert.ok(!dc.unseal(p))
  dc.advance(1,p);assert.equal(t.phase,'ready')
  t.smoke=.1;assert.ok(!dc.unseal(p));t.smoke=0
  assert.ok(dc.unseal(p))
  dc.advance(1,p);assert.ok(!dc.busy()&&t.phase==='normal')
  assert.ok(dc.refill());near(dc.balance(),0);runs++
 }
 assert.equal(dc.s.rescued,25)
 assert.equal(dc.s.cycles,25)
}
const a=pressure(fittings())
a.s.mask=500;assert.ok(!a.isolate('R02','leak'))
a.refill();assert.ok(a.fail('HR')&&!a.fail('HR')&&a.fail('L01')&&a.fixLift('HR'))
a.advance(12,null,false);assert.ok(a.failed('HR'))
a.advance(5);assert.ok(!a.failed('HR')&&a.failed('L01'))
assert.ok(a.isolate('R02','leak'));a.advance(2);assert.ok(a.repair())
a.advance(5);near(a.load(),.36)
const w=demands({damage:1,lift:true,doors:true,lock:true,recovery:true,rings:2})
assert.ok(w.crew+w.life+w.pump+ratings.startMW<ratings.auxMW)
assert.ok(reserve.every(r=>Math.abs(r.z)-r.size[2]/2>1.8))
console.log(runs+' 条双闸循环 · 气量守恒、单向撤离、氧气烟气、断电检修与人工复通通过')

// An approach to one end of AX can be abandoned after B fully opens.
// The second exit must work and both locks must be clean before reopening.
for(const kind of ['fire','leak']){
 const dc=pressure(fittings())
 const [a,b]=dc.zone('AX').gates
 const p=place(a,a.length+1)
 assert.ok(dc.isolate('AX',kind,p))
 dc.advance(10,p)
 const t=dc.state()
 assert.equal(t.gates[0].b,1)
 dc.advance(4,p,false)
 near(t.gates[0].pressure,t.p)
 Object.assign(p,place(b,b.length+1))
 dc.advance(4,p)
 assert.ok(t.gates[0].mode==='shut'&&t.gates[1].b===1)
 for(let j=0;j<155&&dc.s.masked;j++){
  walk(dc,b,p,-.28);dc.advance(.1,p)
 }
 assert.ok(!dc.s.masked&&!dc.repair(p))
 dc.advance(6,p)
 assert.ok(t.gates.every(c=>c.mode==='shut'&&!c.smoke&&Math.abs(c.pressure-101)<1e-6))
 assert.ok(dc.repair(p))
 dc.advance(25,p)
 assert.ok(dc.unseal(p))
 dc.advance(1,p)
 near(dc.balance(),0)
}
console.log('主轴双端改道、断电跟压与弃用缓冲舱清舱通过')
