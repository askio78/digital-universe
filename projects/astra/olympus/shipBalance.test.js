import test from 'node:test'
import assert from 'node:assert/strict'
import {balanceCase,massProperties,distribute,survey,trialBook} from './shipBalance.js'
const jets=[0,1,2].map(i=>({y:26*Math.cos(i*2*Math.PI/3),z:26*Math.sin(i*2*Math.PI/3)}))
const K=[{id:'TK-01',at:[268,17,0],t:38},{id:'FR-02',at:[364,17,0],t:64}]
test('Whole ship moments and tensor with known analytical solutions',()=>{
 const row={id:'load',at:[12,7,-1],t:2,size:[2,3,4]}
 const a=massProperties([row])
 assert.deepEqual(a.cg,row.at)
 assert(Math.abs(a.tensor[0]-2*25/12)<1e-8&&Math.abs(a.tensor[1]-40/12)<1e-8)
 assert(a.tensor.slice(3).every(n=>!n))
 assert.throws(()=>massProperties([row,row]))
 assert.throws(()=>balanceCase({jets},{...trialBook,ring:NaN}))
 assert.throws(()=>distribute([jets[1],jets[1],jets[0]],row.at,100))
 assert(!distribute(jets,[0,100,0],10).feasible)
})
test('192 cases × paired mounts and asymmetric loads, no credit from uninstalled positions',()=>{
 const all=survey(jets,K)
 assert.equal(all.length,192)
 for(const f of all){
  assert(f.total>0&&f.tensor.slice(0,3).every(n=>n>0)&&!f.certified)
  const w=f.forces
  assert(Math.abs(w.shares.reduce((n,x)=>n+x,0)-1)<1e-12&&w.residual<1e-6)
  assert(f.cg.every(Number.isFinite))
 }
 const calc=props=>balanceCase({jets,...props})
 const left=calc({bays:1}),right=calc({bays:2})
 assert(left.cg[2]>right.cg[2])
 assert(Math.abs(calc({k1:K}).total-calc({}).total-102)<1e-6)
 assert(calc({rise:30}).cg[1]>calc({rise:18}).cg[1])
 assert.equal(calc({mask:0}).total,calc({mask:7}).total-1850)
 console.log('PASS 192 scenarios',Math.min(...all.map(q=>q.forces.headroom)))
})
