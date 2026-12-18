import assert from 'node:assert/strict'
import {sites,choose,survey,stations,height} from './terrain.js'
for(const i of sites.keys()){
 const p=choose(i)
 assert(p.safe&&p.clearance>=.73999)
 const spans=p.feet.map((f,n)=>{
  const [x,z]=stations[n]
  assert.equal(height(i,p.x+x*4.6,p.z+z*3.6),f.h)
  assert(f.slope<15&&f.error<.13)
  return p.y-f.h
 })
 assert(spans.every(h=>h>=5.15999&&h<=7.35))
 if(i===1)assert(new Set(spans).size===4)
}
assert(!survey(2,0,0).safe)
assert(choose(2).x||choose(2).z)
console.log('EX-01: terrain, landing clearance, foot strokes and diversion OK')
