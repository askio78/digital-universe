import assert from 'node:assert/strict'
import {roster} from './gaiaSpec.js'
import {crewWatch,assignment} from './gaiaCrew.js'
import {passages} from './passages.js'
import {pressure} from './pressure.js'
import {roster as approved} from '../reviews/crew-048/design.js'
const m=passages(undefined,undefined,true),dc=pressure(m.fit,true)
const crew=crewWatch(()=>m,dc)
assert.deepEqual(roster,approved)
assert.equal(new Set(roster.map(r=>r.room)).size,12)
for(const [i,r] of roster.entries()){
 assert(m.nodes.has(r.post),r.post)
 assert.equal(Array.from({length:96},(_,k)=>assignment(i,k/4)).filter(t=>t.job==='睡眠').length,32)
}
crew.add(5,true);crew.advance(.1,0)
assert(crew.onPost(2))
crew.add(8);crew.add(8)
assert.equal(crew.list.length,7)
for(let t=1;t<=900;t++)crew.advance(1,t)
assert(crew.onPost(6),crew.list[6].id)
assert(crew.list[4].rides)
assert(dc.isolate('M02','fire',m.nodes.get('dc1')))
for(let t=901;t<=1300;t++)crew.advance(1,t)
assert.equal(crew.list[1].id,'dc1')
assert.equal(crew.list[1].status,'已到集合站')
assert.equal(crew.list[6].id,'LC-01')
console.log('PASS 12 identities, 15-minute handover, A01 arrival, evacuation, other operations')
