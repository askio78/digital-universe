import assert from 'node:assert/strict'
import {commandWatch} from './zeusDispatch.js'
import {prometheus} from './prometheus.js'
import {bayControl} from './zeusBays.js'
import {warehouseWatch} from './shipWatch.js'
import {initial} from './water.js'
const grid=prometheus(),rail={},warehouse=warehouseWatch(rail)
const pressure={s:{},busy:()=>false},cores=bayControl(pressure,grid)
const d={grid,rail,pressure,cores,mission:{live:{state:initial()}},crew:{list:[]},watch:{seconds:0,warehouse},
 monitor:{duty:()=>null},medical:{q:{},s:{},board:{s:{}}},ants:{s:{}}}
const z=commandWatch(d),q=z.s
function time(n){
 for(let i=0;i<n*4;i++){
  d.watch.seconds+=.25
  grid.advance(.25,cores.demand());cores.advance(.25);warehouse.step(.25);z.advance(.25)
 }
}
time(1)
assert.ok(z.issue('scan'))
assert.ok(!z.issue('scan'))
time(20)
assert.match(q.history[0].outcome.msg,/扫描完成/)
assert.ok(!z.issue('cool'))
assert.ok(z.authority('grant'))
assert.ok(z.issue('cool'))
assert.equal(q.grant.left,0)
assert.ok(!z.issue('reserve'))
const id=q.pending[0].id
assert.ok(!z.authority('approve',id-1))
assert.ok(z.authority('approve',id))
assert.ok(!z.authority('approve',id))
time(181)
assert.equal(q.active.length,0)
assert.equal(q.history.length,4)
assert.ok(z.authority('auto'))
time(1)
assert.equal(q.active[0].initiator,'ZEUS')
assert.ok(z.authority('lost'))
time(25)
assert.match(q.history[0].outcome.msg,/扫描完成/)
assert.ok(z.authority('lost'))
assert.ok(!z.issue('scan'))
assert.ok(z.authority('take'))
assert.ok(!z.issue('scan'))
assert.ok(!z.issue('control'))
assert.ok(!z.issue('depart'))
assert.equal(q.active.length,0)
