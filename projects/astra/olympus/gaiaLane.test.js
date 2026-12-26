import assert from 'node:assert/strict'
import {ants} from './gaiaAnts.js'
import {demands} from './powerSpec.js'
let power=true
for(const m of [0,1,2]){
 const fleet=ants({},{power:()=>power})
 assert(fleet.assign('alert',m,true))
 let first,clear,lock
 for(let k=0;k<840;k++){
  const q=fleet.lane()
  if(q.empty)clear??=k/60
  if(q.locked)lock??=k/60
  if(q.permit){assert(!m&&q.locked&&q.empty&&q.z>=2.25);first??=k/60}
  else assert.equal(q.x,-4)
  if(!m&&k===360){
   power=false;fleet.advance(1);assert(!fleet.lane().permit)
   power=true;assert(!fleet.lane().permit);assert(fleet.confirm())
  }
  fleet.advance(1/60)
 }
 if(m){
  assert(!first&&!lock);assert.equal(!!clear,m===2)
  assert(!fleet.s.job.done);assert(fleet.confirm())
  fleet.advance(14)
 }else assert(first>=5.3&&clear>=3.87&&lock>=4.7)
 fleet.advance(.02);assert(fleet.s.job.done)
 console.log('PASS',m,clear,lock,first)
}
const f=ants({},{power:()=>power})
assert(f.assign('life',0,true));f.advance(4);assert(f.assign('alert',0,true));assert.equal(f.s.recalls,1)
f.advance(15);f.advance(1)
assert.equal(f.s.charging,360);assert.equal(f.s.loss,54)
assert(Math.abs(demands({gaia:f.demand()}).shop-.09036)<1e-7)
assert(f.s.queue.length>0)
f.fire(true);f.advance(1);assert.equal(f.s.power,0)
assert(!f.assign('life',0,true))
f.fire(false);power=false;f.advance(2);assert.equal(f.s.power,0)
