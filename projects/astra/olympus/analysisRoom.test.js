import assert from 'node:assert/strict'
import {span,walkway,inWay,links} from './crewWay.js'
import {clearLab,atLabScreen,report} from './analysisRoom.js'
import {engineering} from './engineering.js'
import {layout} from './shipPlan.js'
const eng=engineering()
assert.equal(span[1]-span[0],156)
for(const x of [268,364]){
 assert.equal(eng.occupied({x,z:-18.5,y:0}),-1)
 assert.equal(inWay({x,z:-8,y:0}),false)
}
for(const x of links){
 const p={x,z:0,y:0},way=walkway()
 for(const d of [-1,1]){
  for(let i=0;i<62;i++){
   way.move(p,0,.38*d);way.tick(p,.1)
   assert.ok(way.open.filter(v=>v>0).length<=1)
  }
  assert.equal(inWay(p),d===-1)
  assert.ok(d===1?p.z>0:p.z< -18)
 }
}
assert.equal(clearLab(285,-20.5,0),false)
assert.equal(clearLab(285,-20.5,1),true)
for(const [x,z] of [[279,-24],[291,-24],[285,-26],[289,-21.5]])assert.equal(clearLab(x,z,1),false)
assert.ok(atLabScreen({x:285,y:0,z:-23}))
const rows=[1,4,4].map(sector=>({sector,lane:-1,product:150}))
assert.deepEqual(report(rows),{counts:[1,0,0,2,0,0,0,0],water:45,waste:3})
assert.ok(layout().some(p=>p.id==='M01'&&!p.planned))
