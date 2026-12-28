import test from 'node:test'
import assert from 'node:assert/strict'
import {fore,hardware,structuralProof,conduit} from './foreStructure.js'
import {loadCase} from './zeusBays.js'
test('Two short independent supports, continuous axial lane and replaceable equipment',()=>{
 const v=structuralProof()
 assert.ok(v.safe&&v.peak<1&&v.loads.length===7)
 assert.ok(v.gap.frame>.08&&v.gap.axial>.13&&v.gap.drawer>=.5)
 assert.equal(structuralProof({pads:3}).safe,false)
 for(const q of [{g:10},{pressure:130},{extra:5},{stroke:1.2}])assert.ok(!structuralProof(q).safe)
 for(const q of [{extra:-1},{pressure:NaN},{pads:0}])assert.throws(()=>structuralProof(q))
 const rows=hardware()
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
 assert.ok(Math.abs(rows.reduce((s,r)=>s+r.t,0)-loadCase().mass-v.added)<1e-8)
 assert.deepEqual(fore.map(h=>+conduit(h).reduce((s,q)=>s+q.m,0).toFixed(2)),[74.05,98.05])
 assert.deepEqual(fore.map(h=>h.xr),[110.5,153.5])
 assert.ok(fore.every(h=>h.wire.every(q=>q[2]*h.d>=5)))
 console.log('Added t',v.added,'peak ratio',v.peak)
})
test('K1 uses the socket +Y rather than a passenger position, unknown mass blocks the ledger',async()=>{
 const {mounted}=await import('./foreStructure.js')
 const ports=[268,364,268,364].map((x,i)=>({id:i,at:{toArray:()=>[x,i<2?17:-17,0]}}))
 const slots=['TK-01','FR-02',null,null]
 const list=mounted(slots,ports,[{id:'TK-01',mass:38,type:'K1'},{id:'FR-02',mass:64,type:'K1'}])
 assert.deepEqual(list.map(v=>v.at),[[268,17,0],[364,17,0]])
 assert.equal(list.reduce((a,b)=>a+b.t,0),102)
 assert.throws(()=>mounted(slots,ports,[]))
})
