import assert from 'node:assert/strict'
import {samples,check,review,sorted} from './quarantine.js'
import {complete} from './refining.js'
import {cargoCell,finish,standard} from './cargoCell.js'

const cell=cargoCell()
for(const [i,sample] of samples.entries()){
 const end=check(complete,sample,'refine')
 if(i===2){
  assert.equal(end.limit,review)
  assert.equal(end.mill.travel+end.mill.fill+end.mill.product,0)
  continue
 }
 assert.equal(check(complete,sample,'release').limit,sorted)
 assert.equal(end.mill.product,[150,122][i])
 assert.equal(end.mill.product+end.mill.residue,160)
 assert.equal(end.mill.dock,0)
 for(let frame=0;frame<=60*complete;frame++){
  const q=check(frame/60,sample,'refine')
  const m=q.mill
  if(m.travel)assert.deepEqual([q.x,q.entry,q.exit],[m.lane*.67,0,0])
  if(m.dock)assert.equal(m.travel,1)
  if(m.fill>0&&m.fill<1)assert.equal(m.dock,1)
  if(m.eject)assert.equal(m.ram,0)
 }
 for(const t of [complete,sorted,complete,0]){
  const q=cell.pose(finish,t,sample,'refine').qc
  assert.equal(cell.crate.position.z,q.z)
  assert.equal(cell.crate.userData.physics.massKg,t===complete?4:20)
  assert.equal(standard.massKg,20)
 }
}
