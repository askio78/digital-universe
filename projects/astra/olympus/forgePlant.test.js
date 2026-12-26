import assert from 'node:assert/strict'
import {forgePlant} from './forgePlant.js'
import {inspectionRun} from './maintenance.js'
import {prometheus} from './prometheus.js'
import {sample,assay,capture,insert,issue} from './oreLedger.js'
import {initial,encode,decode} from './water.js'
import {ledger} from './forgeLedger.js'
const state=initial(),b=sample('ORE-LIVE-47','HR-01')
capture(state,b);insert(state,assay(b));issue(state,'metal')
const saved=encode(state),grid=prometheus(),pressure={s:{}},repair=inspectionRun()
let raw=saved,x='room1',stale=false
const live={state,unchanged(){if(stale)throw Error()},saving:()=>false,saved:()=>true,write(){raw=encode(state);decode(raw);return true}}
const make=()=>forgePlant({live,grid,pressure,repair,station:()=>x})
let f=make()
function tick(t){
 for(let k=0;k<Math.round(t*10);k++){
  grid.advance(.1,{rings:2,line:1,forge:f.load(),repair:repair.active})
  f.advance(.1)
  const ship=grid.snapshot()
  assert(Math.abs(ship.balanceMJ)<1e-6)
  const line=ship.feeds.find(g=>g.id==='line');assert.equal(line.request,line.actual)
 }
}
function next(k,seconds=0){
 const q=f.snapshot();assert.equal(q.k,k)
 x=q.where
 assert(f.act(),f.snapshot().notice);tick(seconds)
}
for(const reason of ['upstream','missing']){
 f.use(true,true);f.inject(reason);assert(f.act(true));tick(32)
 assert(!f.act());assert.equal(f.snapshot().stock.draw,0)
}
f.use(true,true);assert(f.act(true));tick(175);assert.equal(f.snapshot().k,'done');assert.equal(raw,saved)
assert(f.use(false));assert(repair.start());assert(!f.act());repair.tick(32);assert(f.act())
assert(!repair.start());tick(31);assert(!f.act());next('zero');next('issue');assert(live.forgeCargo)
assert(!f.act())
live.state=Object.assign(state,decode(raw));f=make()
assert.equal(f.snapshot().j.hold,'restart')
x='LC-01';assert(f.reclaim());assert(!f.reclaim());assert(f.verify());tick(8);x='forgeMill';assert(f.resume())
next('deliver',5);assert(!live.forgeCargo)
assert.equal(f.load(),.88)
x='room1';tick(21);next('release',6)
const time=f.snapshot().t;grid.isolate('shop');tick(4);assert.equal(f.snapshot().t,time)
assert(!f.verify());grid.isolate('shop');tick(.5);assert(f.verify());tick(7);assert(!f.resume());tick(1)
x=f.snapshot().where;assert(f.resume());tick(18);next('watch',10);const frozen=f.snapshot().pose
assert.equal(frozen.grip,1)
pressure.s.id='M02';tick(2);assert.deepEqual(f.snapshot().pose,frozen)
assert(!f.resume());pressure.s.id='';assert(f.verify());tick(8);assert(f.resume())
tick(21);next('torque',23);next('reset',31);next('receipt');assert(!f.act())
assert.equal(ledger(decode(raw)).old,12);assert.equal(ledger(state).left,106);assert(repair.start())
assert.equal(decode(saved).forge,undefined)
const original=raw
Object.assign(state,decode(saved));delete state.forge
f=make();repair.tick(32);assert(f.act());stale=true;tick(1)
assert.equal(f.snapshot().j.hold,'conflict')
assert(decode(original).forge.returned)
console.log('PASS V6, same lot, scan, interlocks, B1, fault, reload and duplicate prevention')
