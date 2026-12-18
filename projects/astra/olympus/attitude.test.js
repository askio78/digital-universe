import assert from 'node:assert/strict'
import * as T from 'three'
import {attitude} from './attitude.js'
const pod=new T.Group()
const pair=[-1,1].map(face=>attitude(pod,()=>{},face,1.18))
function exhaust(...args){
 pair.forEach(run=>run(...args))
 return pod.children.flatMap(p=>{
  const flame=p.getObjectByName('姿控短焰')
  assert(flame.scale.y<.9)
  return flame.visible?[new T.Vector3(0,1,0).applyQuaternion(p.quaternion)]:[]
 })
}
assert.deepEqual(exhaust(0),[])
for(const [side,reverse] of [[0,1],[1,0],[-1,0],[.6,.8]]){
 const [lower,upper]=exhaust(0,side,reverse)
 assert(lower.y<0&&upper.y>0)
 const sum=lower.add(upper).normalize()
 assert(sum.distanceTo(new T.Vector3(side,0,reverse))<1e-6)
}
for(const lift of [-1,1]){
 const jets=exhaust(lift)
 assert.equal(jets.length,1)
 assert.equal(jets[0].y,-lift)
}
console.log('EX-01 paired gimbals, vertical isolation, plume limit OK')
