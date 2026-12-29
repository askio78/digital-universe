// Exercise the retained BR simulation in disposable objects. No access to a game session.
import {pressure,cleanAir} from '../../olympus/pressure.js'
import {gatePoint,gateTolerance,cabinKPa} from '../../olympus/pressureSpec.js'
import {clipMotion} from '../../olympus/pressureBoundary.js'
import {fittings} from '../../olympus/portTransit.js'
import {X} from '../../olympus/lift.js'
import assert from 'node:assert/strict'
import {eye} from '../flagship-208/design.js'
const rnd=n=>+n.toFixed(4)
export function probe(){
 const create=()=>pressure(fittings(),true),dc=create()
 const [x,,z]=eye('D','capt'),start={x:79+z,z:-x,plane:'bridge'}
 const desc=dc.zones.find(r=>r.id==='BR'),g=desc.gates[0]
 const pos=q=>{const [x,y,z]=gatePoint(g,q);return {x,z,plane:g.plane}}
 assert.equal(g.length,2.7);assert.equal(cabinKPa,101)
 const thresholds=[-.55,0,g.length/2,g.length,g.length+.55].map(q=>create().isolate('BR','leak',pos(q)))
 assert(thresholds.every(a=>!a))
 function trace(lost){
  const p={...start},a=create()
  assert(a.isolate('BR','leak',p))
  const state=a.state('BR'),airlock=state.gates[0],rows=[]
  let first=null,extract=null,interlock=true,others=true,balance=0
  for(let i=0;i<=400;i++){
   const t=i*.05
   if(i>0){
    a.advance(.05,p,!lost)
    if(!lost&&t>4&&p.x<98.14){
     const d=clipMotion(a,p,.075,0)
     p.x+=d.dx;p.z+=d.dz
    }
   }
   for(const area of a.zones)if(area.id!=='BR'){
    const r=a.state(area.id)
    others&&=r.phase==='normal'&&cleanAir(r.p,r.frac,r.smoke)
   }
   balance=Math.max(balance,Math.abs(a.balance()))
   if(!airlock.a&&!airlock.b&&first==null)first=rnd(t)
   if(first!=null&&airlock.a&&airlock.b)interlock=false
   if(extract==null&&!a.s.masked&&a.s.rescued)extract=rnd(t)
   if(!(i%2))rows.push([rnd(t),rnd(state.p),rnd(airlock.a),rnd(airlock.b),rnd(airlock.pressure),rnd(p.x),airlock.mode,!!a.s.masked,a.s.rescued])
  }
  const rc=!!a.unseal(p)
  return {first,extract,interlock,others,balance:rnd(balance),earlyRelease:rc,end:rows.at(-1),rows}
 }
 const live=trace(false),unpowered=trace(true)
 const repair=create(),pt={...start}
 assert(repair.isolate('BR','leak',pt))
 const secondBlocked=!repair.isolate('AX','leak',pt)
 const same=repair.state('BR')
 repair.advance(2,pt)
 const occupiedBlocked=!repair.repair(pt)
 return {P:cabinKPa,volume:desc.volume,gate:[rnd(g.x-g.length),g.x],innerZ:rnd(g.x-g.length-79),outerZ:rnd(g.x-79),span:g.width,tolerance:gateTolerance,
  otherZones:dc.zones.length-1,booth:rnd(g.length*2.7*g.width),thresholds,secondBlocked,occupiedBlocked,failed:unpowered.end,offRows:unpowered.rows,blackoutSeal:unpowered.first,
  blackedOutExit:unpowered.extract,gateToCommand:rnd(g.x-g.length-start.x),exit:desc.exit,commonX:X,phase:same.phase,
  columns:['t','BRkPa','safeDoor','damageDoor','lockKPa','onePersonX','cycle','masked','rescued'],...live}
}
