import assert from 'node:assert/strict'
import {stores} from './stores.js'
import {initial,encode,decode} from './water.js'
import {sortie} from './sortie.js'
import {prometheus} from './prometheus.js'

// Power cuts and repeated commands must not duplicate the legacy ten-kg J batch.
const elements={}
const flush=()=>new Promise(resolve=>setImmediate(resolve))
globalThis.document={getElementById:id=>elements[id]??={},createElement:()=>({})}
elements.stores={open:false}
elements.accounts={append(){},replaceChildren(){}}
let saved=encode({...initial(),ice:20,total:20}),writes=0
globalThis.localStorage={getItem:()=>saved,setItem:(_,s)=>{saved=s;writes++}}
const boat=sortie({x:307.5,y:28.5,z:-60.1})
const berth={depot:{stock(){}},bay:{update(){}}}
const grid=prometheus()
const m=stores({add(){}},boat,{slots:['TK-01','FR-02']},()=>{},()=>{},berth,{duty:()=>null},()=>true,()=>'',grid)
function step(n){
 while(n--){
  grid.advance(.1,{water:Number(!!m.batch())})
  m.utility(grid.powered('water') ? .1:0)
 }
}
elements.purify.onclick()
step(30)
const pending=m.batch().remaining
grid.trip();step(130)
assert.equal(writes,0)
elements.purify.onclick()
assert.equal(m.batch().remaining,pending)
grid.start();step(60)
assert.equal(writes,0)
step(71);await flush()
assert.equal(writes,1)
assert.deepEqual([decode(saved).ice,decode(saved).water],[10,10])
step(300);assert.equal(writes,1)
elements.use.onclick();step(42);await flush()
grid.isolate('water')
elements.reclaim.onclick();step(250);assert.equal(writes,2)
grid.isolate('water');step(81);await flush()
const q=decode(saved)
assert.deepEqual([q.ice,q.water,q.grey,q.loss,writes],[10,9,0,1,3])
delete globalThis.document
delete globalThis.localStorage
console.log('J batch · shed, staged pickup, no duplicate debit or reprocessing OK')
