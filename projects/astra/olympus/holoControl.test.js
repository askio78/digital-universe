import {propulsion} from './propulsion.js'
import assert from 'node:assert/strict'
import {hologram,nearTable,centre} from './holoControl.js'
import {prometheus} from './prometheus.js'
import {pressure} from './pressure.js'
import {flagWindows} from './flagWindows.js'
import {fittings} from './portTransit.js'
import {demands,circuit,holoRating} from './powerSpec.js'
import {clearFloor,table} from './flagFloor.js'
const dc=pressure(fittings(24)),grid=prometheus(),watch={seconds:0},windows=flagWindows(dc)
const h=hologram({grid,pressure:dc,watch,windows})
assert.equal(h.watts(),120)
assert.equal(h.s.yaw,Math.PI/2);assert(!h.s.folded)
assert.equal(circuit(holoRating.branch).heat,1)
assert(Math.abs(demands({flagWatts:h.watts()}).life-demands().life-.00012)<1e-12)
assert(Math.abs(centre[1]-28.906)<1e-10)
for(const z of [-.96,.96]){
 assert(nearTable({plane:'bridge',x:centre[0],z})&&clearFloor(-z,table.v))
 assert(!nearTable({plane:'axis',x:centre[0],z}))
}
assert(!h.sample().active)
h.action('spin');watch.seconds+=2;h.sample();assert.equal(h.s.yaw,Math.PI/2+.7)
h.action('xray');assert(h.s.xray)
h.action('fold');assert(h.s.folded&&!h.s.spinning&&h.watts()===4)
windows.fault(0,'outer');dc.fail('HL')
const first=h.sample().active.id
h.action('next');assert.notEqual(h.sample().active.id,first)
windows.fault(1,'both')
assert.equal(h.sample().active.level,'critical')
assert(h.s.folded);grid.trip();assert(!h.sample().powered&&h.watts()===0)
h.action('home');h.action('fold');assert(!h.sample().powered)
assert.equal(h.s.yaw,Math.PI/2)
console.log('Physical approach, horizontal home, loss of power, folding, alarm priority and ship clock OK')

const motor=propulsion(),bench=prometheus(),live=hologram({grid:bench,motor,watch,windows,pressure:dc})
motor.report('P3 / 02')
const engines=()=>live.sample().alerts.filter(a=>a.engine)
assert.equal(engines().length,1)
assert.equal(engines()[0].engine,'P3 / 02')
assert.equal(engines()[0].at,null)
live.action('fold');bench.trip()
assert.equal(engines().length,1)
assert(motor.retest('P3 / 02',true))
assert.equal(engines().length,0)
assert(live.sample().alerts.length>0)
console.log('Power, bridge and propulsion signals remain independent OK')
