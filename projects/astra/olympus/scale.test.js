import assert from 'node:assert/strict'
import {allocation} from './capacity.js'
import {airlock,PORT,INNER} from './eva.js'
import {liftState,X} from './lift.js'

const counts=n=>allocation(n).map(list=>list.reduce((sum,[,count])=>sum+count,0))
assert.deepEqual(counts(320),[80,80])
assert.deepEqual(counts(1200),[300,300])
assert.equal(allocation(320)[0][0][1]*8,320)
for(const sign of [-1,1]){
 const p={x:PORT+sign*.5,z:24,y:0,target:0}
 const lock=airlock(p)
 // The manual request must be in the guide lane. At 400 mm the
 // original body fitted but the detailed EVA suit overlaps the jamb.
 assert.equal(lock.action(),false)
 for(let i=0;i<15;i++)lock.cycle(.1)
 lock.walk(0,4)
 assert.ok(p.z<INNER)
 lock.walk(-sign*.1,0)
 lock.walk(0,4)
 assert.ok(p.z<INNER)
 assert.equal(lock.action(),false)
 lock.walk(-sign*.16,0)
 assert.equal(lock.action(),false)
 lock.walk(-sign*.01,0)
 assert.ok(Math.abs(Math.abs(p.x-PORT)-.23)<1e-9)
 assert(lock.action())
 for(let i=0;i<15;i++)lock.cycle(.1)
 // Independently test the physical barrier with the door fully open.
 lock.walk(sign*.17,0)
 lock.walk(0,4)
 assert.ok(p.z<INNER)
 lock.walk(-sign*.17,0)
 lock.walk(0,4)
 assert.ok(p.z>INNER)
 const lift=liftState()
 lift.s.x=X+sign*.6
 lift.door()
 lift.step(1,0,0)
 lift.step(.1,0,5)
 assert.ok(!lift.inside())
 lift.step(.1,-sign*.1,0)
 lift.step(.1,0,5)
 assert.ok(lift.inside())
}
console.log('Crew scenarios and calibrated door clearances OK')
