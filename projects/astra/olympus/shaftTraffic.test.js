import test from 'node:test'
import assert from 'node:assert/strict'
import {traffic07} from './shaftTraffic.js'
import {rescueWay,N} from './escape.js'
test('07 · retain the actual crew record and withdraw one identified B01, no stale release',()=>{
 const p={x:201,y:0,z:0},gate={doors:[0,0]},q=traffic07(p,gate),a={i:8,leg:{kind:'walk',t:.4}}
 const unit={core:'MYR-13',active:true,type:'B01',j:2,wh:100}
 const crew={list:[a],location:()=>({x:N-1.24,z:0,plane:'axis'})}
 q.claim({s:{units:[unit]}},crew)
 assert(a.yield07&&unit.yield07)
 for(let j=0;j<50;j++){q.divert(a,.1);q.advance(.1,crew,true)}
 q.advance(.01,crew,true)
 assert(q.s.admitted&&unit.wh<100&&q.s.ant===2.85);assert.equal(a.leg.t,.4)
 assert.equal(q.at(a.yield07).x,N-2.85)
 assert(q.clip({plane:'axis',x:N-4,z:0},8,0).dx<.5)
 q.release()
 assert(q.s.returning&&unit.yield07)
 q.advance(.5,crew,false);assert.equal(q.s.ant,2.85)
 for(let j=0;j<36;j++){q.divert(a,.1);q.advance(.1,crew,true)}
 assert.equal(q.s.ant,1.24);assert(!q.s.returning)
 assert(Math.abs(100-unit.wh-7*60/3600)<1e-7)
 assert(!a.yield07&&!unit.yield07&&a.leg.t===.4)
})
test('07 · door travel cannot cut through an occupant or release a stopped convoy',()=>{
 const p={x:N,y:0,z:-5.18},m=rescueWay(p,{s:{}}),way={doors:[0,0]}
 m.advance(1,way,true);assert.equal(m.state.doors[0],1)
 m.state.convoy=2;m.advance(2,way,true)
 assert.deepEqual(m.state.doors,[1,0])
 p.z=-3.75;m.traffic.s.frozen=true;m.advance(6,way,false)
 assert.deepEqual(m.state.doors,[1,0])
 m.traffic.s.frozen=false;m.advance(.5,way,true)
 assert(!m.state.doors[0])
})
