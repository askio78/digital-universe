import assert from 'node:assert/strict'
import {orePlant} from './orePlant.js'
import {capture,sample} from './oreLedger.js'
import {encode,decode,initial} from './water.js'
import {prometheus} from './prometheus.js'
import {balance} from './warehouse.js'
import {samplePlant} from './powerLink.js'
function scene(saved){
 let raw=saved,waiting=false,changed=false,writes=0
 const live={state:raw?decode(raw):initial(),unchanged:()=>{if(changed)throw Error('conflict')},
 write(){raw=encode(live.state);decode(raw);writes++;return true},saving:()=>waiting,saved:()=>true,refresh:()=>{}}
 const orders={state:{}},monitor={active:()=>false},grid=prometheus(),drive=[true,true],pressure={s:{}},rings=[{}, {rotation:{x:0}}]
 const m=orePlant({live,orders,monitor,grid,pressure,drive,rings,rail:{},wake(){},home:()=>'HR-01',canUnload:()=>true})
 const devices={repair:{},ore:m,drive,waterRoute:{},rail:{},boat:{car:{},s:{power:'断电'},desk:{s:{parked:true,workshops:[]}}},portOps:{s:{},sim:{queue:[]}},motor:{s:{phase:'待机'}},lift:{s:{}},way:{doors:[],bulk:[],open:[]},lookout:{s:{}},lock:{moving:()=>false,exposed:()=>false},climb:{motion:()=>false}}
 function advance(n){
  for(let i=0;i<n;i++){
   const v=samplePlant(devices)
   assert(Math.abs(v.cargo*1.55-m.load())<1e-6)
   grid.advance(.1,v)
   if(drive[1])rings[1].rotation.x-=.016
   m.advance(.1)
  }
 }
 return {live,m,drive,pressure,grid,advance,saved:()=>raw,busy(v){waiting=v},change(){changed=true},writes:()=>writes}
}
const a=scene(),b=a.m
assert(b.use(true))
assert(b.start('accept',true))
a.advance(10);assert(b.snapshot().load>0)
b.inject('seal');const fixed=b.snapshot().t;a.advance(50);assert.equal(b.snapshot().t,fixed)
assert.equal(b.snapshot().m.grip,true);assert(!b.verify());b.inject('');assert(!b.resume());assert(b.verify())
a.advance(83);assert(b.resume())
a.advance(2500);assert(b.start('metal'));a.advance(800)
assert(b.start('tail'));a.advance(800)
assert(b.start('filter'));a.advance(740)
assert.equal(b.snapshot().o.filter.id,'W06-E02-1')
assert(!b.start('filter'));assert.equal(b.snapshot().filters,0)
assert.equal(a.writes(),0)
assert(b.use(false))
capture(a.live.state,sample('ORE-CHECK','HR-01'))
assert(b.start('accept',true))
a.busy(true);a.advance(5);assert.equal(b.snapshot().t,0);a.busy(false);a.advance(130)
a.pressure.s.id='LC';a.advance(3)
assert.equal(b.snapshot().j.hold,'access')
a.pressure.s.id='';assert(b.verify());a.drive[1]=false;a.advance(100)
a.drive[1]=true;assert(!b.resume())
assert(b.verify());a.advance(82);assert(b.resume());a.advance(2300)
assert.equal(b.snapshot().o.stock,'ORE-CHECK-MR')
assert(b.start('metal'));a.advance(340)
const c=scene(a.saved()),p=c.m
assert.equal(p.snapshot().j.hold,'restart')
assert(!p.resume());assert(p.verify());c.advance(82);assert(p.resume());c.advance(500)
assert.equal(p.snapshot().o.metal.mass,122)
assert(p.start('tail'));c.grid.s.temperature=470;c.m.advance(.1)
assert.equal(p.snapshot().j.hold,'heat');assert.equal(p.load(),0)
c.advance(350);assert(p.verify());c.advance(90);assert(p.resume())
c.change();c.advance(45);assert.equal(p.snapshot().j.hold,'conflict')
const d=scene(c.saved())
assert(d.m.verify());d.advance(90);assert(d.m.resume());d.advance(800)
assert.deepEqual(balance(d.live.state.r02),[0,0,0])
assert.equal(d.m.snapshot().o.tail.mass,38)
assert(!d.m.start('tail')&&!d.m.start('accept'))
console.log('PASS EX-01 custody, persistence gate, rotation, isolation, conflict, thermal hold, recheck, dry E02 and replay')
