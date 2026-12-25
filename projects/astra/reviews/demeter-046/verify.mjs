// Drawing checks only. The application and its persistence API are never started.
import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {site,rejected,walks,mine,demo,paths,propose,replay,returnPort} from './plan.js'
import {layout} from '../../olympus/shipPlan.js'
import {classify,samples} from '../../olympus/quarantine.js'
import {standard} from '../../olympus/cargoCell.js'
import {length,haul} from '../../olympus/keel.js'
import {span,seal,end,limit} from '../../olympus/crossLine.js'
import {shelves,balance} from '../../olympus/warehouse.js'
import {candidates} from '../../olympus/flowJobs.js'
import {freshFlow} from '../../olympus/flowLedger.js'
import {portals,handling} from '../../olympus/flowSpec.js'
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,[x,y])
const round=n=>Number(n.toFixed(5))
const gap=(a,b)=>a.slice(0,3).map((x,i)=>Math.abs(x-b[i])-(a[i+3]+b[i+3])/2)
const clear=(a,b)=>Math.hypot(...gap(a,b).map(k=>Math.max(0,k)))
const all=layout(),fixed=all.filter(a=>!a.planned&&!a.hub&&!a.angle)
const closest=(b,keep=()=>true)=>fixed.filter(keep).map(a=>({id:a.id,m:round(clear(b,a.box))})).sort((a,b)=>a.m-b.m)[0]
const cut=fixed.find(a=>a.id==='后承力架')
assert.ok(gap(rejected,cut.box).every(n=>n<0))
const report={}
for(const [key,b] of Object.entries(site)){
 const near=closest(b,a=>key!=='neck'||a.id!=='LC-01 回送')
 assert.ok(near.m>0,key+' '+JSON.stringify(near))
 const to=id=>closest(b,a=>a.id.includes(id)).m
 report[key]={box:b,near,B1:to('B1 回运线'),pilot:to('P-01 固定管'),support:to('后承力架'),keel:to('K01')}
 for(const d of Object.values(site))if(b!==d)assert.ok(Math.max(...gap(b,d))>=-1e-6)
}
near(returnPort[2]+returnPort[5]/2,site.neck[2]-site.neck[5]/2)
near(site.neck[2]+site.neck[5]/2,site.frame[2]-site.frame[5]/2)
near(site.frame[2]+site.frame[5]/2,site.access[2]-site.access[5]/2)
near(report.frame.support,round(Math.hypot(.275,.60)))
assert.deepEqual([limit,seal,end,length,standard.massKg,standard.tareKg],[4,40,64,115,20,4])
near(haul(75).distance-haul(57).distance,115)
assert.deepEqual(samples.map(p=>classify(p).lane),[-1,1,0])
assert.equal(mine.product,122)
assert.deepEqual(balance([mine]),[0,12.2,3.8])
assert.equal(candidates([mine],freshFlow(1),'residue').length,0)
for(let i=1;i<=8;i++)assert.ok(shelves(demo,i,1).full)
assert.deepEqual([0,1,2,3].map(i=>replay(i).state),['full','wait','duplicate','weigh'])
assert.deepEqual(replay(2).rows.map(r=>r.id),[mine.id])
const ready={locked:true,verified:true}
for(const [change,want] of [[{power:false},'wait'],[{locked:false},'wait'],[{verified:false},'wait'],[{training:true},'demo'],[{loss:2,tail:36},'signed'],[{tail:36},'weigh']]){
 const r=propose([],mine,{...ready,...change})
 assert.equal(r.state,want);assert.equal(r.rows.length,Number(want==='signed'))
}
const prior=replay(2).rows
assert.equal(propose(prior,{...mine,sector:1},ready).state,'conflict')
assert.equal(propose(prior,{...mine,product:120},{...ready,tail:40}).state,'conflict')
assert.equal(propose(demo.slice(1),{...mine,sector:1},ready).state,'signed')
assert.ok(walks.every(a=>a.cost>0&&a.back>0))
const dock=portals.residue
const load=[.422,.338,.36]
for(const pts of paths){
 near(pts[1][1]-pts[0][1],.045)
 for(const i of [0,2]){
  near(pts[3][i],dock[i]);near(pts[4][i],dock[i])
  assert.ok(load[i]<dock[i+3])
 }
 assert.ok(pts[3][1]<dock[1]&&pts[4][1]>dock[1])
 for(let j=1;j<pts.length;j++){
  const lo=pts[j].map((n,i)=>Math.min(n,pts[j-1][i]))
  assert.ok(lo[2]-load[2]/2>handling.lane[2]+handling.lane[5]/2)
 }
}
const result={baseline:'v0.45.0',status:'proposal',frame:'hull metres, fixed unrotated active AABBs only',boxes:fixed.length,
 rejectedOverlap:gap(rejected,cut.box).map((v,i)=>round(Math.min(-v,rejected[i+3],cut.box[i+3]))),report,B1:round(span),
 rack:{frame:'unfolded R02, S04 only, package without gripper',load,opening:dock,
 sideGaps:[0,2].map(i=>round((dock[i+3]-load[i])/2)),patrolGap:round(paths[0][0][2]-load[2]/2-handling.lane[2]-handling.lane[5]/2),paths},
 links:walks.map(({a,b,cost,back})=>[a,b,cost,back]),examples:[0,1,2,3].map(i=>replay(i).state)}
const out=new URL('clearances.json',import.meta.url),s=JSON.stringify(result,null,2)+'\n'
if(process.argv.includes('--write'))writeFileSync(out,s)
else assert.equal(readFileSync(out,'utf8'),s)
console.log('PASS · independent envelopes, bidirectional routes, split, rejected jobs and single receipt',fixed.length)
