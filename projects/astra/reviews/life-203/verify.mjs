// Run via node verify.mjs [--replay]. No persistent state and no clock reads.
import assert from 'node:assert/strict'
import {Group} from 'three'
import {readFileSync} from 'node:fs'
import * as m from './design.js'
import {prometheus} from '../../olympus/prometheus.js'
import {ratings as R,demands,radiation} from '../../olympus/powerSpec.js'
import {stocks,consume} from '../../olympus/gaiaHome.js'
import {batches} from '../../olympus/gaiaCrew.js'
import {publicDeck} from '../../olympus/gaiaDeck.js'
import {clearDeck} from '../../olympus/habitat.js'
import {passages} from '../../olympus/passages.js'
import {greyCapacity,greyMeter} from '../../olympus/flowJobs.js'
import {ledger} from '../../olympus/recycling.js'
import {receive,available} from '../../olympus/warehouse.js'
import {flange,cleanTurn,greyTurn,turn,installed,spareSeats} from '../../olympus/flowSpec.js'
import {lengthOf} from '../../olympus/poseidon.js'
const near=(a,b,t=1e-6)=>assert(Math.abs(a-b)<t,[a,b].join(' vs '))
const {round,move,power,living,seat:t,tank,base}=m
const trial=prometheus(),spare=prometheus()
trial.advance(60,base);near(trial.s.draw,m.idle);near(trial.s.fuelUsed,60*m.idle/.6)
spare.trip('隔离试验');spare.advance(300,base)
assert(!spare.powered('water')&&spare.powered('life')&&spare.powered('crew')&&spare.powered('pump'))
near(spare.s.draw,m.critical)
const drop={water:spare.powered('water'),drawMW:round(spare.s.draw),auxBudgetMJ:m.backup}
const live=JSON.parse(readFileSync(new URL('../../../../docs/olympus/life-203/week.json',import.meta.url)))[0]
assert(live.dropAfterMinutes===8257&&live.shortage===9441&&live.h168.blocked&&live.h168.waterKg===0)
if(process.argv.includes('--replay')){
 const g=prometheus(),q=stocks()
 let outage=0,short=0
 for(let i=1;i<=10080;i++){
  g.advance(60,base)
  if(!g.powered('water'))outage||=i
  if(!consume(q,13,60,.8,g.powered('water')&&g.powered('life')))short||=i
 }
 assert(outage===live.dropAfterMinutes&&short===live.shortage)
 near(q.water,live.h168.waterKg);near(q.oxygen,live.h168.oxygenKg);near(q.food,live.h168.foodKg)
 near(g.s.auxFuel,live.h168.reserveMJ);near(g.balance(),0,.01)
}
const cases=[]
const extras={lift:true,lock:true,asWatts:900,gaia:{work:2000},water:1,line:1}
const peak=prometheus();peak.advance(60,{...base,...extras})
near(peak.s.draw,m.idle+.0029+.48+.35+.38+.48+.16)
const one=demands({...base,asWatts:900,gaia:{work:2000}})
near(Object.values(one).reduce((a,b)=>a+b,0)+.16,m.idle+.0029)
const planned=.16*10800+(.48*1800+.35*720+.38*3600+.48*1800+86400*.0029)
near(m.service,m.idle+planned/86400)
for(const [k,p]of m.policies.entries())for(const n of batches)for(const rate of [.8,.6]){
 const q=stocks(),days=[],reason=new Set()
 let when=null,blocks=0
 for(let i=1;i<=216;i++){
  const u=power(k,i),ref=living(i,n,rate)
  if(!u.admit)reason.add('主供不足')
  if(!u.life)reason.add('保安耗尽')
  if(!u.water)blocks++
  const ok=consume(q,n,3600,rate,u.water&&u.life)
  if(!ok){when??=i;reason.add('生活短缺')}
  const pending=q.due+q.delay.reduce((a,b)=>a+b,0)
  near(432,q.water+q.used+pending)
  near(q.oxygen,ref.oxygen);near(q.food,ref.food);near(q.capacity,ref.space)
  if(!blocks&&ok&&!when){near(q.water,ref.water);near(pending,ref.late);near(q.used,ref.tail)}
  if(pending>tank.limit+1e-6)reason.add('待验超限')
  if(q.used>tank.seal+1e-6)reason.add('封存超限')
  if(i%24===0)days.push({day:i/24,water:round(q.water),oxygen:round(q.oxygen),food:round(q.food),space:round(q.capacity),pending:round(pending),sealed:round(q.used),electricMargin:round(u.delta),inlet:round(u.fetch)})
 }
 assert(!reason.size===(k===2&&(rate===.8||n===5)))
 cases.push({policy:p.code,n,rate,firstShortHour:when,blockedHours:blocks,veto:[...reason],days})
}
const supplies=[5,8,13].map(n=>[n,...[.8,.6].map(rate=>round(living(216,n,rate).water))])
near(power(2,216).delta,60579.36);near(power(3,216).delta,-302300.64)
assert(power(1,120).admit&&!power(1,144).admit&&!power(1,216).life)
const pumps={essentialMW:m.critical,proposedMW:m.emergency,auxUpperHours:round(m.bridge),startupMJ:round(R.auxDelay*m.emergency),upsOutputMJ:R.upsMJ*.95,
 heatUpperMW:round(m.emergency/R.auxEfficiency),radiation405:round(radiation(405,R.emergencyArea)),limitMW:R.emergencyLimit}
assert(pumps.startupMJ<pumps.upsOutputMJ&&pumps.proposedMW<R.auxMW&&pumps.heatUpperMW<Math.min(pumps.limitMW,pumps.radiation405))
// Free space test against the actual unrolled public deck boxes; no text planes.
const boxes=[]
publicDeck(new Group(),(_,c,x,y,z,w,h,d)=>boxes.push([x,y,z,w,h,d]),()=>{})
const hit=(a,b)=>[0,1,2].every(i=>Math.abs(a[i]-b[i])<(a[i+3]+b[i+3])*.5-1e-6)
const space=m.esc()
for(const key of ['wall','wet','dry','lane','back'])assert(space[key]>.19)
const tests=[]
for(const sign of [-1,1]){
 const X=t.x*sign
 let checks=0
 for(let i=0;i<=70;i++){
  const cab=[X,-1.7+t.h/2,t.z+t.stroke*i/70,t.w,t.h,t.d]
  assert(!boxes.some(b=>hit(cab,b)));checks++
 }
 const walking=[]
 for(let i=0;i<=61;i++){
  const z=-i*.05,person=[X,-.69,z,.72,1.96,.72]
  assert(!boxes.some(b=>hit(person,b)),JSON.stringify(boxes.filter(b=>hit(person,b))))
  if(z< -1.4-1e-6)walking.push(clearDeck(X,z))
 }
 assert(walking.every(x=>!x))
 tests.push({arc:X,strokes:checks,bodySamples:62,existingSideEntry:false,extraCentrelineM:1.65,offAxisM:3.05})
}
assert(Math.PI*tank.r**2*tank.height*1000>tank.each&&6*tank.r<t.w)
const g=passages(undefined,undefined,true,true,true)
const graph=new Map([...g.nodes].map(([k,n])=>[k,n.edges.map(a=>a.to.id)]))
function path(from,to,deny=[]){
 const queue=[[from]],seen=new Set([from,...deny])
 for(const p of queue){let a=p.at(-1);if(a===to)return p
  for(const q of graph.get(a))if(!seen.has(q)){seen.add(q);queue.push([...p,q])}
 }
 return []
}
const connected=()=>g.places.every(({id})=>path('ax100',id).length&&path(id,'ax100').length)
assert(connected())
for(const [a,,c] of [['diningDoor','ad3','R01QC'],['washDoor','door3','R01HOLD']]){

 const edge=[...graph.get(a)].filter(id=>Math.abs(g.nodes.get(id).x-201)<25.04&&g.nodes.get(id).z===100)[0]
 assert(edge&&graph.get(edge).includes(a))
 const mid=c+'-turn'
 graph.set(a,graph.get(a).map(q=>q===edge?mid:q))
 graph.set(edge,graph.get(edge).map(q=>q===a?mid:q))
 graph.set(mid,[edge,a,c]);graph.set(c,[mid])
}
assert(connected())
const routes=['depot','labWater','E02','grid','B1','room1','mess','wash','zeusCore','athenaCore'].map(k=>{
 const target=k==='wash'||k==='B1'||k==='E02'?'R01HOLD':'R01QC'
 const out=path(k,target),back=path(target,k)
 assert(out.length&&back.length)
 return {k,target,out,back}
})
for(const n of ['R01-car','R02-car'])assert(!path('depot','R01QC',[n]).length)
const source=receive([],{sector:5,id:'W05-α',lane:-1,product:150})[0]
assert(available(source)===15)
const a0=m.order(),a1=move(a0,'reserve'),a2=move(a1,'sample'),a3=move(a2,'release'),a4=move(a3,'receive'),bad=move(a2,'reject')
assert(a4.accepted===4900&&bad.quarantine===4900&&bad.accepted===0)
for(const a of [a0,a1,a2,a3,a4,bad]){
 assert(m.mass(a)===15000)
 for(const event of ['reserve','sample','release','receive','reject'])for(const opt of [{id:'wrong'},{main:false},{revision:-1}]){
  assert(move(a,event,opt)===a)
 }
}
for(const x of [{free:4899},{sealed:4949},{route:false}])assert(move(a0,'reserve',x)===a0)
for(const x of [{route:false},{role:false},{quality:false},{free:0}])assert(move(a3,'receive',x)===a3)
const restored={...JSON.parse(JSON.stringify(a3)),hold:true}
assert(move(restored,'receive')===restored&&move(a4,'receive')===a4&&move(bad,'receive')===bad)
assert(ledger(5,0,1).grey===3&&greyCapacity===24)
for(let i=0;i<=320;i++){
 const q=greyMeter({t:i/10});assert(q.source+q.line+q.pending===3000)
}
for(let i=0;i<720;i++)for(const [key,p]of Object.entries({cleanTurn,greyTurn}))near(lengthOf(p.map(v=>turn(v,i*Math.PI/360))),installed[key])
const output={revision:'2.03',status:'review-only',baseline:'v0.50.2',live,drop,peakMW:round(peak.s.draw,5),pumps,
 idle:m.idle,service:m.service,extraMJ:planned,budget:m.budget,shoreMJ:m.shoreMJ,minFeedMW:round(m.minFeed,6),needMJ:round(m.need),directH:round(m.direct),supplies,cases,
 geometry:{boxes:boxes.length,space,seat:t,tank,tests,places:g.places.length,routes,blockedBy:['R01-car','R02-car'],installed,flange,spareSeats,phases:720},
 lots:[a0,a1,a2,a3,a4,bad,restored],grey:{capacity:greyCapacity,steps:321}}
console.log(JSON.stringify(output,null,2))
