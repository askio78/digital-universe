import assert from 'node:assert/strict'
import {groups,layout,ringPoint} from './shipPlan.js'
import {proposals} from './keelPlan.js'
const parts=layout(),by=name=>parts.filter(p=>p.id===name)
for(const p of parts){
 assert.ok(groups[p.k]&&p.box.length===6&&p.box.every(Number.isFinite))
 assert.ok(p.box.slice(3).every(v=>v>0))
 if(p.hub)assert.ok([201,431].includes(p.hub))
}
assert.deepEqual(by('G01').filter(p=>!p.planned).map(p=>p.box),proposals[0][4])
assert.equal(by('单人舱').length,8)
assert.equal(parts.filter(p=>p.hub===431&&/^S0[1-8]$/.test(p.id)).length,8)
for(const arc of [-22.5,0,13.125]){
 const [x,y,z]=ringPoint(431,arc,10)
 assert.ok(x===441&&Math.abs(Math.hypot(y,z)-100)<1e-8)
}
assert.equal(by('主轴')[0].box[3],432)
assert.equal(by('K01')[0].box[3],115)
for(const name of ['L02','坞顶通道','O1'])assert.equal(by(name)[0].planned,false)
