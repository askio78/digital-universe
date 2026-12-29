import assert from 'node:assert/strict'
import {pressure} from './pressure.js'
import {prometheus} from './prometheus.js'
import {fittings} from './portTransit.js'
import {flagWindows} from './flagWindows.js'
import {flagRescue} from './flagRescue.js'
import {bayControl} from './zeusBays.js'
import {traffic} from './hangars.js'
import {readHull} from './holoSignals.js'
let n=0
const make=(rise=24)=>{
 const fit=fittings(rise),dc=pressure(fit,true),grid=prometheus()
 const devices={pressure:dc,grid,portOps:{s:{fit}},flag:flagRescue(dc,{}),cores:bayControl(dc,grid),windows:flagWindows(dc),boat:{desk:traffic()}}
 return {dc,devices,grid,read:()=>readHull(devices).alerts}
}
for(const rise of [18,24,30])for(const kind of ['fire','leak','isolate']){
 const {dc,devices,read}=make(rise)
 assert.deepEqual(read(),[])
 for(const z of dc.zones){
  const q=make(rise)
  assert(q.dc.isolate(z.id,kind))
  const event=q.read().find(a=>a.id===z.id)
  assert(event.at.length===3&&event.at.every(Number.isFinite))
  assert.equal(event.level,kind==='isolate'?'isolated':'critical')
  q.dc.advance(4)
  const before=JSON.stringify(q.dc.snapshot())
  const v=q.read().find(a=>a.id===z.id)
  assert.equal(before,JSON.stringify(q.dc.snapshot()))
  assert(v.detail.includes(q.dc.state().p.toFixed(1)))
  if(z.id.startsWith('HL'))assert(v.at[2]>0)
  if(z.id.startsWith('HR'))assert(v.at[2]<0)
  if(z.stop)assert.deepEqual(v.at,q.devices.portOps.s.fit.sites[z.stop])
  n++
 }
}
const {dc,grid,devices:d,read}=make()
const w=d.windows,p={x:350,z:0,plane:'axis'}
function run(t){for(let i=0;i<20*t;i++){dc.advance(.05,p,true);w.advance(.05,true)}}
w.fault(0,'outer',p);w.fault(1,'both',p);w.fault(2,'probe',p);run(5)
assert(read().find(a=>a.id==='BR-P').at[2]>0)
assert(read().find(a=>a.id==='BR-S').at[2]<0)
assert.equal(read().find(a=>a.id==='BR-S').level,'unknown')
assert(read().some(a=>a.id==='BR'&&a.level==='critical'))
for(const i of [0,1,2])assert(w.service(i))
run(26);assert.equal(read().length,1)
assert(dc.repair(p));run(26)
assert(read()[0].title.includes('人工复通'))
assert(dc.unseal(p));run(2);assert(!read().length)
assert(grid.fault(0));assert(read().some(a=>a.id==='PM-0'));grid.fault(0)
grid.isolate('pilot');assert(read().some(a=>a.id==='feed-pilot'))
grid.isolate('pilot');assert(!read().length)
for(const id of ['HL','HR','HAD','L01'])assert(dc.fail(id))
assert.equal(read().filter(a=>a.id.startsWith('lift')).length,4)
d.boat.desk.fault(d.boat.desk.s.home,'门故障')
assert(read().some(a=>a.id==='HR-01'))
d.cores.front.control(1,'smoke')
assert(read().some(a=>a.id==='FA'))
d.cores.power.command(0,'fire')
assert(read().some(a=>a.id==='Z'&&a.level==='critical'))
console.log(n,'zone/fit/kind cases; real BR restoration, lifts, hangar, grid, core and fore signals OK')
