import assert from 'node:assert/strict'
import {hadesTransit} from './hadesTransit.js'
import {lifts,upper,apron} from './hadesSpec.js'
import {pressure} from './pressure.js'
import {passages} from './passages.js'
const map=passages(),d=pressure(map.fit)
let tested=0
for(const x of lifts)for(const up of [false,true])for(const hand of [false,true]){
 for(let n=0;n<60;n++){
  const p={x,z:upper,y:0},a=hadesTransit(p,d),c=a.current()
  if(up){assert(a.ride());a.tick(6)}
  assert(a.ride());a.tick(n*.1)
  const at=[p.y,c.y,c.gate,c.trip.t]
  a.feed(false)
  assert(!a.driveDemand()&&a.jam()&&!a.recover())
  a.tick(22);a.feed(true);a.tick(5)
  assert.deepEqual([p.y,c.y,c.gate,c.trip.t],at)
  d.s.id='G01';assert(!a.recover(hand));d.s.id=''
  if(hand)a.feed(false)
  assert(a.recover(hand))
  let last=p.y
  for(let i=0;i<1210&&c.trip;i++){
   a.tick(.1)
   assert(Math.abs(p.y-last)<(hand?.01501:.30001))
   if(c.y>apron&&c.y<0)assert.equal(c.gate,0)
   last=p.y
  }
  assert(!c.trip&&c.gate===1&&p.y===(up?0:apron))
  tested++
 }
}
const hx=hadesTransit({x:100,y:0,z:0},d)
assert(hx.request(1,-9,'G07')&&!hx.request(1,0,'G08'))
hx.isolate(true);hx.tick(8);assert(hx.jam()&&!hx.driveDemand())
assert(hx.recover(true));hx.tick(120)
assert.equal(hx.cars[1].y,-9)
console.log('PASS',tested,'power interruptions, brake / hand gear / rearm, ownership')
