import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {speed} from './rotation.js'
import {origin,length} from './keel.js'
import {outerStop,acceptedAt,coupling} from './ringFreight.js'
import {cargoCell,finish} from './cargoCell.js'
import {samples,check,review} from './quarantine.js'

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
const cell=cargoCell(),v=new Vector3()
const rotor=cell.root.getObjectByName('R02 / 后环旋转轴承')
const center=new Vector3(0,.36,origin-length)
const local=(obj,q)=>obj.getWorldPosition(v).sub(center).applyAxisAngle(new Vector3(0,0,1),-q.angle)
for(const [i,k] of [-1,1].entries()){
 const sample=samples[i]
 const machine=cell.root.getObjectByName(i?'B / 选矿压制':'A / 融冰净化')
 const product=machine.getObjectByName(i?'精矿锭':'净水转运罐')
 const bin=machine.getObjectByName('残料匣')
 const tray=cell.root.getObjectsByProperty('name','成品接收座')[i]
 const wait=check(110,sample,'sync')
 near(wait.limit,outerStop)
 let prior,spoke
 const inspect=t=>{
  const q=cell.pose(finish,t,sample,'store').qc.lift
  if(t>=84.1)spoke??=q.spoke
  if(spoke)assert.equal(q.spoke,spoke)
  if(q.run||q.unload){
   near(q.sync,1);near(q.lock,1)
   const stop=cell.root.getObjectByName('外环收货位 '+q.spoke)
   near(local(stop,q).x,k*100);near(v.y,0)
  }
  if(q.unload){near(q.run,1);near(q.outer,1)}
  if(q.pin)near(q.unload,1)
  if(q.depth)near(q.inner,0)
  near(local(product,q).x,k*(q.cargo+.33));near(v.z,-2.18*q.depth)
  near(v.y,i?.102:.05)
  near(local(bin,q).x,k*(q.cargo-.33+.235));near(v.z,-2.18*q.depth)
  near(local(tray,q).x,k*(q.cargo+.33))
  if(t<=87.6)near(cell.crate.position.z,origin)
  if(t>=92.8)near(cell.crate.position.z,0)
  return q
 }
 for(let n=0;n<=(acceptedAt-79)*60;n++){
  const t=79+n/60
  cell.tick(1/60)
  const q=inspect(t)
  if(prior)assert.ok(Math.abs(q.cargo-prior.cargo)<.2)
  if([86,95,102,106].includes(t)){
   const a=rotor.rotation.z
   cell.tick(12)
   const after=inspect(t)
   near(after.angle-q.angle,-12*speed);near(rotor.rotation.z-a,-12*speed)
   near(q.cargo,after.cargo)
  }
  prior=q
 }
 near(prior.cargo,100);near(prior.pin,1)
 cell.pose(finish,79,sample,'unload')
 near(product.rotation.z,0);near(tray.rotation.z,0)
}
for(let i=0;i<100;i++){
 const step=coupling(),angle=-i*3.7
 const q=step(89,angle,1)
 near(Math.sin(q.angle-angle-(q.spoke-1)*Math.PI/4),0)
}
near(check(106,samples[2],'store').limit,review)
