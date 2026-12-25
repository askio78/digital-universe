import assert from 'node:assert/strict'
import {Group} from 'three'
import {buildFlow,buildRack} from './flowRig.js'
import {turn,flange,runs,installed,handling,upperPort} from './flowSpec.js'
import {lengthOf} from './poseidon.js'
import {freightMeter,freightPath} from './flowJobs.js'
const root=new Group(),rig=buildFlow(root),rack=buildRack(root)
for(let i=0;i<720;i++){
 const a=-i*Math.PI/360
 rig.update({a,k:'service',m:{stroke:1},gate:i%2})
 assert.equal(rig.turn.rotation.x,a)
 assert.equal(rig.ok.visible,!rig.alarm.visible)
 assert.equal(rig.skid.position.y,-1.2)
 for(const key of ['cleanTurn','greyTurn']){
  const pts=runs[key].map(p=>turn(p,a))
  assert.ok(Math.abs(lengthOf(pts)-installed[key])<1e-7)
  assert.ok(Math.abs(Math.hypot(...pts[0].slice(1))-flange.seal)<1e-7)
  assert.ok(pts[2][0]-442>1.8)
 }
}
for(const k of ['can','residue'])for(let t=0;t<67;t+=.125){
 const j={kind:k,id:'r',t},a=-t*.16,m=freightMeter(j,a)
 const q={a,t,k,j,m,rows:[{id:'r',sector:4}]}
 rig.update(q);rack.update(q)
}
for(let sector=1;sector<=8;sector++)for(let i=0;i<12;i++){
 const rows=Array.from({length:i+1},(_,id)=>({id,sector}))
 const path=freightPath(rows,{kind:'residue',id:i})
 const penetrations=path.filter((p,n)=>n&&p[1]>=1.83&&path[n-1][1]<1.83)
 assert.deepEqual(penetrations,[handling.residue[3]])
}
for(const t of [38,40,58,61]){
 const m=freightMeter({t},0)
 assert.equal(m.velocity,0);assert.equal(m.distance,t<50?0:115)
}
assert.equal(upperPort[2],97.76)
assert.equal(handling.lane.at(-1),1.8)
console.log('双环 2 × 720 相位 · 1.20 m 下抽 · 分盘回运')
