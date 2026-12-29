import {pressure} from '../../olympus/pressure.js'
import {fittings} from '../../olympus/portTransit.js'
import {rnd,ranges} from './spec.js'
import assert from 'node:assert/strict'
export function blackout(){
 const unit=pressure(fittings(),true),person={x:92.62,z:1.01,plane:'bridge'}
 const br=unit.zones.find(a=>a.id==='BR'),gate=br.gates[0]
 assert.equal(br.volume,832)
 assert.deepEqual([rnd(gate.x-gate.length-79),rnd(gate.x-79),gate.width],[15.68,18.38,17.6])
 assert(unit.isolate('BR','leak',person))
 const curve=[101]
 for(let i=1;i<=Math.max(...Object.values(ranges))*20;i++){
  unit.advance(.05,person,false)
  const actual=unit.state('BR')
  if(i>=13)assert(!actual.gates[0].a&&!actual.gates[0].b)
  curve.push(rnd(actual.p))
  assert.equal(unit.s.rescued,0)
 }
 return curve
}
