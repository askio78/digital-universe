// Isolated copies of installed controllers. No ship saves or control bus.
import assert from 'node:assert/strict'
import {passages} from '../../olympus/passages.js'
import {pathsTo,itinerary} from '../../olympus/pathfinder.js'
import {pressure,phaseNames} from '../../olympus/pressure.js'
import {apron,lifts,upper,floor,lockLevels} from '../../olympus/hadesSpec.js'
import {hadesTransit} from '../../olympus/hadesTransit.js'
import {drill05} from '../../olympus/bypassPlant.js'
import {traffic05} from '../../olympus/bypassTraffic.js'
import {route05} from '../../olympus/bypassRoute.js'
import {edgeOpen} from '../../olympus/pressureBoundary.js'
import {van,limits} from '../../olympus/bypassLimits.js'
export const chart=passages(undefined,undefined,true,true,true)
export const node=k=>chart.nodes.get(k)
const xyz=n=>[n.x,n.plane==='hades'?apron:0,n.z]
export const snap=n=>+n.toFixed(5)
const path=(dc,a,b)=>{
 const start=node(a),p=pathsTo(chart,b,dc)
 if(!p.costs.has(start))return null
 const nodes=[start,...itinerary(p,start).map(l=>l.to)]
 return {ids:nodes.map(n=>n.id),points:nodes.map(xyz)}
}
const air=()=>pressure(chart.fit,true)
const occupant=(i,y=0)=>({x:lifts[i],z:upper,y,plane:y?'hades':'axis'})
function elevators(dc){
 return lifts.map((x,i)=>{
  const probe=hadesTransit(occupant(i),dc)
  return !probe.reason(probe.cars[i])&&probe.ride()
 })
}
function drive(){
 const dc=air(),c=hadesTransit(occupant(0),dc)
 assert(c.ride())
 const profile=[]
 for(let i=0;i<=120;i++){
  if(i)c.tick(.05)
  profile.push([snap(c.cars[0].y),snap(c.cars[0].gate)])
 }
 return profile
}
function handback(){
 const dc=air(),safe=node('shelter'),origin=node('had1')
 assert(dc.isolate('G01','leak',origin))
 assert.equal(dc.exit(origin),'shelter')
 assert.equal(path(dc,'had1','dc1'),null)
 assert.deepEqual(elevators(dc),[false,false])
 dc.advance(32,origin)
 assert(!dc.repair(origin))
 dc.advance(28,safe,false)
 assert(!dc.repair(safe))
 dc.advance(1,safe,true)
 assert(dc.repair(safe))
 const rec=[],time=()=>snap(dc.s.time-61)
 let ready
 for(let n=0;n<420;n++){
  const zone=dc.state('G01'),res=dc.s.shelter
  if(!dc.s.id)break
  const phase=zone.phase
  rec.push({t:time(),phase,label:phaseNames[phase],p:snap(zone.p),air:snap(res.air),battery:snap(res.battery)})
  if(phase==='ready'){
   ready??=time()
   assert(!dc.unseal(origin))
   if(time()>=ready+4)assert(dc.unseal(safe))
  }else if(phase!=='opening')assert(!dc.unseal(safe))
  dc.advance(.1,safe)
 }
 assert(ready&&dc.s.id===''&&dc.s.cycles===1)
 assert.deepEqual(elevators(dc),[true,true])
 return {rec,ready,open:time(),phases:[...new Set(rec.map(x=>x.phase))]}
}
function coupling(){
 // Real command while a 05 responder occupies G01, then the existing
 // traffic stop + two HX controllers, both directions and the AX fallback.
 const live=drill05(chart,'fault'),trace=[]
 let blocked=false,refused=false
 for(let n=0;n<3000;n++){
  live.tick(.1)
  if(live.s.stop)throw Error(live.s.stop)
  if(live.actors().length!==2)continue
  const pair=live.actors().map(a=>live.crew.location(a))
  if(!pair.every(p=>p.plane==='axis'&&p.z<-18.45))continue
  if(pair[0].x>331)break
  if(pair[0].x<313.001)continue
  trace.push(pair.map(p=>[snap(p.x),0,snap(p.z)]))
  if(!blocked&&pair[0].x>=316){
   blocked=!live.control.change(true)&&!live.control.locked
   refused=!!live.control.block('G01')
  }
 }
 assert(blocked&&refused&&trace.length>40)
 const dc=air(),people=[]
 const ctl=traffic05({dc,crew:{list:[]},way:{},travellers:()=>people,active:()=>false,frozen:()=>false})
 dc.bypass=ctl
 assert.deepEqual(elevators(dc),[true,true])
 people.push({plane:'axis',x:313,z:-4.6})
 assert(!ctl.change(true));people.pop()
 assert(ctl.change(true))
 const closed=elevators(dc)
 assert.deepEqual(closed,[false,false])
 for(const id of ['HX-A','HX-B']){
  const a=node(id+'-top'),b=node(id+'-base')
  assert(!edgeOpen(dc,a,b,'hades')&&!edgeOpen(dc,b,a,'hades'))
  assert.equal(path(dc,'shelter',id),null)
 }
 assert(!dc.s.shelter.active&&!dc.s.id)
 dc.s.powered=false
 assert(!ctl.change(false))
 dc.s.powered=true
 assert(dc.isolate('G01','leak',node('had1')))
 assert(!ctl.change(false))
 const alternate=drill05(chart,'dual')
 assert(alternate.s.route.refuge&&alternate.control.locked)
 assert.deepEqual(elevators(alternate.dc),[false,false])
 const a=air(),gate=traffic05({dc:a,crew:{list:[]},way:{},travellers:()=>[],active:()=>false})
 a.bypass=gate
 assert(gate.change(true)&&gate.change(false))
 assert.deepEqual(elevators(a),[true,true])
 const free=route05(chart,a)
 assert.equal(free.length,216)
 return {trace,routeNormal:free.length,routeFault:live.s.route.length,refuge:alternate.s.route.length,
  occupiedRefused:blocked,pressureRefused:refused,thresholdRefused:true,closed,axDualHold:true,
  powerReleaseRefused:true,isolatedReleaseRefused:true,manualClear:true}
}
export function capture(){
 const dc=air(),normal=path(dc,'HX-A','had1')
 assert(dc.fail('HAD'))
 const single=path(dc,'HX-A','had1')
 assert.deepEqual(elevators(dc),[false,true])
 assert(single.ids.includes('HX-B-base'))
 const g=air()
 assert(g.isolate('G01','leak',node('had1')))
 const flee=['hadShift','had2','hadService','had1'].map(id=>path(g,id,'shelter'))
 assert(flee.every(Boolean))
 const dc2=air()
 assert(dc2.fail('HAD'))
 const back=path(dc2,'shelter','HX-B')
 const {air:seconds,battery}=g.s.shelter
 const low=air()
 low.s.shelter.air=599
 assert(!low.isolate('G01','leak',node('had1')))
 const leak=[]
 for(let j=0;j<=360;j++){
  leak.push(snap(g.state('G01').p))
  g.advance(.1,node('shelter'))
 }
 g.advance(1801,node('shelter'))
 assert(g.s.shelter.expired&&!g.s.shelter.beacon&&g.s.overdue===1)
 return {leak,normal,single,flee,back,profile:drive(),coupling:coupling(),rescue:handback(),seconds,battery,
  apron,upper,lifts,floor,lockLevels,cartWidth:van.half*2,limits,nodes:chart.nodes.size}
}
