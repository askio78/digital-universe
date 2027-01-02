// Seventeen approved missions, with the original 05–08 boundaries. A dry
// walking graph cannot certify a pressurised transfer, a seat or a signature.
// Exercise the real operators separately for those legs. No reviews import.
import assert from 'node:assert/strict'
import {pathsTo,itinerary,restriction} from '../pathfinder.js'
import {rescueWay} from '../escape.js'
import {fittings} from '../portTransit.js'
import {commissioned} from '../hangars.js'
import {riseOptions} from '../harbour.js'
import {exercise09} from '../inspection09.js'
import {balance} from '../warehouse.js'
import {passages} from '../passages.js'
import {pressure} from '../pressure.js'
import {bridgePractice} from '../bridgePractice.js'
import {evaPractice} from '../evaPractice.js'
import {exercise} from '../medicalPlant.js'
import {frontPractice} from '../frontPractice.js'
import {trial06} from '../liftDesk.js'
import {drill05} from '../bypassPlant.js'
import {drill08} from '../refugeDrill.js'
import {exercise11} from '../stockPractice.js'
import {exercise12} from '../servicePractice.js'
import {harbourPractice} from '../harbourPractice.js'
const map=passages(undefined,undefined,true,true,true)

const missions=[
 ['room1','brHolo','L01'],['bridge','dc1','X100'],['bridge','ax154','P'],['bridge','ax158','S'],
 ['ax316','engine','AX'],['O2','asBed','short'],['O2','dc1','both'],['had1','dc1','G01'],
 ['HL28.5shop','asBed','HL'],['HR-08','dc1','HR'],['room1','P01-out','airlock'],
 ['P01-out','S01-out','EVA'],['S01-out','rack4','S01'],['shopWater','B1','box'],
 ['pc-axis','ship0','dock'],['bridge','P3','hot'],['HL-01','asRx','R01']
]
let pairs=0
function run(m){
 const points=m.nodes
 for(const [from,to,caseId]of missions){
  const d=pressure(m.fit,true),src=points.get(from)
  const through=dc=>{
   const t=pathsTo(m,to,dc)
   if(!t.costs.has(src))return null
   const edges=itinerary(t,src)
   assert.equal(edges.at(-1).to.id,to)
   assert(!edges.some(e=>['KB1','KB2'].includes(e.to.id)))
   return {ids:edges.map(e=>e.to.id),kinds:edges.map(e=>e.kind),m:t.costs.get(src)}
  }
  const normal=through(d)
  assert.ok(normal&&normal.m>0)
  if(['P','S','X100'].includes(caseId)){assert(d.fail('L01')&&d.fail('L01B'))}
  if(['L01','HL','HR'].includes(caseId))assert(d.fail(caseId))
  if(['AX','G01'].includes(caseId))assert(d.isolate(caseId,'leak'))
  if(['short','both'].includes(caseId)){
   d.escape=rescueWay({x:201,y:0,z:0},d)
   assert(d.escape.configure(true,caseId==='short'))
  }
  const trial=through(d)
  if(['P','S','X100','both','G01'].includes(caseId)){
   assert.equal(trial,null)
   if(caseId==='G01')assert(pathsTo(m,'shelter',d).costs.has(src))
   pairs++;continue
  }
  assert.ok(trial)
  const {ids,kinds,m:metres}=trial
  if(caseId==='L01')assert(kinds.includes('rescue')&&!kinds.includes('lift'))
  if(caseId==='HL'||caseId==='HR')assert(ids.includes(caseId+'lift1')&&!ids.includes(caseId+'lift0'))
  if(caseId==='AX')assert(metres===259&&normal.m===216&&ids.includes('g313'))
  if(caseId==='short')assert(kinds.filter(k=>k==='cross').length===2&&kinds.includes('ring'))
  if(caseId==='box')assert(ids.includes('LC-01')&&ids.includes('ramp')&&kinds.every(k=>k==='walk'))
  if(caseId==='airlock')assert(ids.includes('P01-lock'))
  if(caseId==='S01')assert(ids.includes('S01-lock')&&kinds.includes('ring'))
  // The outside traverse and both pods are measured below. Never credit an
  // indoor return via X161 as a space walk.
  if(caseId==='EVA')assert(ids.includes('ax161'))
  if(caseId==='hot')assert(restriction('P3',{hot:()=>true,graph:m,pressure:d}))
  if(caseId==='dock')assert(kinds.filter(k=>k==='port').length===3)
  if(caseId==='R01')assert(kinds.includes('ring'))
  pairs++
 }
}
for(const rise of riseOptions)for(const bay of commissioned)run(passages(fittings(rise),bay,true,true,true))
assert.equal(pairs,48*17)

const pod=bridgePractice(map,'02','dual')
pod.tick(130)
assert(pod.f.lanes.every(l=>l.ticket.reason&&!l.receipts.length))
assert(!pod.resume()&&pod.restore()&&pod.resume())
pod.tick(200)
const arrivals=pod.f.lanes.flatMap(l=>l.receipts)
assert.deepEqual(arrivals.map(a=>[a.id,a.x,a.by]),[['舰长',154,'G04'],['G05',158,'G08']])
assert(arrivals.every(a=>a.depart<a.arrived&&a.arrived<a.received&&a.received<a.time))
const b=drill05(map,'fault',false)
b.tick(1000);assert.equal(b.s.route.length,259);assert(b.s.arrived&&b.s.delivery&&!b.active())
const w=drill08(map,'dual')
w.tick(86)
assert.equal(w.seats(),4);assert(!w.recall()&&!w.dispatch(1)&&!w.bypass.command('dispatch'))
assert(w.dc.s.shelter.beacon&&w.dc.s.rescued===0)
assert(w.dc.repair(w.position()));w.tick(45)
assert(w.dc.unseal(w.position()));w.tick(5)
assert(!w.dc.s.rescued&&w.recall());w.tick(750)
assert.equal(w.s.returned,4);assert.equal(w.dc.s.rescued,4)
const care=[]
for(const src of ['HL28.5shop','O2']){
 const m=exercise(map,src)
 if(src==='HL28.5shop')assert(m.dc.fail('HL'))
 assert(m.command('reserve',true)&&!m.command('reserve',true))
 m.tick(1200)
 assert.equal(m.q.phase,'bed')
 assert.equal(m.s.totals[0].cycles,src==='O2'?3:0)
 assert(!m.command('match','G08')&&m.command('match','G06'))
 assert(m.command('send')&&m.command('accept')&&!m.command('accept'))
 m.tick(66)
 assert.equal(m.q.used,1);assert(!m.run)
 care.push(m.s.totals[0])
}
const double=exercise(map,'O2')
double.dc.escape.configure(true,false)
assert(!double.command('reserve',true)&&!double.q.bed)
for(const mode of ['link','dual','ring']){
 const m=trial06(map,mode)
 m.tick(15);assert(!m.q.bed&&m.q.used===0)
 assert(mode==='link'?m.s.note.includes('05'):m.s.waiting)
}
const sync=frontPractice(map,'loss'),before=sync.run.pose()
sync.s.signal=true;sync.tick(5)
assert(sync.run.s.stopped&&!sync.q.used)
assert.deepEqual(sync.run.pose(),before)
assert(sync.command('resume'));sync.tick(2)
assert(sync.run.pose().z>before.z&&sync.run.pose().spoke===before.spoke)

for(const mode of ['in','back','loss']){
 const air=evaPractice(map,mode),traces=air.lock.s.receipts
 air.tick(96)
 if(mode==='loss'){
  assert(!traces.length&&!air.a.done)
  assert(air.act('repair')&&air.act('check'))
  air.tick(60)
  assert(!traces.length&&air.act('check'))
  air.tick(30)
 }
 assert(air.a.done&&traces.length===1)
 const [r]=traces
 assert(r.from===-r.to&&r.out<r.in&&r.in<r.approved&&r.approved<r.time)
}
const box=exercise09(map,'loss')
box.tick(16)
assert(!box.act('box')&&box.act('proof'));box.tick(32)
assert(box.act('start')&&box.act('box'));box.tick(160)
assert(box.status.done)
const stock=exercise11(map,'loss')
assert(!stock.act('sign')&&stock.act('power'))
stock.tick(20)
assert(!stock.act('sign')&&stock.act('check'))
stock.tick(300);assert(stock.act('sign')&&!stock.act('sign'))
stock.tick(30)
assert.equal(stock.api.signed(),1)
assert.deepEqual(balance(stock.d.mission.live.rows()),[15,0,1])
const hot=exercise12('hot')
assert(!hot.act('join')&&hot.act('cool'))
hot.tick(6);assert(!hot.act('join'))
hot.tick(150);assert(hot.act('join')&&hot.api.inhibit())
for(const h of riseOptions)for(const mode of ['in','port','star','loss','clear','power','neck']){
 const a=harbourPractice(mode,h)
 a.tick(150)
 if(mode==='loss'||mode==='power'){
  if(mode==='power')assert(!a.action('rescue')&&a.action('power'))
  assert(a.m.s.trip.alarm&&a.action('rescue'))
 }else if(mode==='neck')assert(a.m.s.checks.every(Boolean))
 else if(mode!=='clear'){
  assert.equal(a.m.s.stop,'ship'+a.w.i)
  assert(a.action('back'))
 }
 a.tick(150)
 assert(a.w.done&&!a.m.inside()&&a.m.available()&&!a.w.issue)
}
console.log(JSON.stringify({missions:missions.length,pairs,controllers:'01-12',arrivals,rescue:w.s.returned,care,signed:stock.api.signed(),heights:riseOptions}))
