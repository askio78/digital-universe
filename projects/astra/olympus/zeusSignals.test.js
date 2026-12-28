import test from 'node:test'
import assert from 'node:assert/strict'
import {observe,fresh} from './zeusSignals.js'
import {initial} from './water.js'
test('32 independent sources, stale and missing are never an affirmative response',()=>{
 const state=initial()
 state.bLine={loads:[2]};state.recovered=[0,0,0,0,2]
 const before=JSON.stringify(state)
 const data=observe({mission:{live:{state}}},39)
 assert.equal(new Set(data.map(q=>q.id)).size,32)
 assert.match(data.find(q=>q.id==='B1').value,/2 kg/)
 assert.ok(fresh(data,'B1',41.9))
 for(const t of [38,42,NaN])assert.ok(!fresh(data,'B1',t))
 assert.ok(!fresh(data,'DC',39))
 assert.equal(JSON.stringify(state),before)
})
