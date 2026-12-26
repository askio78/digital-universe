// Recompute without a renderer. This is a proposal check, not ship acceptance.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {gap} from '../../olympus/hades.js'
import {fittings} from '../../olympus/portTransit.js'
import {riseOptions} from '../../olympus/harbour.js'
import {equipped} from '../../olympus/shipPlan.js'
import {prometheus} from '../../olympus/prometheus.js'
import {clearShop} from '../../olympus/maintenance.js'
import {span} from '../../olympus/crossLine.js'
import {pose,route,exits,bench,reserve,samples,assess,cell,lock,guide,bridge,stock} from './plan.js'
const round=x=>+x.toFixed(4),boxes=[cell,lock,guide,bridge],checks={}
for(const rise of riseOptions){
 const items=equipped(fittings(rise))
 const clashes=boxes.map(b=>items.filter(e=>!gap(b,e.box)).map(e=>e.id))
 assert.deepEqual(clashes,[['M02'],['M02'],[],['外甲板巡检']])
 const distances={}
 for(const id of ['B1 回运线','P-01 固定管','W06 维修回运','净水干管','O2','得墨忒耳双腔','左舷独立工业舱候选']){
  const list=items.filter(e=>e.id===id)
  assert.ok(list.length,id)
  distances[id]=round(Math.min(...boxes.flatMap(b=>list.map(e=>gap(b,e.box)))))
  assert.ok(distances[id]>0)
 }
 checks[rise]={objects:items.length,clashes,distances}
}
assert.ok(Object.keys(checks).length)
const oldBack=[355.13,.04,-27.16,.71,.72,.14]
assert.equal(gap(oldBack,lock),0)
const serviceGap=round(cell[0]-cell[3]/2-353.92-.51)
assert.equal(serviceGap,.12)
assert.equal(route.cost,293.6)
assert.ok(exits.every(e=>e.ids.includes('shopDoor')&&e.ids.includes('M02')))
const accessible=(x,z)=>assert.ok(clearShop(x,z,[1,1,1]),x+' / '+z)
let count=0
for(const [x,,z] of [...reserve,bench]){
 const a=z< -27.5?-31:-23.95
 for(let i=0;i<=100;i++){
  accessible(347+(x-347)*i/100,a);accessible(x,a+(z-a)*i/100);count+=2
 }
}
for(let i=0;i<360;i++){
 const t=i*Math.PI/180
 for(const a of [-1,1])for(const b of [-.325,.325]){
  const x=353.95+a*Math.cos(t)-b*Math.sin(t),z=-23.95+a*Math.sin(t)+b*Math.cos(t)
  assert.ok(Math.abs(x-353.95)<1.2&&Math.abs(z+23.95)<1.2)
  accessible(x,z)
 }
}
assert.equal(stock.blank,stock.swarf+stock.cover)
const verdicts=samples.map(assess)
assert.deepEqual(verdicts,['隔离后复核','先查上游','补采信号','复检合格'])
assert.equal(assess({...samples[3],lift:1.8}),'保持隔离')
assert.equal(assess({...samples[0],open:21.5}),'复查空载')
let last,travel=0,clearance=10
for(let k=0;k<=16300;k++){
 const s=pose(k/100),{fresh,old,arm,inner,outer,scan,sled}=s
 assert.equal(inner*outer,0)
 if(k>=3100&&k<13200)assert.equal(scan.x,342.2)
 for(const q of [fresh,old]){
  if(Math.abs(q[2]+27.28)<.185)assert.equal(inner,1)
  if(Math.abs(q[2]+28.45)<.185)assert.equal(outer,1)
 }
 if(last){
  for(const id of ['fresh','old','arm']){
   const delta=s[id].map((x,i)=>x-last[id][i])
   assert.ok(Math.hypot(...delta)<.029,id+' discontinuity at '+k)
   if(id==='arm'&&delta[0])assert.ok(arm[1]>=.4899)
  }
  travel+=Math.abs(sled-last.sled)
 }
 if(k>=8400&&k<9150){assert.deepEqual(arm,old);assert.equal(s.grip,1)}
 if(k>=9550&&k<10300){assert.deepEqual(arm,fresh);assert.equal(s.grip,1)}
 if(scan.scanning&&scan.count===1)clearance=Math.min(clearance,-1.45+1.01-.56*scan.extend-.21-.16-.03-(-1.657+.021))
 last=s
}
assert.ok(clearance>.2);assert.equal(round(travel),17.2)
assert.deepEqual(last.fresh,pose(0).old);assert.deepEqual(last.old,pose(0).fresh)
function test(load,fault){
 const grid=prometheus()
 let peak=0,draw=0,work=0,stop=0
 for(let k=0;k<1630;k++){
  if(fault&&k===420)grid.isolate('shop')
  const t=k/10,extra=load?(t>=35&&t<51?.88:t>=55&&t<132?.12:0):0
  grid.advance(.1,{phase:'待机',line:1,rings:2,shops:extra/.88,repair:t<31||t>=132})
  const state=grid.snapshot(),feed=id=>state.feeds.find(x=>x.id===id)
  peak=Math.max(peak,state.temperatureK);draw=Math.max(draw,state.deliveredMW)
  assert.equal(feed('line').actual,feed('line').request)
  if(!fault||k<420){assert.equal(feed('shop').actual,feed('shop').request);work+=extra*.1}
  else {assert.equal(feed('shop').actual,0);stop++}
  assert.ok(Math.abs(state.balanceMJ)<1e-6)
 }
 return {peakK:round(peak),peakMW:round(draw),extraMJ:round(work),heatMJ:round(work*.72),blockedTicks:stop}
}
const power=[test(false,false),test(true,false),test(true,true)]
const report={archive:'1.89',baseline:'v0.46.0',scope:'review only',boxes,checks,serviceGap,oldBack,span:round(span),
 crew:{route:route.ids,length:route.cost,exits:exits.map(r=>r.cost),checked:count,turnAngles:360},
 verdicts,stock,poses:16301,travel:round(travel),lensGap:round(clearance),power}
const out=JSON.stringify(report,null,2)+'\n'
const file=new URL('survey.json',import.meta.url)
if(process.argv.includes('--write'))writeFileSync(file,out)
else assert.equal(readFileSync(file,'utf8'),out)
console.log('PASS',report.poses,'poses',checks[riseOptions[0]].distances,power)
