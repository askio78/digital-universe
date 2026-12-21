import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {cargoCell,finish} from './cargoCell.js'
import {samples} from './quarantine.js'
import {origin,length} from './keel.js'
import {layout} from './shipPlan.js'

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
const {root,crate,pose,payload}=cargoCell(),head=root.getObjectByName('吊箱夹具')
const cars=root.getObjectsByProperty('name','K01 / 双座磁轨车')
const start=crate.position.clone()
assert.ok(layout().some(o=>o.id==='回箱吊机'&&!o.planned))
for(const i of [0,1]){
 let previous,remaining=length
 for(let n=0;n<=23*30;n++){
  const t=79+n/30
  const {back:p,lift}=pose(finish,t,samples[i],'sync').qc
  const pos=crate.position,tool=head.getWorldPosition(new Vector3())
  near(pos.x,p.boxX);near(pos.y,p.boxY);near(pos.z,p.boxZ)
  assert.equal(crate.userData.physics.massKg,4)
  if(previous)assert.ok(pos.distanceTo(previous)<.07)
  previous=pos.clone()
  if(pos.y>.570001){
   near(p.grab,1)
   near(pos.distanceTo(tool),0)
   near(crate.rotation.y,head.rotation.y)
  }
  if(pos.z>origin+.001&&pos.z<-.001)assert.ok(pos.y-.16>1.8)
  if(p.car.velocity>0){near(lift.inner,0);near(p.car.lock,0)}
  assert.ok(p.car.distance<=remaining&&remaining-p.car.distance<.26)
  remaining=p.car.distance
  near(cars[i].position.z,origin-remaining)
  near(cars[1-i].position.z,origin)
  if(t>=95.8){near(pos.distanceTo(start),0);near(crate.rotation.y,0);near(p.grab,0)}
 }
 near(remaining,0)
 near(head.getWorldPosition(new Vector3()).z,origin)
}
for(const fraction of [0,.25,.8,1]){
 payload(fraction);near(crate.userData.physics.massKg,4+16*fraction)
}
assert.equal(pose(finish,100,samples[2],'sync').qc.back,undefined)
