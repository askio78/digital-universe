// Long-horizon thermal equilibrium, energy drift and relay cycling. This
// runs the same 100 ms plant solver as the ship, without a browser or saves.
import assert from 'node:assert/strict'
import {prometheus} from './prometheus.js'
import {ratings as R} from './powerSpec.js'

const g=prometheus(),s=g.s
const normal={rings:2}
const busy={...normal,lift:true,lock:true,recovery:true,doors:true,cargo:4,line:4,delivery:4,water:13,
 shops:2,repair:true,port:true,central:true,phase:'运行',output:100}
function check(){
 assert.ok(Math.abs(g.balance())<.005)
 assert.ok(s.ups>=0&&s.battery>=R.low*R.batteryMJ-1e-8&&s.fuel>=0&&s.auxFuel>=0)
 assert.ok(s.history.length<=121&&s.events.length<=16)
}
function day(request,online){
 for(let minute=0;minute<1440;minute++){
  g.advance(60,request)
  assert.equal(g.main(),online)
  assert.ok(s.temperature>=R.floorK-1e-8&&s.temperature<R.warnK)
  for(const id of ['life','crew','pump'])assert.ok(g.powered(id))
  assert.equal(g.powered('line'),!!online)
  check()
 }
}
day(normal,2)
const fuel=s.fuel
assert.ok(fuel<R.fuelMJ&&s.auxFuel===R.auxFuelMJ)
assert.ok(g.trip())
day(busy,0)
assert.ok(s.fuel===fuel&&s.auxFuel<R.auxFuelMJ)
for(let i=0;i<200;i++){
 assert.ok(g.start())
 g.advance(10,busy);assert.equal(g.main(),2)
 g.advance(10,normal)
 assert.ok(g.trip())
 g.advance(20,busy)
 check()
}
assert.ok(g.start())
g.advance(15,normal)
assert.equal(g.main(),2)
assert.equal(s.starts,201)
assert.equal(s.trips,201)
check()
console.log('24 h normal + 24 h E, 200 additional trips, returned to mains · balance',g.balance().toExponential(3),'MJ')
