import assert from 'node:assert/strict'
import {transfer,HUB} from './transfer.js'
import {advanceRings,dockingRequired,gap} from './rotation.js'
for(const dt of [.1,1/60]){
 const rings=[{rotation:{x:.35}},{rotation:{x:0}}]
 const front=rings[0].rotation,rear=rings[1].rotation
 const p={x:HUB,z:0,y:0},t=transfer(p),s=t.s
 function run(seconds,active=true){
  for(let i=0;i<Math.round(seconds/dt);i++){
   advanceRings(rings,dt,active,dockingRequired(s,t.near()))
   t.step(dt,0,0,s.offset>0||Math.abs(gap(front.x))<1e-6)
   if(s.open&&s.offset===0)assert.ok(Math.abs(gap(front.x))<1e-6)
  }
 }
 run(3)
 assert.equal(s.open,1)
 assert.ok(rear.x<0)
 t.step(dt,0,4.5,true);t.ride();run(13)
 assert.equal(s.offset,90)
 assert.equal(s.open,1)
 assert.ok(front.x>1)
 t.step(dt,0,5.5,true);t.step(dt,-13.5,0,true)
 const start=front.x
 run(5)
 assert.ok(front.x>start+.79)
 const paused=front.x
 run(2,false);assert.equal(front.x,paused)
 t.step(dt,13.5,0,true);t.step(dt,0,-5.5,true)
 t.ride();run(13)
 assert.equal(s.offset,0);assert.equal(s.open,1)
 t.step(dt,0,-4.5,true);t.step(dt,6,0,true)
 const last=front.x
 run(2);assert.ok(front.x>last)
}
console.log('R01 rotation, pause, return and hub interlock OK')
