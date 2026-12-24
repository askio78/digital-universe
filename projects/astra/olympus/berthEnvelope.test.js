import assert from 'node:assert/strict'
import {fittings} from './portTransit.js'
import {riseOptions} from './harbour.js'
import {reactions,survey,exhaust,plumeGap,jetSurvey} from './berthEnvelope.js'
import {testLimits as L,travel01} from './berthSpec.js'
import {clearance} from './fleet.js'
const near=(u,v)=>assert.ok(Math.abs(u-v)<1e-6,u+' ≠ '+v)
for(const height of riseOptions){
 const fit=fittings(height),f=fit.fleet[0],base=survey(fit)
 const q=reactions(f)
 near(q.lock.span,40.8);near(q.lock.fore,800);near(q.lock.aft,800)
 assert.equal(q.issue,'');near(q.peak,.8)
 for(let trim=-12;trim<=12;trim+=.25){
  const {lock,frame}=reactions(f,1376,trim)
  for(const span of [lock,frame]){
   near(span.fore+span.aft,1376)
   near(span.aft*span.span,1376*((span===lock?20.4:12.25)+trim))
  }
 }
 assert.ok(reactions(f,2100,0).issue.includes('锁座'))
 assert.ok(reactions(f,900,13).issue.includes('支承'))
 assert.ok(reactions(f,1100,10).issue==='')
 assert.ok(reactions(f,1600,-9).issue)
 assert.throws(()=>reactions(f,0));assert.throws(()=>reactions(f,8,NaN))
 assert.equal(base.travel.distance,7)
 assert.equal(base.parked.distance,0)
 assert.equal(base.final.clear,true)
 assert.equal(base.final.name,'R02 旋转区')
 assert.ok(base.final.distance>12&&base.b1>61)
 const jets=exhaust(f,46)
 assert.equal(jets[0].x,376);near(jets[0].z,-11.95);near(jets[1].z,11.95)
 const y=f.at[1]
 const fov=survey(fit,[{name:'试验挡板',box:[426,y-46,12,3,3,3]}])
 assert.ok(fov.issue.includes('喷流区'))
 assert.ok(fov.travel.distance>clearance&&fov.final.hits[0].distance>clearance&&!fov.final.hits[1].distance)
 const slot=survey(fit,[{name:'加装件',box:[310,y-21,13,1,1,2]}])
 assert.ok(slot.issue.includes('脱离通道'))
 assert.throws(()=>survey(fit,[{box:[1,2,3,NaN,4,5]}]))
 let prev=0
 for(let i=0;i<=460;i++){
  const space=jetSurvey(fit,base.objects,i/10)
  assert.ok(space.distance>=prev-1e-6)
  if(i===460)near(space.distance,base.final.distance)
  prev=space.distance
 }
 const j=jets[0]
 near(plumeGap(j,[j.x-5,j.y,j.z,4,1,1]),3)
 near(plumeGap(j,[j.x+L.plumeLength+3,j.y,j.z,2,1,1]),2)
 // Independent dense reference for the closest point to a sloping edge.
 for(const dx of [-3,1,20,55,65,110]){
  const box=[j.x+dx,j.y+12,j.z,3,1,1]
  const got=plumeGap(j,box)
  let ref=Infinity
  for(let x=0;x<=6000;x++){
   const a=j.length*x/6000
   ref=Math.min(ref,Math.hypot(Math.max(0,Math.abs(dx-a)-1.5),Math.max(0,11.5-(j.r0+(j.r1-j.r0)*x/6000))))
  }
  assert.ok(got<=ref+1e-7&&Math.abs(got-ref)<.0001)
 }
 console.log(height+' m · '+travel01+' m translation · jet clearance '+base.final.distance.toFixed(3)+' m')
}
