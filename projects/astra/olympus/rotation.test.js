import assert from 'node:assert/strict'
import {transfer,HUB,TRAVEL} from './transfer.js'
import {advanceRings,speed} from './rotation.js'
for(const dt of [.1,1/60]){
 const rings=[{rotation:{x:.35}},{rotation:{x:0}}]
 const front=rings[0].rotation,rear=rings[1].rotation
 const p={x:HUB,z:0,y:0},t=transfer(p),s=t.s
 const same=(a,b)=>assert.ok(Math.abs(a-b)<1e-8)
 function run(seconds,active=true){
  for(let i=0;i<Math.round(seconds/dt);i++){
   const a=front.x,b=rear.x
   advanceRings(rings,dt,active)
   same(front.x-a,active?dt*speed:0)
   same(rear.x-b,active?-dt*speed:0)
   t.step(dt,0,0,true,front.x)
   if(s.syncing){same(s.open,0);same(s.offset,0)}
   if(s.open&&s.offset===0)same(s.angle,0)
   if(s.offset>0){
    same(s.angle,front.x-s.spoke*Math.PI/4)
    if(s.offset<TRAVEL)same(s.open,0)
   }
  }
 }
 const walk=dz=>t.step(dt,0,dz,true,front.x)
 for(const dwell of [3,43]){
  run(3);same(s.open,1)
  walk(4.5);run(3);t.ride();run(1.5)
  assert.ok(s.syncing)
  run(13);same(s.offset,TRAVEL);same(s.open,1)
  walk(5.5);run(dwell);run(2,false);run(2)
  walk(-5.5);t.ride();run(11.5)
  assert.ok(s.syncing)
  run(3);same(s.offset,0);same(s.open,1)
  walk(-4.5)
 }
}
console.log('Both drives constant through boarding, synchronization, dwell and return')
