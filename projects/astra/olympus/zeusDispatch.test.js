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

import {relief} from './zeusRelief.js'
import {supervisor} from './athena.js'
// Exercise the handback controller itself, including stale or repeated calls.
for(const i of [0,1]){
 const g=prometheus(),dc={s:{revision:0},busy:()=>false},c=dc.cores=bayControl(dc,g),b=c.bays[i]
 let pos={plane:'axis',x:b.x,z:b.d*6.5}
 const dev={...d,cores:c,grid:g,pressure:dc,position:()=>pos,inside:()=>true,
  gaia:{s:{stores:{water:432}}},mission:{live:{state:initial(),saving:()=>false}},watch:{...d.watch,seconds:0}}
 const observer=supervisor(dev),cmd=commandWatch(dev,observer),handle=relief(dev,cmd)
 const tick=t=>{dev.watch.seconds+=t;g.advance(t,c.demand());c.advance(t,pos);cmd.advance(t)}
 tick(1)
 const run=handle.run
 assert.ok(run('take')&&run('inspect')&&handle.mayReturn(),handle.blocker())
 assert.ok(run('seal',b.id+'2')&&run('seal',b.id+'1'))
 tick(1);assert.match(observer.s.alarm,/待援/);assert.ok(!cmd.issue('scan'))
 tick(1799);assert.equal(b.air,0)
 assert.ok(run('seal',b.id+'1')&&run('seal',b.id+'2'))
 tick(1)
 assert.ok(run('take')&&run('inspect')&&run('ack'))
 assert.ok(!handle.mayReturn()&&!run('return')&&cmd.s.manual)
 assert.match(cmd.s.note,/余氧耗尽/);assert.equal(b.cleared,0)
 pos={plane:'axis',x:b.x,z:0}
 tick(1)
 assert.equal(b.cleared,1);assert.ok(!run('return'))
 assert.ok(run('inspect'))
 b.cell=.096
 assert.ok(!run('return')&&cmd.s.manual)
 b.cell=b.battery*.8
 assert.ok(run('inspect')&&run('seal',b.id+'1')&&run('seal',b.id+'1'))
 assert.ok(!run('return'))
 assert.ok(run('inspect')&&run('lost')&&run('lost'))
 assert.ok(!run('return'))
 assert.ok(run('inspect')&&run('return'),handle.blocker())
 assert.ok(!cmd.s.manual&&!cmd.s.check&&!run('return'))
 assert.equal(cmd.s.log.filter(r=>r.msg.includes('舰长已交回')).length,1)
}
console.log('PASS both bays: no release until safe exit, current inventory and sufficient standby')
