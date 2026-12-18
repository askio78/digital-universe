import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {haul,length,origin,berth,unloaded} from './keel.js'
import {cargoCell,finish} from './cargoCell.js'
import {check,samples,review} from './quarantine.js'
import {speed} from './rotation.js'
const cell=cargoCell(),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
const rotor=cell.root.getObjectByName('R02 / 后环旋转轴承')
for(const [i,k] of [-1,1].entries()){
 const sample=samples[i],machine=cell.root.getObjectByName(i?'B / 选矿压制':'A / 融冰净化')
 const product=machine.getObjectByName(i?'精矿锭':'净水转运罐')
 const residue=machine.getObjectByName('残料匣'),v=new Vector3()
 const cars=cell.root.getObjectsByProperty('name','K01 / 双座磁轨车')
 const wait=check(99,sample,'trunk')
 near(wait.limit,berth);near(wait.mill.delivery.rail.shift,0)
 let last=0
 for(let n=55*60;n<=unloaded*60;n++){
  const t=n/60,q=haul(t)
  assert.ok(q.distance>=last&&q.distance-last<=length/900+1e-6)
  last=q.distance
  if(q.velocity>0)near(q.lock,1)
  if(q.shift){near(q.velocity,0);near(q.distance,length);near(q.lock,0)}
  if(q.pin)near(q.shift,1.76)
  if(n%5)continue
  cell.pose(finish,t,sample,'unload')
  product.getWorldPosition(v);near(v.x,k*(3.38+q.shift));near(v.z,origin-q.distance)
  residue.getWorldPosition(v);near(v.x,k*(2.72+q.shift+.235));near(v.z,origin-q.distance)
  near(cars[i].position.z,v.z);near(cars[1-i].position.z,origin)
  near(cell.crate.position.z,origin);near(cell.crate.position.x,k*2.06)
 }
 const a=rotor.rotation.z
 cell.tick(2);cell.pose(finish,berth,sample,'trunk');cell.tick(3)
 near(rotor.rotation.z,a-speed*5)
}
near(haul(unloaded).pin,1)
near(check(99,samples[2],'unload').limit,review)
near(check(99,samples[2],'trunk').mill.delivery.rail.distance,0)
