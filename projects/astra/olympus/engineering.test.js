import assert from 'node:assert/strict'
import {engineering,bays,power,thermal} from './engineering.js'
const e=engineering(),s=e.s
assert.deepEqual(s.slots,['TK-01','FR-02',null,null])
for(let i=0;i<4;i++){
 const {x,d}=bays[i],p={x,z:0,y:0}
 const config=s.slots.slice();config[i]=null
 assert.ok(e.install(config,p))
 e.step(p,0,40*d)
 assert.equal(e.occupied(p),-1)
 config[i]='RX-03'
 assert.ok(e.install(config,p));e.step(p,0,25*d)
 assert.equal(e.occupied(p),i)
 assert.ok(Math.abs(p.z)<=8.35)
 e.act(p,[]);assert.equal(s.tested[i],false)
 e.act(p,s.slots);assert.ok(s.tested[i])
 for(const id of [null,'FR-02']){
  config[i]=id
  assert.equal(e.install(config,p),false)
  assert.equal(s.slots[i],'RX-03')
 }
 e.step(p,0,-p.z);assert.ok(e.install(config,p));assert.ok(!s.tested[i])
}
const p={x:bays[power].x,z:0,y:0}
e.act(p);assert.equal(s.loop,0)
e.step(p,0,20);assert.equal(e.occupied(p),power)
e.act(p);assert.equal(thermal(s),'冷却 B 路运行')
e.act(p);assert.equal(thermal(s),'冷却 A 路运行')
e.step(p,0,-p.z);assert.equal(e.occupied(p),-1)
console.log('All K1 interlocks, empty bays, module identity, coolant A/B OK')
