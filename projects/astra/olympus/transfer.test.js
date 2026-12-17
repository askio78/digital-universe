import {rooms,roomAt} from './habitat.js'
import assert from 'node:assert/strict'
import {transfer,HUB,TRAVEL} from './transfer.js'
const p={x:HUB,y:0,z:0},t=transfer(p)
const walk=(dx,dz)=>t.step(.1,dx,dz,true)
function wait(n){for(let i=0;i<n;i++)walk(0,0)}
t.step(2,0,8,false)
assert.ok(p.z<=1.2)
wait(10)
walk(0,1)
t.ride()
assert.ok(!t.s.moving)
walk(0,10)
assert.ok(t.aboard())
function ride(destination){
 const start=p.z-t.s.offset
 t.ride()
 walk(1,4)
 assert.ok(t.s.moving)
 assert.ok(Math.abs(p.x-HUB)<1e-8)
 wait(120)
 assert.equal(t.s.offset,destination)
 assert.ok(Math.abs(p.z-t.s.offset-start)<1e-6)
 assert.equal(t.s.open,1)
}
ride(TRAVEL)
walk(0,4.2)
assert.ok(p.z>=97.15)
walk(0,100-p.z)
for(const r of rooms){
 walk(HUB+r.x-p.x,0)
 walk(0,10*r.side)
 assert.ok(!t.aboard());t.ride();assert.ok(!t.s.moving)
 assert.equal(roomAt(p.x-HUB,p.z-100),r)
 assert.ok(Math.abs(p.z-100)>6&&t.active())
 walk(-2,0);assert.ok(p.x-HUB-r.x>=-.08)
 walk(2,0);assert.ok(p.x-HUB-r.x<=.35)
 walk(HUB+r.x-p.x,0);walk(0,100-p.z)
}
walk(HUB-p.x,0);walk(0,1.5)
for(const d of [-1,1]){
 walk(20*d,0)
 assert.ok(t.active()&&Math.abs(p.x-HUB)>7)
 walk(0,-20)
 assert.ok(p.z>=97.15)
 walk(HUB-p.x,0)
}
walk(0,-20)
assert.ok(t.aboard())
ride(0)
walk(0,-8)
assert.ok(!t.active())
console.log('R01 alignment, interlocks, both wings and return OK')
