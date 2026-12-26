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
