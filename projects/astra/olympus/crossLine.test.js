import assert from 'node:assert/strict'
import {initial,encode,decode,deposit} from './water.js'
import {manifest,launch,advance,pose,limit,end,seal,span,slot,points} from './crossLine.js'
import {segments,isBuilt} from './returnRoutes.js'
import {sortie,DOCK} from './sortie.js'
import {drop} from './cargoDeck.js'
const s={...initial(),total:40,ice:40}
for(let i=0;i<2;i++)deposit(s,{id:'cross'+i,sector:i+2,lane:-1,product:150})
for(const r of s.r02)r.sent=[0,0,15]
s.loops=[0,0,20]
assert.throws(()=>launch(s))
s.recovered=[0,0,0,0,18,3]
assert.equal(span.toFixed(1),'72.9')
assert.ok(segments('B','M02').every(isBuilt))
assert.ok(segments('B','E02').some(p=>!isBuilt(p)))
for(let n=0;n<limit;n++){
 s.bLine=launch(s)
 assert.throws(()=>launch(s))
 const hold=structuredClone(s.bLine)
 hold.trip.paused=true
 assert.equal(advance(hold,42),hold)
 for(const t of [0,15,39.99,seal,seal,46,end]){
  s.bLine=advance(s.bLine,t)
  assert.deepEqual(decode(encode(s)),s)
  const {received,free,transit}=manifest(s)
  assert.equal(received+free+transit,18)
  assert.equal(received,4*(n+Number(t>=seal)))
 }
 assert.deepEqual(pose(end,n).car,points[0])
 assert.deepEqual(pose(seal,n).box,slot(n))
 for(let k=1;k<=end*60;k++){
  const a=pose((k-1)/60,n),b=pose(k/60,n)
  for(const key of ['car','box','hook'])assert.ok(Math.hypot(...b[key].map((x,j)=>x-a[key][j]))<.106)
  if(Math.abs(b.car[2]-6.65)<.44&&b.car[0]===312)assert.equal(b.door,1)
  assert.ok(b.metres>=0&&b.metres<=span+1e-6)
 }
}
assert.throws(()=>launch(s))
for(const fake of [{loads:[4,4,4,4,2]},{loads:[0]},{loads:[2],trip:{kg:4,t:42,paused:false}},{loads:[],trip:{kg:1,t:-1,paused:true}}]){
 assert.throws(()=>decode(encode({...s,bLine:fake})))
}
assert.throws(()=>decode(encode({...s,recovered:[0,0,0,0,14,3]})))
// Walk from the main axis down both staircases, confirm the glazing stops
// the visitor and return to the same waypoint without a camera shortcut.
const person={x:DOCK,y:0,z:0},boat=sortie(person)
const move=(x,z)=>boat.walk(x,z,true)
move(0,18);move(-11.5,0);move(0,8.3);move(3.2,0);move(0,-8.8)
move(-3.2,0);move(0,-8.1)
assert.equal(boat.wing.depth,drop+4.69)
move(7,0);assert.ok(person.x<306)
move(304.5-person.x,0);move(0,8.1);move(3.2,0);move(0,8.8);move(-3.2,0)
move(0,-8.3);move(DOCK-person.x,0);move(0,-18)
assert.ok(!boat.active()&&boat.wing.depth===0&&!boat.wing.down)
