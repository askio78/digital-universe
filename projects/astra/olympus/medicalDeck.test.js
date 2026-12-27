import test from 'node:test'
import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {pathsTo,itinerary} from './pathfinder.js'
import {clearWard,stations,survey} from './medicalSpec.js'
import {jumpSite,padBlock} from './jumpPads.js'
test('AS · 四站前环同层，走廊净空、独立门禁与三间预留住舱',()=>{
 const map=passages(undefined,undefined,true,true),m=map.nodes
 assert.equal(map.places.length,130)
 assert.match(padBlock({graph:map},'asBed',''),/隔离/)
 for(const id of stations){
  const p=m.get(id)
  assert.equal(p.plane,'R01')
  assert(clearWard(201-p.x,p.z-100))
  assert.equal(!!jumpSite(map,id),id!=='asBed')
  for(const end of ['P01-out','S01-out','dc1','dc2','room7','room14','room15','room16']){
   assert(itinerary(pathsTo(map,end),p).length&&itinerary(pathsTo(map,id),m.get(end)).length)
  }
 }
 for(let i=400;i<=600;i++)for(const z of [-1.45,0,1.45])assert(clearWard(i/10,z))
 for(const [s,k] of [[48,'A'],[52.4,'B']]){
  assert(!clearWard(s,-3.65));assert(clearWard(s,-3.65,{[k]:1}));assert(!clearWard(s,-2.24,{[k]:1}))
 }
 const q=survey()
 assert(q.imbalance<1e-6&&q.peak<q.perRail&&q.spoke>18.5&&q.inertia===31200000)
})
