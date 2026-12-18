import assert from 'node:assert/strict'
import {samples,review,sorted,held,classify,check} from './quarantine.js'
import {cargoCell,finish} from './cargoCell.js'
import {Vector3} from 'three'

const cell=cargoCell()
const {root,crate}=cell,carrier=root.getObjectByName('C / 待检')
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7)
const unknown={seal:true,ice:23,metal:12}
assert.equal(classify(unknown).lane,0)
assert.deepEqual(samples.map(s=>classify(s).lane),[-1,1,0])
const rig=root.getObjectByName('Q01 / 封闭扫描舱')
const nodes=[]
rig.traverse(g=>{if(g.userData.physics?.joint)nodes.push(g)})
assert.equal(nodes.length,5)
for(const sample of [...samples,unknown]){
 const lane=classify(sample).lane
 const wait=check(100,sample)
 assert.equal(wait.limit,review);near(wait.z,-2.5)
 for(const decision of ['hold','release']){
  const pass=decision==='release'&&!!lane
  for(let i=0;i<=held*60;i++){
   const q=cell.pose(finish,i/60,sample,decision).qc
   near(carrier.position.z,crate.position.z)
   near(carrier.position.x,crate.position.x)
   near(crate.position.y-.16,.41)
   assert.ok(!(q.entry&&q.exit))
   if(q.beam){near(q.entry+q.exit,0);near(q.z,-2.5)}
   if(!pass){near(q.exit,0);if(decision!=="hold")near(q.x,0);assert.ok(q.z>=-2.5)}
   if(Math.abs(q.z+2.025)<.26)near(q.entry,1)
   if(Math.abs(q.z+2.975)<.26)near(q.exit,1)
   if(q.x&&pass){near(q.exit,0);near(q.z,-3.55)}
   for(const m of nodes){
    const {axis,pivot,limits}=m.userData.physics.joint
    const d=m.position.clone().sub(new Vector3(...pivot)).dot(new Vector3(...axis))
    assert.ok(d>=limits[0]-1e-8&&d<=limits[1]+1e-8)
   }
  }
  const end=check(held,sample,decision)
  near(end.x,pass ? .67*lane:decision==="hold"?-2.16:0)
  if(decision==='hold'){near(end.isolation,0);near(end.limit,held)}
  if(!lane&&decision==='release')near(end.limit,review)
 }
}
cell.pose(0)
near(carrier.position.z,-1.5)
near(crate.position.x,-1.24)
