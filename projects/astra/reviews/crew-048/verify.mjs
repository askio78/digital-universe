// Reproducible model and interlock checks. No ship controls, state or browser needed.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Box3} from 'three'
import {roster,duty,cover,chassis,alertFrame,countPlan,loadPlan,freightTime,powerFrame,meal} from './design.js'
import {roster as before} from '../gaia-048/design.js'
import {myrmidon} from '../../olympus/myrmidon.js'
import {standard,transfer} from '../../olympus/cargoCell.js'
import {routePoints} from '../poseidon-044/plan.js'
import {slots,exchange} from '../../olympus/workshop.js'
import {pages,reading} from './pages.js'
const n=q=>+q.toFixed(4),read=f=>JSON.parse(readFileSync(new URL(f,import.meta.url)))
const evidence=read('../gaia-048/survey.json')
const report={archive:'1.92',preview:true,roster:[],idle:{},shiftCount:[],trials:[],power:[],circulation:[],reused:evidence.geometry}
assert.deepEqual(new Set(slots),new Set(chassis))
assert.equal(roster.length,12)
for(const key of ['id','name','country','room'])assert.equal(new Set(roster.map(r=>r[key])).size,12)
for(let i=0;i<12;i++){
 const r=roster[i]
 assert(/^[\u4e00-\u9fff·]+$/.test(r.name))
 for(const k of ['age','cm','sex','shift','room','id','main','alt','dept'])assert.equal(r[k],before[i][k])
 const states=Array.from({length:96},(_,h)=>duty(r,h/4))
 assert.equal(states.filter(s=>s==='睡眠').length,32)
 assert.equal(states.filter(s=>s==='交班').length,1)
 assert.equal(states.filter(s=>s==='接班复诵').length,1)
 const from=i<7?'room'+(i+2):'R01',out=routePoints(from,r.post),back=routePoints(r.post,from)
 assert(out.ids.includes('R01-car')&&back.ids.includes('R01-car'))
 report.roster.push({...r,from,viaHubOnly:i>=7,out:out.ids,back:back.ids})
}
for(let j=0;j<3;j++){
 const members=roster.filter(r=>r.shift===j)
 assert.equal(members.length,4);assert.equal(members.filter(r=>r.sex==='女').length,2)
 assert.equal(members.filter(r=>r.post==='bridge').length,1)
 report.shiftCount.push(members.map(r=>r.id))
}
for(let j=0;j<6;j++)assert.equal(roster.filter(r=>r.dept===j).length,2)
for(const id of chassis){
 const b=myrmidon();b.configure(id)
 const e=new Box3()
 for(let i=0;i<=26;i++){
  b.exhibit(i/2,false,0,4,{waveTime:5});e.expandByObject(b.root,true)
 }
 report.idle[id]=[...e.min,...e.max].map(n)
 if(id==='B01'){
  assert(Math.max(...[e.min.x,e.min.z,e.max.x,e.max.z].map(Math.abs))<.45)
  assert(cover.stop-.45>=cover.clear/2)
  assert(cover.stop+.45<cover.clear/2+cover.depth)
 }
 if(['B01','L02'].includes(id))assert(exchange('B01','L02',13).phase)
}
assert(cover.pocket>.9&&cover.arc-cover.pocket/2>25&&cover.arc+cover.pocket/2<37)
assert(cover.lane>cover.width&&cover.lane<cover.clear)
for(const mode of [0,1,2]){
 let first=null,empty=null,locked=null,advanced=0
 for(let tick=0;tick<=840;tick++){
  const time=tick/60,q=alertFrame(time,mode)
  if(q.empty)empty??=n(time)
  if(q.locked)locked??=n(time)
  if(q.permit){
   first??=n(time)
   assert(q.empty&&q.locked&&time>=5.3&&q.z-.45>=1.8)
  }else assert.equal(q.x,-4)
  if(q.x>-4){advanced++;assert(q.permit&&mode===0)}
  // Cart and two attendants within a ±0.70 m strip. Robot in a 0.90 m square.
  assert(Math.abs(q.x)-1.74>=.45||q.z-.45>=cover.lane/2)
 }
 assert.equal(first,mode===0?5.3:null);assert.equal(locked,mode?null:4.7)
 assert.equal(alertFrame(14,mode).x,mode?-4:4)
 report.trials.push({mode,first,empty,locked,advanced,samples:841})
}
assert(report.trials[2].empty&&!report.trials[1].empty)
assert.equal(standard.massKg,20)
for(const hold of [false,true]){
 const changes=[]
 for(let i=0;i<=936;i++){
  const t=i/60,q=transfer(freightTime(t,hold))
  if(hold&&t>=8){assert.equal(q.owner,'交接座');assert.equal(q.robot.grip,0)}
  if(q.owner==='W01 工蚁')assert.equal(q.lock,0)
  if(changes.at(-1)?.owner!==q.owner)changes.push({owner:q.owner,time:n(t)})
 }
 assert.equal(changes.at(-1).owner,hold?'交接座':'待检位')
 report.circulation.push({hold,changes,samples:937})
}
for(let j=0;j<=780;j++){
 const t=j/60
 assert(Math.hypot(1.165,meal(t).z+.872)>.45+.42)
 assert.equal(powerFrame(t,2).watts,0)
 if(powerFrame(t,0).charging)assert(powerFrame(t,0).docked)
}
for(const [i,nums] of countPlan.entries()){
 const p=loadPlan(i);assert.equal(p.waiting,[10,13,16][i]);assert.equal(loadPlan(i,true).charge,0)
 report.power.push({people:[5,8,13][i],allocation:nums,...p})
}
for(const k of ['M02','O2','shopWater','forgeWatch','forgeDuty','forgeMill'])for(const dest of ['dc1','dc2'])assert(!routePoints(k,dest,['shopDoor']))
assert.equal(evidence.byDesign.span.M02.C,false)
for(const v of Object.values(report.reused))assert(v.clearance['B1 回运线']>2)
assert.equal(pages.reduce((s,p)=>s+p.modes.length,0),25)
for(const page of pages)for(let k=0;k<page.modes.length;k++)for(const time of page.times?.[k]||[0])assert.equal(typeof reading({time,mode:k},page),'string')
const file=new URL('./survey.json',import.meta.url),data=JSON.stringify(report,null,2)+'\n'
if(process.argv.includes('--record'))writeFileSync(file,data)
assert(data===readFileSync(file,'utf8'),'survey drift')
console.log('PASS 12 crew, 5 chassis, 25 modes, cargo handover, 2523 evacuation samples',report.trials,report.idle.B01)
