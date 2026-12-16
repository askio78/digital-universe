import assert from 'node:assert/strict'
import {airlock,PORT,INNER,OUTER} from './eva.js'
const p={x:PORT,y:0,z:0,target:0},lock=airlock(p),{s}=lock
function tick(n){
 for(let i=0;i<n;i++){
  lock.cycle(.05)
  assert.ok(!s.inner||!s.outer)
  if(s.inner)assert.equal(s.pressure,101)
  if(s.outer)assert.equal(s.pressure,0)
 }
}
for(let trial=0;trial<3;trial++){
 lock.walk(0,60)
 assert.ok(p.z<INNER)
 lock.action();tick(20)
 lock.walk(0,60)
 assert.ok(p.z<OUTER&&p.z>INNER)
 lock.action()
 for(let i=0;i<50;i++){
  tick(1);lock.action();lock.walk(0,i%2?1:-1)
  assert.ok(p.z<OUTER&&p.z>INNER)
 }
 tick(90)
 assert.equal(s.mode,'vacuum')
 lock.walk(0,7)
 assert.ok(lock.outside())
 for(let i=0;i<120;i++)lock.fly(.1,[-1,1,1],true)
 assert.ok(lock.near()&&s.height>50)
 s.auto=true
 for(let i=0;i<300&&s.auto;i++)lock.fly(.1,[0,0,0],false)
 assert.ok(!s.auto&&Math.abs(p.z-30)<.1&&Math.abs(p.x-PORT)<.01)
 lock.action();tick(40);lock.walk(0,-50)
 assert.ok(p.z>INNER&&s.pressure<101)
 tick(100);lock.walk(0,-50);tick(25)
 assert.equal(s.mode,'ready')
 assert.ok(p.z<1.2)
}
console.log('P01 roundtrip OK')
