import assert from 'node:assert/strict'
import {route,completion} from './freight.js'
for(let i=0;i<=completion*60;i++){
 const q=route(i/60)
 assert(!(q.inner&&q.outer))
 if(q.inner)assert.equal(q.pressure,101)
 if(q.outer)assert.equal(q.pressure,0)
 if(Math.abs(q.y+1.93)<.27)assert.equal(q.inner,1)
 if(Math.abs(q.y+3.39)<.27)assert.equal(q.outer,1)
 if(Math.abs(q.y+4.34)<.27)assert.equal(q.hatch,1)
 if(q.x<1.92)assert(Math.abs(q.tray+.2-q.y)<1e-6&&!q.outer)
 if(q.z<41.04)assert(q.x===0&&!q.hatch)
 if(q.fill){assert.equal(q.sample.z,16.5);assert.equal(q.sample.y,-5.04);assert(!q.robot.grip)}
}
assert.equal(route(completion).fill,1)
console.log('LC-01 freight: pressure, clearance, handoff, route and fill OK')
