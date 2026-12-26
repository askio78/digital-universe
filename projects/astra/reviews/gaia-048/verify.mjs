// Planning only. No ship simulation or persistent state is created.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {gap} from '../../olympus/hades.js'
import {outfitted} from '../../olympus/shipPlan.js'
import {fittings} from '../../olympus/portTransit.js'
import {riseOptions} from '../../olympus/harbour.js'
import {routePoints} from '../poseidon-044/plan.js'
import {rooms} from '../../olympus/habitat.js'
import {roster,duty,budget,boxes,pathFor,length,rescue,locations,limit,crewScenario} from './design.js'
const n=x=>+x.toFixed(4),record={geometry:{},roster:[],cases:[],supplies:[]}
const permission={exit:['主轴'],inletM:['M02'],inletO:['O2']}
for(const rise of riseOptions){
 const hull=outfitted(fittings(rise)),dist={}
 for(const [id,x] of Object.entries(boxes))assert.deepEqual(hull.filter(e=>gap(x,e.box)<.0001).map(e=>e.id),permission[id]||[],id)
 for(const id of ['B1 回运线','P-01 固定管','W06 维修回运','净水干管','L03','HR 主梯','DC-X1 预留','左舷独立工业舱候选','工蚁外轨','HF 双闸筒']){
  dist[id]=n(Math.min(...hull.filter(e=>e.id===id).flatMap(e=>Object.values(boxes).map(b=>gap(e.box,b)))))
  assert(Number.isFinite(dist[id])&&dist[id]>.15,id)
 }
 record.geometry[rise]={count:hull.length,clearance:dist}
}
assert.equal(rooms.length,8)
for(let i=0;i<locations.length;i++)for(const [,x] of locations.slice(i+1))assert(Math.abs(x-locations[i][1])>=13)
for(let i=0;i<360;i++){
 const angle=i*Math.PI/180
 assert(Math.abs(Math.sin(angle))+.325*Math.abs(Math.cos(angle))<1.2)
}
assert.equal(new Set(roster.map(r=>r.room)).size,12)
assert(!roster.some(r=>r.room==='A01–01'))
for(let d=0;d<6;d++)assert.equal(roster.filter(r=>r.dept===d).length,2)
for(let j=0;j<3;j++){
 const crew=roster.filter(r=>r.shift===j)
 assert.equal(crew.length,4);assert.equal(crew.filter(r=>r.sex==='女').length,2)
 assert(crew.some(r=>r.dept===0||r.alt==='舰桥代值'))
}
for(const [i,r] of roster.entries()){
 const home=i<7?'room'+(i+2):'R01'
 const post=r.id==='G10'?'bridge':r.post
 const out=routePoints(home,post),back=routePoints(post,home)
 assert(out&&back&&out.ids.includes('R01-car')&&routePoints(home,r.post))
 assert.equal(Array.from({length:96},(_,k)=>duty(r,k/4)).filter(k=>k==='睡眠').length,32)
 record.roster.push({...r,home,postOnWatch:post,fromHub:i>=7,out:out.ids,back:back.ids})
}
for(const start of ['M02','O2','shopWater','forgeDuty','forgeMill','forgeWatch']){
 for(const dc of ['dc1','dc2'])assert(!routePoints(start,dc,['shopDoor']))
 assert(routePoints(start,'dc2'))
}
const branch=(from,blocked)=>{
 const o=from==='O2'
 const raw=o?['O2','throat','M02']:['M02']
 const routes=[raw.concat(['door','G01','DC']),raw.concat(['aft','G01','DC']),[from,o?'oLock':'mLock','upper','span','lower','AX','DC']]
 return routes.filter(path=>!path.some(k=>blocked.includes(k)))
}
for(const [id,fail,expected] of [['primary',['door'],[2,2]],['gallery',['G01','door'],[1,1]],['throat',['throat','door','G01'],[1,1]],['lift',['door','G01','upper'],[0,0]],['span',['door','G01','span'],[0,0]],['oLock',['oLock','throat'],[3,0]]]){
 const ok=['M02','O2'].map(k=>branch(k,fail))
 assert.deepEqual(ok.map(x=>x.length),expected)
 record.cases.push({id,fail,routes:ok})
}
// Count the options separately. Never credit B in the C design.
record.byDesign={}
for(const [id,faults] of Object.entries({
 door:['door'],gallery:['door','G01'],partition:['door','throat'],mainLift:['door','G01','HR'],
 oLock:['door','throat','oLock'],mLock:['door','throat','mLock'],span:['door','span'],
 upper:['door','upper'],lower:['door','lower'],axis:['door','AX'],safe:['span']
})){
 const result=record.byDesign[id]={}
 for(const k of ['M02','O2']){
  const opts=branch(k,faults),open=n=>opts.some(route=>route.includes(n))
  result[k]={A:open('door'),B:open('door')||open('aft'),C:open('door')||open('span')}
  if(id==='door')assert.deepEqual(result[k],{A:false,B:true,C:true})
  if(['gallery','partition','mainLift'].includes(id))assert(result[k].C)
  if(['upper','lower','axis','span'].includes(id))assert(!result[k].C)
  if(id==='safe')assert(result[k].C)
  if(['oLock','mLock'].includes(id))assert.equal(result[k].C,(id==='oLock')===(k==='M02'))
 }
}
const egress=crewScenario.map(([where,start])=>{
 const inside=routePoints(start,where,['shopDoor'])
 assert(inside)
 const metres=n(length(inside.pts)+length(pathFor(where)))
 assert(metres<=length(pathFor('O2'))+5)
 return {where,start,metres,inside:inside.ids}
})
record.egress=egress
assert.equal(egress.length,new Set(egress.map(r=>r.start)).size)
assert(routePoints('ax324.5','dc1',['shopDoor','g313','g387']))
assert(!routePoints('R01','dc2',['R01-car']))
// Complementary full-roster accounting. Staging is a written assumption, not NPC validation.
const all=['舰长',...roster.map(r=>r.id)]
record.headcount=all.map((name,i)=>({name,origin:i===0?'AX':i<7?egress[i-1].start:'R01',plan:i<7?'DC-01':'DC-02',route:i===0?routePoints('ax316','dc1').ids:i<7?'proposed':routePoints('R01','dc2').ids,oxygenSec:i>0&&i<7?n(limit-rescue(i)-5/.7):null}))
assert.equal(record.headcount.length,13)
record.stalled=record.headcount.map((r,i)=>({name:r.name,destination:i>=1&&i<=6?'shelter-in-place':i===0?'dc1':'R01, await pickup'}))
record.failedPickup={location:'R01',unaccounted:0,awaiting:6,warning:'off-station in this scenario, pickup and oxygen unverified'}
assert.equal(record.stalled.filter(t=>t.destination==='shelter-in-place').length,6)
for(const k of ['M02','O2'])record[k]=n(length(pathFor(k)))
record.timing=[1,4,6,8,13].map(count=>({count,sec:n(rescue(count)+5/.7),left:n(limit-rescue(count)-5/.7)}))
assert(record.timing[2].left>180&&record.timing[4].left<0)
for(const count of [5,8,13])for(const rate of [.8,.6]){
 const days=Array.from({length:7},(_,i)=>budget(count,i+1,rate))
 for(const q of days)assert(Math.abs(q.water-q.returned-q.net)<.0001)
 record.supplies.push({count,rate,days,twoDays:days[6].buffer>=2})
}
assert.deepEqual(record.supplies.map(r=>r.twoDays),[true,true,true,false,false,false])
record.mesh=JSON.parse(readFileSync(new URL('./mesh.json',import.meta.url)))
assert(record.mesh.crown.G01===1&&record.mesh.crown.lattice>.58&&record.mesh.land.axis>.37)
const data=JSON.stringify(record,null,2)+'\n',f=new URL('./survey.json',import.meta.url)
if(process.argv.includes('--record'))writeFileSync(f,data)
assert.equal(readFileSync(f,'utf8'),data)
console.log(record.geometry[24],record.timing,record.O2,record.M02,'PASS')
