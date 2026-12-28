import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {endurance,stocks,consume} from './gaiaHome.js'
import {annex,clearDeck} from './habitat.js'
import {pathsTo,itinerary} from './pathfinder.js'
const m=passages(undefined,undefined,true)
assert.equal(m.places.length,126)
for(const r of annex){
 assert(clearDeck(r.x,r.side*3.1))
 assert(!clearDeck(r.x-.9,r.side*5))
 assert(itinerary(pathsTo(m,'dc2'),m.nodes.get('room'+r.id)).some(p=>p.kind==='ring'))
}
for(const n of [5,8,13]){
 const a=endurance(m,n)
 assert(a.pass,a.fail.join(' '))
 assert(a.sleep.every(x=>x===201600)&&a.rides.every(x=>x>=14))
 assert(Math.abs(a.stores.water+a.stores.gross-a.stores.returned-432)<1e-5)
 assert.equal(a.stores.plant.harvest,0)
 console.log(n,'PASS',a.days.at(-1).map(u=>+u.toFixed(3)),a.relays)
}
assert(!endurance(m,13,.6).pass)
const q=stocks()
assert(consume(q,13,86400));assert.equal(q.water,276);assert.equal(q.returned,0)
assert(consume(q,13,8*86400));assert(Math.abs(q.water-26.4)<.001)
assert(Math.abs(q.capacity-9.54)<.001)
console.log('PASS 24 h delay, 9 days, degraded water refused')

import {crewWatch} from './gaiaCrew.js'
import {gaiaHome} from './gaiaHome.js'
import {ants} from './gaiaAnts.js'
import {pressure} from './pressure.js'
let raw
const storage={getItem:()=>raw,setItem:(k,s)=>{raw=s}}
function fresh(){
 const dc=pressure(m.fit,true),crew=crewWatch(()=>m,dc)
 crew.add(5,true)
 const home=gaiaHome({chart:()=>m,dc,crew,ants:ants(crew),grid:{main:()=>true,powered:()=>true},escape:{state:{span:true}}})
 return {crew,home}
}
const a=fresh(),b=fresh()
a.home.advance(76.8)
assert(!a.home.admit())
assert.match(a.home.handover(false,storage),/已保存/)
assert.match(b.home.handover(true,storage),/已接班/)
assert.equal(b.home.s.seconds,76.8)
assert.equal(a.home.s.stores.water,b.home.s.stores.water)
raw=raw.replace('"oxygen":','"oxygen":999,"wrong":')
assert.match(fresh().home.handover(true,storage),/校验失败/)
assert.equal(b.home.s.stores.oxygen,a.home.s.stores.oxygen)
console.log('PASS signed-out roster and conserved supplies, malformed stock refused')

const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' ≠ '+y)
const rates={water:12,oxygen:.84,food:.72,capacity:.38}
function conserved(s){
 near(s.water+s.gross-s.returned,432)
 near(s.used+s.returned+s.due+s.delay.reduce((a,b)=>a+b,0),s.gross)
 near(s.capacity+s.solid,54)
}
// The 175 h reproduction, with three different frame partitions.
for(const step of [3600,60,301]){
 const z=stocks()
 for(let t=0;t<175*3600;t+=step)consume(z,5,Math.min(step,175*3600-t),.8,false)
 assert.equal(z.hour,175);near(z.clock,0)
 near(z.water,0);near(z.shortage.water,5.5);near(z.oxygen,112-.84*5*175/24)
 near(z.food,96-.72*5*175/24);near(z.solid,.38*5*175/24)
 assert.deepEqual(z.missing,['water']);conserved(z)
 const old=z.shortage.water
 consume(z,5,3600,.8,true)
 near(z.shortage.water-old,.5);near(z.returned,2);conserved(z)
}
for(const [k,rate] of Object.entries(rates)){
 const z=stocks(),initial=stocks()
 z[k]=0
 assert.ok(!consume(z,5,3600,.8,false))
 near(z.shortage[k],5*rate/24)
 assert.deepEqual(z.missing,[k])
 for(const j of Object.keys(rates))if(k!==j)near(z[j],initial[j]-5*rates[j]/24)
 z[k]=10
 assert.ok(consume(z,5,3600,.8,false));assert.ok(!z.blocked)
 near(z[k],10-5*rate/24);near(z.shortage[k],5*rate/24)
}
const interrupted=stocks()
consume(interrupted,5,86400)
consume(interrupted,5,3599,.8,false)
const due=interrupted.due
consume(interrupted,5,1,.8,true)
assert.ok(due>=1.99&&interrupted.returned<=2/3600+1e-7)
conserved(interrupted)
const oldFile=JSON.parse(JSON.stringify(a.home.s.stores))
delete oldFile.shortage;delete oldFile.missing
assert.match(a.home.handover(false,storage),/已保存/)
const oldRecord=JSON.parse(raw)
oldRecord.stores=oldFile;raw=JSON.stringify(oldRecord)
const oldHome=fresh().home
assert.match(oldHome.handover(true,storage),/已接班/)
oldHome.advance(1);assert.equal(oldHome.s.stores.shortage.water,0)
oldRecord.stores.shortage={water:-100,oxygen:0,food:0,capacity:0}
oldRecord.stores.missing=[];raw=JSON.stringify(oldRecord)
assert.match(fresh().home.handover(true,storage),/校验失败/)
console.log('PASS independent deficits, no back-billing, 175 h time, capped returns, older V1 and corrupt records')

import {prometheus} from './prometheus.js'
{
 const grid=prometheus(),dc=pressure(m.fit,true),crew=crewWatch(()=>m,dc)
 crew.add(5,true);grid.advance(.1)
 const fleet=ants(crew)
 const h=gaiaHome({chart:()=>m,crew,dc,ants:fleet,grid,escape:{state:{span:true}}})
 assert.ok(h.trial())
 grid.isolate('water')
 assert.ok(!h.admit()&&!h.trial());assert.match(h.s.reason,/水务/)
 assert.equal(h.s.trial,null);assert.equal(crew.list.length,4)
 grid.isolate('water');grid.advance(.1);assert.ok(!h.admit())
 assert.ok(h.trial())
 grid.isolate('water');grid.isolate('water')
 assert.ok(!h.admit(),'power cycle between clicks invalidates old permit')
 assert.ok(h.trial());h.advance(.1);assert.ok(h.admit())
 assert.equal(crew.list.length,7);assert.equal(fleet.s.batch,1)
 assert.ok(h.trial());grid.isolate('water');h.advance(2)
 assert.equal(h.s.trial,null);assert.ok(!h.admit())
 grid.isolate('water');grid.advance(.2);h.advance(.2)
 h.s.rate=.6;h.trial();assert.ok(!h.admit())
 h.s.rate=.8;assert.ok(h.trial())
 const water=h.s.stores.water
 h.s.stores.water=1
 assert.ok(!h.admit());assert.equal(crew.list.length,7)
 h.s.stores.water=water;assert.ok(!h.admit())
 assert.ok(h.trial()&&h.admit());assert.equal(crew.list.length,12)
 assert.equal(fleet.s.batch,2);assert.ok(!h.admit())
 console.log('PASS failed water at both gates, old approvals, 60%, live shortage, 5 → 8 → 13')
}
