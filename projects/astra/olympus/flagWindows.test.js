import assert from 'node:assert/strict'
import {flagWindows} from './flagWindows.js'
import {pressure} from './pressure.js'
import {passages} from './passages.js'
const graph=passages(),dc=pressure(graph.fit),w=flagWindows(dc)
const p=graph.nodes.get('ax100')
function run(t,power=true){for(let i=0;i<t*20;i++){dc.advance(.05,p,power);w.advance(.05,power)}}
assert.ok(w.fault(0,'outer',p)&&w.fault(1,'inner',p)&&w.fault(2,'probe',p))
run(5,false)
assert.deepEqual(w.snapshot().travel,[0,0,0])
run(5)
assert.deepEqual(w.snapshot().travel,[1,1,1])
assert.deepEqual(w.cells.map(c=>c.gap===null?null:Math.round(c.gap)),[0,101,null])
for(let j=0;j<3;j++){assert(!w.shield(j,false));assert(w.service(j))}
run(30,false)
assert.equal(w.cells[1].test,24)
run(26)
assert(w.cells.every(c=>c.kind==='sound'))
assert(w.shield(-1,false));run(5)
assert(w.fault(1,'both',p));run(12)
assert.ok(dc.state().p<60&&!dc.repair(p))
assert.equal(dc.s.id,'BR')
assert(w.service(1));run(26)
assert(dc.repair(p));run(26)
assert.ok(dc.unseal(p))
run(2)
assert.equal(dc.s.id,'')
for(const c of w.cells)assert.ok(Math.abs(c.initial+c.added-c.gas-c.lost)<1e-7)
console.log('Independent pressure layers, 18 shutters, proof hold and manual release OK')
