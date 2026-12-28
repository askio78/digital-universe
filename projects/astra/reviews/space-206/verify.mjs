// Independent review only. No DOM, network, user saves or changes to runtime.
import assert from 'node:assert/strict'
import {readShip,box3} from './survey.mjs'
import {outfitted} from '../../olympus/shipPlan.js'
import {hardware} from '../../olympus/foreStructure.js'
import {passages} from '../../olympus/passages.js'
import {pressure} from '../../olympus/pressure.js'
import {liftState} from '../../olympus/lift.js'
import {crewWatch} from '../../olympus/gaiaCrew.js'
import {quartersPlan} from '../../olympus/habitat.js'
import {allocation,category,fit,inflate,area,crew,households,supply,transit,shift,loads,plan} from './design.js'
import {pages} from './pages.js'
const {scan,sha,parts}=await readShip()
assert.equal(sha,'0583221f2fb1d27259a151f16a1ed8747c543654f3f3d0c2dff2873ae0ad0516')
const boxes=[...outfitted(),...hardware().map(({id,at,size})=>({id,box:[...at,...size]}))]
assert.equal(boxes.length,380)
function test(b,margin){
 const bounds=inflate(b,margin),q=box3(bounds)
 const [x,y,z,l,h,w]=bounds
 return {margin,bounds,triangleHits:scan(bounds),occupied:boxes.filter(a=>q.intersectsBox(box3(a.box))).map(a=>a.id),
  insideMainHullCentralBand:x-l/2>76&&x+l/2<173&&Math.abs(y)+h/2<24&&Math.abs(z)+w/2<.55*30}
}
const survey=fit.map((b,i)=>({choice:'ABC'[i],cases:(i===2?[0,1,2,2.5,3]:[0]).map(r=>test(b,r))}))
for(const {cases} of survey.slice(0,2))assert(cases[0].occupied.length&&Object.keys(cases[0].triangleHits).length)
for(const q of survey[2].cases.slice(0,-1))assert(q.insideMainHullCentralBand&&!q.occupied.length&&!Object.keys(q.triangleHits).length)
const limit=survey[2].cases.at(-1)
assert(limit.occupied.includes('L01')&&limit.occupied.includes('L01-B')&&Object.keys(limit.triangleHits).length)
// Candidate transfer vestibules must touch the present shafts. Contact is NOT passage.
const interfaces=[4.5,-4.55].map(z=>test([97.5,17,z,5,3.1,2.42],0))
for(const q of interfaces)assert(q.occupied.some(s=>s.startsWith('L01')))
const rings=[0,1].map(aft=>{
 const counts={},sectors=[],quarters=[]
 for(let i=0;i<2;i++){
  let pattern=''
  for(let j=0;j<48;j++){
   const key=allocation(aft,i,j)
   assert(category[key]);counts[key]=(counts[key]||0)+1;pattern+=key
  }
  assert.equal([...pattern].filter(c=>c==='T').length,8)
  sectors.push(pattern)
 }
 for(let i=0;i<4;i++){
  const blocks=sectors.map(s=>s.slice(12*i,12*i+12)).join('')
  const n=c=>[...blocks].filter(x=>x===c).length
  if(!aft)assert(n('H')===10&&n('D')===3&&n('M')===2&&n('T')===4)
  quarters.push(blocks)
 }
 return {counts,sectors,quarters,gross:80*area}
})
assert.deepEqual(rings[0].counts,{T:16,H:40,Q:1,D:12,M:8,S:8,L:8,F:3})
assert.deepEqual(rings[1].counts,{T:16,G:36,W:16,B:12,I:8,F:8})
const rooms=(rings[0].counts.H+rings[0].counts.Q)*8
assert(rooms===crew+3+5&&quartersPlan.length===16)
const geometry=[97,101].map(r=>({floor:r,ceiling:r-3,arcAtCeiling:2*Math.PI*(r-3)/48,accelMS2:.16**2*r}))
assert(geometry.every(x=>x.arcAtCeiling>12))
const steps=Array.from({length:361},(_,i)=>i*Math.PI/180)
// Swept bound for two decks only. No motion approval of spokes or rotary connections.
const axial=[201,431].map(x=>({x,interval:[x-8,x+8],radialPeak:Math.max(...steps.map(a=>Math.hypot(101*Math.cos(a),101*Math.sin(a))))}))
assert(axial.every(q=>q.radialPeak<105)&&axial[1].interval[0]>axial[0].interval[1])
const sum=i=>shift.reduce((a,b)=>a+b[i],0)
assert(sum(1)+2===crew&&sum(2)===106&&sum(3)===106&&sum(4)===106&&sum(5)+2===214)
assert(loads.reduce((s,q)=>s+q[1],0)===106)
assert.equal(106-loads[0][1],78)
assert.deepEqual(transit.map(t=>t.capacity),[37,180,90])
const provisions=households.flatMap(n=>[.8,.6,0].map(rate=>({rate,...supply(n,rate)})))
const map=passages(undefined,undefined,true,true,true)
const reach=(start,skip=[])=>{
 const seen=new Set([start]),stack=[start]
 while(stack.length)for(const e of map.nodes.get(stack.pop()).edges){
  const id=e.to.id
  if(!seen.has(id)&&!skip.includes(id)){stack.push(id);seen.add(id)}
 }
 return seen
}
const check=['P01','S01','room1','room9','mess','wash','E02','bridge','emergency','dc1','dc2']
for(const id of check)assert(reach('R01').has(id)&&reach(id).has('R01'),id)
assert(reach('bridge',['l01','bridgeCar']).has('R01'))
const both=reach('bridge',['l01','bridgeCar','upperB','rescueLift']).has('R01')
assert(!both)
assert.equal(map.places.length,133)
for(const p of map.places)assert(reach('R01').has(p.id)&&reach(p.id).has('R01'),p.id)
// Reproduce L01 defect on the unmodified, normally powered route, no time jumps.
function problem(hz){
 const dc=pressure(map.fit,true),lift=liftState(),p=lift.s
 lift.door();lift.step(1,0,0);lift.step(4,0,5.4);lift.ride()
 for(let i=0;i<90;i++)lift.step(.1,0,0)
 lift.step(4,0,-4.5);lift.step(2,-2.8,0);lift.door();lift.step(1,0,0)
 assert(lift.cabin().open===0&&p.y===30)
 const watch=crewWatch(()=>map,dc,{power:()=>true,occupied:k=>k==='lift'&&p.y!==p.target})
 watch.add(5,true);watch.advance(.1,0);watch.add(8)
 let before,hit
 for(let j=1;j<=110*hz;j++){
  lift.step(1/hz,0,0);watch.advance(1/hz,j/hz)
  const loc=watch.location(watch.list[4])
  if(loc.plane==='bridge'&&before?.z>1.46&&loc.z<=1.46)hit={hz,time:+(j/hz).toFixed(3),open:lift.cabin().open}
  before=loc
 }
 assert(hit?.open===0&&watch.onPost(4));return hit
}
const evidence={edition:'2.06',basedOn:'ff240c47a3a25274ddf90f6ff645647114d5a68c',runtime:'v0.50.2',approvedForBuild:false,
 sha,parts,registered:boxes.length,survey,interfaces,rings,geometry,axial,rotationSamples:steps.length,area,rooms,
 accommodation:{assigned:320,preserved:3,float:5,old:317,dining:128,peakWaitPerCommunity:22},
 shift,loads,transit,provisions,plan,views:pages.reduce((n,p)=>n+p.modes.length,0),
 routes:{existingRoundTrips:map.places.length,check,mainOff:true,bothOff:both,newLandingsTested:false},
 outstandingL01:[10,30,60].map(problem),limits:'静态三角面、占位、环面包络与现役图可达性。未验证新停站、承压、承力或载人。'}
console.log(JSON.stringify(evidence,null,2))
