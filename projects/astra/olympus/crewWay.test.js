import assert from 'node:assert/strict'
import {walkway,inWay,gates,entry,span} from './crewWay.js'
import {sections} from './atlas.js'
import {proposals} from './keelPlan.js'
const p={x:entry,y:0,z:-1.18},way=walkway()
const walk=(n,x,z)=>{
 for(let i=0;i<n;i++){
  way.move(p,x,z);way.tick(p,.1)
  if(way.open.every(v=>v>0))assert.fail('Both doors opening together')
 }
}
way.move(p,0,-20)
assert.ok(p.z>=gates[0]+.5)
walk(12,0,0)
assert.equal(way.open[0],1)
walk(2,0,-.36);walk(40,0,0)
assert.equal(way.open[0],1)
walk(40,0,-.45)
assert.ok(inWay(p)&&p.z>=-20&&p.z< -19.9)
way.move(p,0,-18.5-p.z)
walk(210,-.45,0)
assert.ok(p.x>span[0]&&p.x<span[0]+.7)
walk(6,0,.45)
assert.ok(p.z<=-16.98)
way.move(p,0,-18.5-p.z)
walk(400,.45,0)
assert.ok(p.x<span[1]&&p.x>span[1]-.7)
walk(179,-.45,0);way.move(p,entry-p.x,0)
walk(40,0,.45)
assert.ok(!inWay(p))
walk(10,0,0)
assert.deepEqual(way.open,[0,0,0,0,0,0])
assert.ok(!inWay({...p,z:-10,y:30}))
assert.equal(proposals[0][4][1][3]*3,span[1]-span[0])
assert.equal(sections.length,42)
assert.deepEqual(sections.find(([name])=>name==='AS 医疗段').slice(1,6),[151,100,22,12,-1.7])
assert.deepEqual(sections.filter(([n])=>n.startsWith('P-01')).map(s=>s.slice(0,6)),[['P-01 固定管',331,-10,34,37,-11.3]])
for(const name of ['前集结站','后集结站','舰桥应急井','主轴隔离段','机库撤离闸'])assert.ok(sections.some(s=>s[0]===name))
assert.deepEqual(sections.filter(([n])=>/^(X02|HAD)/.test(n)).map(q=>q[0]),['X02 接收层','X02 双井','HAD-01 侧取'])
assert.deepEqual(sections.slice(-2).map(s=>s[0]),['动力配电台','舰桥应急席'])
assert.equal(sections.filter(([n])=>/^H[LR] /.test(n)).length,4)
assert.deepEqual(sections.filter(([name])=>name.startsWith('B1')).map(s=>s[0]),['B1 接收间','B1 回运线'])
for(const [name,x,z,w,d,y,desc,hub] of sections){
 assert.ok(name&&[x,z,w,d,y].every(Number.isFinite)&&w>0&&d>0)
 assert.ok(typeof desc==='string'&&[201,431,undefined].includes(hub))
}
