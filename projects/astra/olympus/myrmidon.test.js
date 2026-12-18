import assert from 'node:assert/strict'
import * as T from 'three'
import {cycle,handling,myrmidon} from './myrmidon.js'
import {arrival,completion,route} from './freight.js'
const bot=myrmidon(),hands=[],wheels=[]
bot.root.traverse(o=>{
 if(o.name==='夹爪')hands.push(o)
 if(o.name==='磁吸轮')wheels.push(o)
})
assert.equal(hands.length,2);assert.equal(wheels.length,4)
const height=new T.Box3().setFromObject(bot.root,true).getSize(new T.Vector3()).y
assert(height>=.59&&height<=.62)
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b)
bot.root.rotation.y=-Math.PI/2
for(let n=0;n<=cycle*60;n++){
 const {robot:q,sample,couple,fill}=route(arrival+n/60)
 bot.root.position.set(.62,-5.61,q.z);bot.pose(q)
 bot.root.updateMatrixWorld()
 if(q.carrying){
  for(const [i,g] of hands.entries()){
   const p=g.localToWorld(new T.Vector3((i?-.045:.045),0,0))
   near(p.x,sample.x);near(p.y,sample.y);near(Math.abs(p.z-sample.z),.183)
  }
 }
 if(sample.z>16.5&&sample.z<18){
  assert(q.carrying);near(q.grip,1)
  assert(sample.y-.2> -5.15)
 }
 if(couple||fill){
  near(q.grip,0);near(sample.z,16.5);near(sample.y,-5.04)
 }
}
assert.deepEqual(handling(0).sample,route(arrival).sample)
near(route(completion).robot.dock,1);near(route(completion).robot.z,15)
assert.equal(route(completion).robot.stage,'待命')
console.log('MYR-01: 60 Hz grip contact, 95 mm clearance, handoff and docking OK')
