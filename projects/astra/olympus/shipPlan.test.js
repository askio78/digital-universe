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

// Flight and freight plots are tied to the commissioned coordinates, never
// to the 24 illustrative placeholders in the superseded hangar proposal.
import {cells,levels,hoists,prefix,positionOf,serviceBox} from './hangars.js'
assert.equal(cells.length,16)
assert.equal(new Set(cells.map(q=>q.id)).size,16)
for(const b of cells){
 const a=by(b.id)
 assert.equal(a.length,1)
 assert.equal(a[0].planned,false)
 assert.equal(a[0].k,4)
 assert.deepEqual(a[0].box.slice(0,3),positionOf(b))
 assert.equal(by(b.id+' 转运')[0].k,5)
}
for(const d of [1,-1]){
 const id=prefix(d)
 for(const [i,x] of hoists.entries())assert.equal(by(id+(i?' 备用梯':' 主梯'))[0].box[0],x)
 assert.deepEqual(by(id+' 通高机务')[0].box,serviceBox(d))
 assert.equal(by(id+' 人员桥').length,levels.length*hoists.length)
 assert.equal(by(id+' 货梯').length,1)
 assert.equal(by(id+' 卸料轨').length,levels.length)
}
assert.equal(by('D01').length,0)
assert.equal(by('LC-01').length,1)
assert.equal(by('双舷横轨').length,1)
