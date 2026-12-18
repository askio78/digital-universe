import assert from 'node:assert/strict'
import * as T from 'three'
import {trim} from './pulse.js'
import {attitude} from './attitude.js'

for(const fps of [10,30,60,90,144]){
 const run=trim(),dt=1/fps
 let distance=0,burns=0,lit=false,last=0
 for(let n=0;n<2*fps;n++){
  const pulse=run(dt,0,1,0)
  assert(pulse.speed>=last-1e-9&&pulse.speed<=1.000001)
  if(pulse.mode==='脉冲微调'){
   if(pulse.fire&&!lit)burns++
   assert.equal(pulse.open,0)
  }
  lit=pulse.fire;last=pulse.speed;distance+=dt*last
 }
 assert.equal(burns,3)
 assert(Math.abs(distance-1.279)<1e-8)
 assert.equal(run(dt,0,-1,0).open,0)
 assert.equal(run(dt,0,0,0),null)
 assert(run(dt,0,-1,0).speed<.04)
}
const pod=new T.Group(),jet=attitude(pod,()=>{},-1,1.18)
const nozzle=pod.children[0],flame=pod.getObjectByName('姿控短焰'),run=trim()
function step(){
 const p=run(.1,0,0,1)
 jet(p.speed,0,0,p)
 return flame.visible
}
assert(step())
const width=nozzle.scale.x,length=flame.scale.y
assert(!step())
assert(step())
for(let i=0;i<10;i++)step()
assert(flame.visible&&flame.scale.y>length*2&&nozzle.scale.x>width)
jet(0);assert(!flame.visible)
console.log('Pulse timing, travel, aperture and cutoff OK')
