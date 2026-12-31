import test from 'node:test'
import assert from 'node:assert/strict'
import {pressure} from './pressure.js'
import {passages} from './passages.js'
import {rescueWay,crewScenario} from './escape.js'
import {planCarry,convoy,evolve} from './medicalRoute.js'
import {doors07} from './shaftLimits.js'
const map=passages(undefined,undefined,true,true,true)
function fixture(){
 const dc=pressure(map.fit,true),gate=dc.escape=rescueWay({x:201,z:0,y:0},dc)
 gate.configure(true,true)
 return {dc,gate,signal:true,pair:true,sight:true,power:true,brake:true,clear:true,latches:true,fold:true,people:3}
}
for(const rev of [false,true])test('07 · continuous route, both helpers, positive entry, 3 closures '+rev,()=>{
 const v=fixture(),src=rev?'ax316':'cDown',dest=rev?'cDown':'ax316',way={doors:[0,0]}
 const plan=planCarry(map,v.dc,src,dest)
 const {script}=evolve(plan)
 assert.equal(script.filter(e=>e.kind==='cycle').reduce((s,e)=>s+e.time,0),66)
 const doors=v.gate.state.doors
 v.open=n=>doors[n-1]===1&&!doors[2-n];v.sealed=()=>!doors.some(Boolean)
 for(const offset07 of [0,.05,-.05]){
  const r=convoy(plan),crossed=[new Set(),new Set()]
  let prev,peak=0
  for(let n=0;!r.s.done&&n<15500;n++){
   const q=r.pose(),e=r.step()
   if(e.shaft||e.shaftEdge){
    const all=q.team||[1,-1].map(i=>[q.x+i*1.42*Math.cos(q.angle),q.z+i*1.42*Math.sin(q.angle)])
    const xy=[[q.x,q.z],...all]
    for(let k=0;k<3;k++){
     const [x,z]=xy[k]
     if(k&&e.landing){
      assert(x+.38<=335.35+1.44,'C4 wall '+[n,x,z,k])
      const opening=Math.abs(x-321.45)+.38<=.86&&z>=-9.25
      const wall=x<323.05?1.44:1.115
      assert(opening||Math.abs(z+9.25)+.38<=wall,'landing wall '+[n,x,z,k])
     }
     if(prev){
      const d=Math.hypot(x-prev[k][0],z-prev[k][1])
      assert(d<.018,'jump '+[e.label,k,d,n])
      if(!k)peak=Math.max(peak,d/.01)
     }
     for(const [j,at] of doors07.entries()){
      if(Math.abs(z-at)<(k?.30:1.08)+.07){
       assert.equal(doors[j],1)
       crossed[j].add(k)
      }
     }
     if(k&&!q.grip&&q.team){
      const c=Math.cos(q.angle),s=Math.sin(q.angle),dx=x-q.x,dz=z-q.z
      const gap=Math.hypot(Math.max(0,Math.abs(dx*c+dz*s)-1),Math.max(0,Math.abs(dz*c-dx*s)-.325))-.38
      assert(gap>0,'helper gap '+[n,gap,e.kind,k])
     }
    }
    prev=xy
   }
   v.gate.state.convoy=e.kind==='cycle'?e.door:0
   v.offset07=offset07;r.advance(.01,v);v.gate.advance(.01,way,true)
   assert(!r.s.stopped,r.s.hold);assert(!doors.every(Boolean))
  }
  assert(r.s.done&&r.s.cycles===3&&v.sealed()&&crossed.every(s=>s.size===3))
  assert(peak<=.55+1e-6,'speed '+peak)
 }
})
test('07 · six posts, three independent rounds each direction, no route after shared loss',()=>{
 const v=fixture()
 for(const [,id] of crewScenario)for(const [a,b] of [[id,'asBed'],['asBed',id]]){
  const {script}=evolve(planCarry(map,v.dc,a,b))
  assert.equal(script.filter(e=>e.label.endsWith('复闭')).length,3)
 }
 v.gate.configure(true,false)
 for(const [,id] of crewScenario)for(const [a,b] of [[id,'asBed'],['asBed',id]])assert(!planCarry(map,v.dc,a,b))
})
