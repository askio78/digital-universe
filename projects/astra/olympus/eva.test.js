import assert from 'node:assert/strict'
import {airlock,PORT,INNER,OUTER,sites,clearance} from './eva.js'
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
 for(let i=0;i<600&&s.auto;i++)lock.fly(.1,[0,0,0],false)
 assert.ok(!s.auto&&Math.abs(p.z-30)<.1&&Math.abs(p.x-PORT)<.01)
 lock.action();tick(40);lock.walk(0,-50)
 assert.ok(p.z>INNER&&s.pressure<101)
 tick(100)
 assert.equal(s.mode,'verify');assert(!s.inner&&!s.outer)
 lock.walk(0,-50);assert(p.z>INNER)
 assert(lock.action());tick(20)
 lock.walk(0,-50);tick(25)
 assert.equal(s.mode,'ready')
 assert.ok(p.z<1.2)
}
console.log('P01 roundtrip OK')

// Run the trip in both directions, including a detour past the drives.
for(const d of [1,-1]){
 const q={x:PORT,y:0,z:0,target:0}
 const a=airlock(q),state=a.s
 function run(count,axes){
  for(let i=0;i<count;i++){
   a.cycle(.1)
   if(axes&&a.outside())a.fly(.1,axes,true)
   for(const c of Object.values(a.chambers)){
    assert.ok(!(c.inner&&c.outer))
    if(c.inner)assert.equal(c.pressure,101)
    if(c.outer)assert.equal(c.pressure,0)
   }
  }
 }
 a.walk(0,d*30);a.action();run(12)
 a.walk(0,d*15);a.action();run(50);a.walk(0,d*7)
 assert.ok(a.outside())
 run(20,[1,0,0])
 assert.ok(q.x<185)
 run(40,[0,0,d]);run(105,[1,0,0])
 assert.ok(q.x>680)
 a.select();state.auto=true
 run(10,[0,0,0]);a.stop()
 assert.ok(a.outside()&&!state.auto)
 state.auto=true
 run(720,[0,0,0])
 assert.ok(!a.outside()&&state.side===-d)
 assert.ok(Math.abs(q.z+30*d)<.1)
 assert.equal(a.chambers[d].mode,'ready')
 a.action();run(55)
 assert.equal(state.mode,'verify')
 assert(!state.inner&&!state.outer&&state.pressure===101&&!state.receipts.length)
 assert(a.action());run(12);a.walk(0,30*d);run(12)
 assert.equal(state.receipts.length,1)
 assert.ok(Math.abs(q.z)<.2&&state.mode==='ready')
}
console.log('Cross-hull, ring clearance and stern return OK')

for(const side of [1,-1]){
 const pilot={x:PORT,y:0,z:0,target:0},a=airlock(pilot)
 a.walk(0,side*60);a.action()
 for(let i=0;i<20;i++)a.cycle(.1)
 a.walk(0,side*12);a.action()
 for(let i=0;i<60;i++)a.cycle(.1)
 a.walk(0,side*8)
 for(const [,x,r] of sites){
  a.s.auto=a.s.tour=true
  for(let i=0;i<500&&a.s.auto;i++){
   a.cycle(.1);a.fly(.1,[0,0,0],false)
   assert.ok(Math.hypot(pilot.z,a.s.height)>=clearance(pilot.x)-.01)
  }
  assert.ok(Math.abs(pilot.x-x)<.02&&Math.abs(pilot.z-r*side)<.06)
 }
}
console.log('Four inspection stops on each side OK')
