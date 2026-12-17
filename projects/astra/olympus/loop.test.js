import assert from 'node:assert/strict'
import {transfer,TRAVEL} from './transfer.js'
import {advanceRings,speed} from './rotation.js'
import {length,gravity} from './loop.js'
assert.equal(gravity(speed).toFixed(2),'0.26')
const rings=[{rotation:{x:0}},{rotation:{x:0}}]
const p={x:201,y:0,z:0},t=transfer(p),s=t.s
for(const hub of [431,201]){
 p.x=hub;p.z=0
 const i=hub===431?1:0
 function tick(dx=0,dz=0,run=true){
  advanceRings(rings,.1,i===1||run,i===0||run)
  t.step(.1,dx,dz,true,rings[i].rotation.x)
 }
 const wait=n=>{while(n--)tick()}
 wait(10);assert.equal(s.hub,hub)
 tick(0,4.5);t.ride();wait(140);assert.equal(s.offset,TRAVEL)
 tick(0,5.5)
 const a=rings[i].rotation.x,b=rings[1-i].rotation.x
 tick(0,0,false);assert.equal(rings[i].rotation.x,a);assert.notEqual(rings[1-i].rotation.x,b)
 for(const d of [1,-1]){
  for(let n=0;n<650;n++){
   tick(d*length/650)
   assert.ok(t.active())
   assert.ok(Math.abs(Math.sin((p.x-hub+s.shift)/100)-Math.sin(d*(n+1)*2*Math.PI/650))<1e-6,[hub,d,n,p.x,p.z,s.shift].join(","))
  }
  assert.ok(Math.abs(p.x-hub)<1e-6&&s.shift===0)
 }
 tick(0,-5.5);t.ride();wait(140);tick(0,-4.5)
 assert.ok(!t.active()&&!s.offset)
}
console.log('R01/R02 loops, both directions, independent drives, return OK')
