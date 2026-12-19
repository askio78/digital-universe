import assert from 'node:assert/strict'
import {sortie,DOCK,gallery} from './sortie.js'
import {initial,expedition} from './water.js'
import {recoveryFlight} from './voyage.js'

// Start on the main spine, walk through the fixed passage, then turn into
// the sealed viewing bay. Crew movement cannot occupy the remote helm.
const p={x:DOCK,y:0,z:0},crew=sortie(p)
const helm=sortie({x:DOCK,y:0,z:0}),cargo=initial()
const run=recoveryFlight(helm,expedition(helm.s,cargo),()=>{})
function walk(x,z){crew.walk(x,z,true);assert(crew.near())}
// The new lift is centred at 32.5 m. Check the solid wall beside it.
walk(0,31)
walk(13,0)
assert(gallery(p)&&p.x<326)
walk(0,24)
assert(p.z>49&&p.z<50)
assert.equal(crew.row(),-1)
crew.action()
assert(!crew.pilot())
walk(-7,0)
assert(p.x>DOCK+7)
walk(0,-17)
walk(DOCK-p.x,0)
walk(0,20)
assert(p.z<=35.55&&!crew.passage())
walk(0,-p.z)
assert(Math.abs(p.z)<.05)
const prior={...p}
let result
for(let i=0;i<1000;i++){
 result=run.step(.1)
 if(result.done)break
}
assert(result.done&&helm.s.locked)
assert.deepEqual(p,prior)
assert.equal(cargo.cargo,20)
assert.equal(crew.s.phase,'停泊')
