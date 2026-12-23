import assert from 'node:assert/strict'
import {cells} from './hangars.js'
import {TOP} from './lift.js'
import {portTransit} from './portTransit.js'
import {power} from './engineering.js'

// Read the actual Canvas arrow transform without a WebGL renderer.
let pin
const ctx=new Proxy({
 translate(x,y){pin={x,y}},
 rotate(a){pin.a=a}
},{get:(obj,key)=>obj[key]??(()=>{})})
globalThis.document={querySelector:()=>({getContext:()=>ctx})}
const {chart,portChart}=await import('./navigation.js')
delete globalThis.document

const front={hub:201,shift:0,offset:90},aft={...front,hub:431}
const cases=[
 ...cells.flatMap(berth=>[4.4,43.5,49.1,57,60.1].map(u=>[u===4.4?324.5:berth.x,berth.d*u,{y:berth.y,boat:{berth,locked:true,seat:-1}}])),
 [309.5,12,{y:15}],[313,55,{y:15}],[309.5,0],
 [280,-18],[285,-23],[347,-29],
 [316,17,{boat:{}}],[316,43,{boat:{}}],[309,17,{boat:{wing:true}}],
 [321,39,{boat:{lower:true}}],[268,3,{station:0}],[540,8,{station:power}],
 [431,106,{rail:aft}],[201,98,{rail:front}],[191,100,{rail:front}],
 [241,101,{rail:front}],[391,99,{rail:aft}],
 [161,0],[161,-17],[161,18],[97,0],[95,0,{y:TOP}],
 [300,95,{air:{flight:true,height:12,target:1}}]
]
for(const [x,z,{y=0,air={side:Math.sign(z)},rail,station=-1,boat}={}] of cases){
 for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2,.69,-2.2]){
  function sample(step,angle){
   pin=null
   chart({x:x+step*Math.cos(angle),y,z:z+step*Math.sin(angle)},yaw,air,false,rail,station,{slots:[]},null,boat)
   return pin
  }
  const p=sample(0,yaw),c=Math.cos(p.a),s=Math.sin(p.a)
  assert.ok(p.x>5&&p.x<315&&p.y>28&&p.y<189||!boat?.berth)
  const forward=sample(.001,yaw),right=sample(.001,yaw+Math.PI/2)
  const dx=forward.x-p.x,dy=forward.y-p.y
  assert.ok(dx*c+dy*s>0&&Math.abs(dy*c-dx*s)<1e-5*Math.hypot(dx,dy),'forward '+[x,z,yaw])
  assert.ok((right.y-p.y)*c-(right.x-p.x)*s>0,'right '+[x,z,yaw])
 }
}

// Both the displayed heading and starboard motion must agree at every station.
const point={x:318,y:0,z:0},ops=portTransit(point)
for(const [stop,[x,y,z]] of Object.entries(ops.s.fit.sites)){
 if(stop.startsWith('dock'))continue
 ops.s.stop=stop
 for(const yaw of [0,Math.PI/2,-1.23]){
  const at=(distance,angle)=>{
   pin=null
   Object.assign(point,{x:x+distance*Math.cos(angle),y,z:z+distance*Math.sin(angle)})
   portChart(point,yaw,ops)
   return pin
  }
  const p=at(0,yaw),q=at(.1,yaw),r=at(.1,yaw+Math.PI/2)
  assert.ok(p.x>10&&p.y>22&&p.x<310&&p.y<186,stop)
  const c=Math.cos(p.a),s=Math.sin(p.a)
  assert.ok((q.x-p.x)*c+(q.y-p.y)*s>0,stop)
  assert.ok((r.y-p.y)*c-(r.x-p.x)*s>0,stop)
 }
}
