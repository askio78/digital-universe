import * as T from 'three'
import {bayX} from './stockWalk.js'
import {ease} from './terrain.js'
import {origin,length} from './keel.js'

// R02 deck coordinates. Looking aft, +x is left. Leave a central sightline.
export const receiverZ=117.2, receiverY=-.28
export function socket(id,kind,i){
 const row=(kind===1?2:0)+Math.floor(i/3)
 const col=kind===2?i%3:2-i%3
 return new T.Vector3(bayX(id)+(kind===2?-1:1)*(.489+.523*col),.578-.616*row,109.98)
}
// Rigid frame change shared by the arriving vehicle, its payloads and the lens.
export function deckFrame(h){
 const center=h.world(100,0,0).add(new T.Vector3(0,.36,origin-length))
 return new T.Matrix4().makeTranslation(431+bayX(h.spoke),receiverY,receiverZ)
  .multiply(new T.Matrix4().makeRotationY(Math.PI))
  .multiply(new T.Matrix4().makeRotationZ(-h.angle-h.k*Math.PI/2))
  .multiply(new T.Matrix4().makeTranslation(-center.x,-center.y,-center.z))
}
export function approach(t,h,j){
 const slot=h.plan.targets[j],end=socket(h.spoke,slot.kind,slot.i)
 const x=bayX(h.spoke)-h.k*.16
 const split=ease((t-110.65)/1.85),lift=ease((t-112.5)/1.85),feed=ease((t-114.35)/2.55)
 return new T.Vector3(x+(end.x-x)*split,
  T.MathUtils.lerp(receiverY+(j?.33:-.33),end.y,lift),
  T.MathUtils.lerp(receiverZ-2.65,end.z,feed))
}
export function alignLoads(t,h){
 if(t<110.65)return
 h.stock.positions.forEach((p,j)=>{
  const dest=approach(t,h,j)
  p.set(bayX(h.spoke)-dest.x-h.k*.16,dest.y-receiverY,receiverZ-dest.z)
 })
}
export function guide(cam,h,t){
 const frame=deckFrame(h),x=431+bayX(h.spoke)
 cam.applyMatrix4(frame)
 const original=cam.position.clone(),orientation=cam.quaternion.clone()
 const roll=ease((t-106)/4.65),back=ease((t-110.65)/3.5)
 const y=T.MathUtils.lerp(receiverY-h.k*.4788,-.05,roll)
 cam.position.set(x,y,113-1.05*roll-5.86*back)
 cam.up.set(-Math.sin(h.k*Math.PI/2*(1-roll)),Math.cos(Math.PI/2*(1-roll)),0)
 cam.lookAt(x,y-.085*back,cam.position.z+1)
 const transition=1-ease((t-102)/4)
 cam.position.lerp(original,transition);cam.quaternion.slerp(orientation,transition)
 cam.fov=T.MathUtils.lerp(cam.aspect<1?84:52,74,roll)
 return frame
}
