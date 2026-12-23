import assert from 'node:assert/strict'
import {observation,platform,shaftX,aboard,roof,above} from './lookout.js'
import {sortie} from './sortie.js'
import {initial,expedition} from './water.js'
import {recoveryFlight} from './voyage.js'
import {layout} from './shipPlan.js'
const car=observation(),p={x:shaftX,y:0,z:0,target:0}
const move=(dx,dz)=>car.step(p,.1,dx,dz)
function travel(){
 const x=p.x,y=p.y,z=p.z
 car.ride(p)
 assert.ok(car.s.moving)
 for(let i=0;i<68;i++){
  move(.45,.45)
  if(p.y>0&&p.y<roof)assert.equal(car.s.gate,0)
  assert.equal(p.x,x);assert.equal(p.z,z)
  if(i===20)car.ride(p)
  if(!car.s.moving)break
 }
 assert.equal(p.y,roof-y);assert.equal(car.s.gate,1)
}
move(0,2.5);car.ride(p);assert.ok(!car.s.moving)
move(0,45);assert.ok(aboard(p));travel()
move(0,30);move(8,0);assert.ok(p.x<311)
move(shaftX-p.x,0);move(0,40)
assert.ok(platform(p)&&p.z<=57.34)
move(25,0);assert.ok(p.x<319)
move(0,-50);assert.ok(platform(p))
move(shaftX-p.x,0);move(0,-100);travel()
move(0,-25);assert.ok(!above(p)&&p.z<0)
const all=layout()
for(const id of ['L02','坞顶通道','O1'])assert.ok(all.some(o=>o.id===id&&!o.planned))
const boat=sortie({x:316,y:0,z:0}),mission=recoveryFlight(boat,expedition(boat.s,initial()),()=>{})
const seen=new Set()
for(let i=0;i<1500;i++){
 const f=mission.step(.1),s=boat.s
 if(['离舰','进坞'].includes(s.phase)&&s.r<70){
  assert.equal(s.gate,1)
  assert.equal(s.x,s.berth.x)
  assert.ok(Math.abs(s.r*Math.sin(s.a)-s.berth.y)<1e-7)
  assert.ok(s.berth.y-4.51>roof+2)
  seen.add(s.phase)
 }
 if(f.done)break
}
assert.equal(seen.size,2)
assert.ok(boat.s.locked)
