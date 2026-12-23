import assert from 'node:assert/strict'
import {traffic,workPose,bayAt,mainBay,jobs,prefix} from './hangars.js'
import {segments,handoff,capture} from './hangarCargo.js'
import {sections} from './atlas.js'
for(const d of [1,-1]){
 const side=prefix(d),desk=traffic(),w=desk.shop(d)
 assert(!desk.service(d,1.5)&&!desk.service(d,jobs.length))
 assert(!desk.service(d,NaN))
 for(const i of [3,0,1,2]){
  assert(desk.service(d,i))
  assert.equal(desk.reason(bayAt(side+'-05')),'邻位作业')
  assert.equal(desk.reason(bayAt(side+'-06')),'')
  for(let n=0;n<=500;n++){
   w.progress=n/500
   const pose=workPose(w)
   // Vertical envelopes of crane crossbar / moving washer / rescue cradle.
   assert(4.8-.71/2>3.61+.44/2)
   assert(pose.pad+3.46<3.35-.055)
   assert(pose.crane-1.4>=-11.47+.29&&pose.crane+1.4<15.1)
   assert(pose.wash-.39> -11.18&&pose.wash+.39<11.2)
   if(i===2||i===3)assert.equal(pose.pad,-10.9)
   if(i!==2)assert.equal(pose.wash,-10.45)
   if(i===3)assert.equal(pose.crane,-7.7)
   if(n===250){
    w.power=false;desk.tick(61);assert.deepEqual(workPose(w),pose)
    if(i===3)assert.equal(pose.valve,1)
    w.power=true
   }
  }
  desk.tick(.01)
  assert.equal(w.dirty,i===1)
  assert.equal(desk.reason(bayAt(side+'-01')),i===1?'邻位待清洁':'')
 }
 assert.equal(w.cycles,4)
 assert.equal(desk.reason(mainBay),'')
 for(const b of desk.online.filter(q=>q.d===d)){
  const {path,duration}=segments(b)
  assert.deepEqual(path.at(-1).to,capture)
  assert.equal(path.some(leg=>leg.stage.includes('越过龙骨')),d<0)
  assert.equal(handoff(b,duration).stage,'入仓完成')
  const area=sections.find(a=>a[0]===side+(b.tier?' 上层':' 下层'))
  assert.equal(area[5],b.y-5.76)
 }
}
console.log('B / 2 × 4 service modes, adjacent berth isolation, interrupted motion, routes and sections OK')
