import assert from 'node:assert/strict'
import {cells} from './hangars.js'
import {completion} from './freight.js'
import {segments,handoff,capture} from './hangarCargo.js'
for(const b of cells){
 const {path,duration,extra}=segments(b)
 assert.equal(duration,completion+extra)
 assert.equal(path.some(q=>q.stage.includes('越过龙骨')),b.d<0)
 assert.deepEqual(path.at(-1).to,capture)
 assert.equal(path[0].from[2],b.d*53.04)
 for(const segment of path){
  const mask=segment.to.map((u,i)=>Math.abs(u-segment.from[i])>1e-9)
  assert.equal(mask.filter(Boolean).length,1)
  if(segment.from[2]*segment.to[2]<0)assert.equal(segment.from[1],19.35)
  for(const t of [segment.start,segment.end]){
   const before=handoff(b,t-.00001).at,after=handoff(b,t+.00001).at
   assert(Math.hypot(...before.map((u,i)=>u-after[i]))<1e-5)
  }
 }
 let prev,stages=new Set()
 for(let i=0;i<=Math.ceil(60*duration);i++){
  const t=i/60,m=handoff(b,t),q=m.freight
  if(t<9.3){
   assert.notEqual(m.tray,null)
   assert(Math.abs(m.at[1]-b.y-q.y)<1e-7)
   assert.equal(m.at[0],b.x+1.92*b.d)
  }else assert.equal(m.tray,null)
  if(m.transport){
   assert(!q.inner&&!q.outer&&!q.hatch&&q.pressure===0&&!q.fill)
   assert.equal(q.x,1.92);assert.equal(q.z,41.04)
   if(prev)assert(Math.hypot(...m.at.map((v,j)=>prev[j]-v))<.205)
   stages.add(m.stage)
  }
  if(t>=9.3+extra)assert.deepEqual(m.at,[316+q.sample.x,q.sample.y,q.sample.z])
  if(q.fill)assert(t>24.84+extra)
  prev=m.at
 }
 assert(stages.size===path.length)
 assert.equal(handoff(b,duration+.001).freight.fill,1)
}
console.log('LC-01 / all 16 routes at 60 Hz, two locks, one capsule and one cart OK')
