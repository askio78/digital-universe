import assert from 'node:assert/strict'
import {airlock} from './eva.js'
import {sortie} from './sortie.js'
import {journal} from './inventoryJournal.js'
for(const dz of [1,-1]){
 const p={x:161,y:0,z:24*dz}
 let heat=true
 const air=airlock(p,()=>0,()=>heat)
 const run=n=>{for(let i=0;i<n;i++)air.cycle(.1)}
 air.action();run(12);air.walk(0,6*dz)
 air.action();run(60)
 assert.equal(air.s.mode,'entry')
 air.walk(0,10*dz);assert.ok(!air.outside())
 heat=false;air.action();assert.ok(air.exposed())
 run(52);assert.equal(air.s.mode,'vacuum')
 assert.ok(air.exposed())
 heat=true;air.action();run(55)
 assert.equal(air.s.pressure,101);assert.equal(air.s.mode,'entry')
 assert.ok(!air.exposed())
 air.walk(0,-p.z)
 assert.ok(Math.abs(p.z)<1)
}
for(const d of [-1,1]){
 const person={x:316-d*7,y:0,z:0},boat=sortie(person)
 for(let i=0;i<32;i++)boat.walk(.45*d,0)
 assert.ok(Math.abs(person.x-(316+d*7.4))<.001)
}
const mock={value:'v1',getItem(){return this.value},setItem(k,v){this.value=v}}
const queue=[]
const lock={request:(name,opts,cb)=>new Promise(resolve=>queue.push(()=>{cb();resolve()}))}
let warnings=[]
const open=()=>journal(raw=>assert.equal(raw,'v1'),t=>warnings.push(t),()=>mock,lock)
const a=open(),b=open()
a.write('v2');b.write('stale');a.write('v3')
queue.shift()();queue.shift()()
assert.equal(mock.value,'v3');assert.equal(warnings.length,1)
assert.ok(!b.available());assert.ok(!b.write('v4'))
assert.equal(mock.value,'v3')
mock.value=null
assert.ok(!a.check());assert.ok(!a.write('no-overwrite'))
assert.equal(mock.value,null)
const off=journal(()=>{},()=>{},()=>{throw Error('permission')},null)
assert.ok(!off.write('no data'))
console.log('Axial crossing, EVA interlocks, conflict guard and offline export OK')
