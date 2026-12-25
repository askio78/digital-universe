// Only compare the affected layouts. This script does not apply the drawing.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import * as T from 'three'
import * as p from './plan.js'
import {seal,end,limit} from '../../olympus/crossLine.js'
import {layout} from '../../olympus/shipPlan.js'
import {circuits,batch} from '../../olympus/recycling.js'
import {coupling} from '../../olympus/ringFreight.js'
import {length as k1} from '../../olympus/keel.js'
import {swept} from '../../olympus/pilotSpec.js'
import {clearLoop} from '../../olympus/loop.js'
import {initial,decode,encode,deposit} from '../../olympus/water.js'
import {shelves,balance} from '../../olympus/warehouse.js'
import {queueFor,signReturn} from '../../olympus/recovery.js'
const {clean,grey,cleanTurn,greyTurn,branch,pilot,points,wet,dry,joint,flange,walks}=p
assert.deepEqual([seal,end,limit,k1],[40,64,4,115])
assert.equal(p.metres(pilot),'67.19 m')
assert.equal(p.metres(points),'72.89 m')
assert.deepEqual(branch.at(-1),joint)
assert.ok(pilot[4][0]<joint[0]&&joint[0]<pilot[3][0])
assert.deepEqual(joint.slice(1),pilot[4].slice(1))
assert.deepEqual(p.takeoff[0],pilot[4])
assert.ok(walks.every(w=>w.cost>0 && Math.abs(w.reverse-w.cost)<.01))
assert.ok(walks.find(w=>w.b==='E02').ids.includes('R02-car'))
assert.ok(walks.at(-1).ids.includes('R01-car'))
assert.deepEqual(circuits.map(c=>batch-c.yield-c.held),[1,1,2])
assert.equal(flange.old,5.8)
assert.ok(flange.axis<flange.inner&&flange.pitch>flange.width&&flange.old<flange.axis)
assert.ok(flange.inner+.2<flange.seal&&flange.seal+.2<flange.outer)
assert.deepEqual(p.spareSeats.map(s=>s.x.toFixed(2)),['438.58','439.82'])
assert.ok(p.spareSeats.every(({x})=>x-dry>flange.width&&x+flange.width/2<449))
assert.ok(flange.outer+flange.stroke+.16<greyTurn[1][2])
assert.equal(p.speed,.16)
for(const [x,f,m] of [[wet,clean,cleanTurn],[dry,grey,greyTurn]]){
 assert.deepEqual(f[0],[x,Math.sign(f[0][1])*flange.seal,0])
 assert.deepEqual(m[0],[x,0,flange.seal])
 for(let i=0;i<720;i++){
  const u=p.turn(m[0],-Math.PI*i/360)
  assert.ok(u[0]===x&&Math.abs(Math.hypot(u[1],u[2])-flange.seal)<1e-9)
  assert.ok(Math.abs(p.lengthOf(m.map(v=>p.turn(v,-Math.PI*i/360)))-p.lengthOf(m))<1e-9)
 }
}
assert.deepEqual(greyTurn.at(-1),p.labs[0])
assert.deepEqual(grey.at(-1),p.receiver.slice(0,3))
for(const k of [-1,1]){
 const dock=coupling()
 const a=dock(84,0,k),b=dock(90,-6*p.speed,k),c=dock(106,-22*p.speed,k)
 assert.equal(a.lock,0)
 assert.equal(b.lock,1)
 assert.ok(c.spoke>0 && c.cargo===100 && c.radial===98.2)
}
// Unrolled service deck. Sample the walkable centres with generous edge points.
const H=p.handling
for(const id of ['wait','work','shift','lane']){
 const [x,,z,a,,d]=H[id]
 for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
  assert.equal(clearLoop(x+a*i/16,z-100+d*j/16,true,1),true,id)
 }
}
assert.ok(H.work[2]+H.work[5]/2<H.lane[2]-H.lane[5]/2)
assert.ok(H.shift[2]+H.shift[5]/2<H.lane[2]-H.lane[5]/2)
for(let a=0;a<=7;a+=.125)assert.ok(clearLoop(0,a,true,1))
for(let x=12;x<=60;x+=.25)for(const z of [-1,0,1])assert.notEqual(clearLoop(-x,z,false,1),false)
assert.deepEqual(p.spaces.map(r=>-r[1]),[18,30,42,54])
assert.ok(2*p.reserveHome.rooms>=p.reserveHome.crew+p.reserveHome.owner)
assert.ok(H.can[3][2]-.30>107.82&&H.can[3][2]+.30<108.48)
assert.ok(Math.abs(H.residue[0][0]-1.386)<1e-8)
assert.ok(Math.abs(H.can[0][1]-(.365+.87))<1e-8)
assert.deepEqual(p.cleanTurn.at(-1),[p.pump[0],0,97.76])
assert.ok(Math.abs(p.cleanTurn.at(-1)[0]-(431+H.can[0][2]-100))<1e-8)
// Use existing warehouse functions to replay one original unit. No new stock model.
const stock={...initial(),ice:20,total:20}
const row={id:'review-017',sector:4,lane:-1,product:150}
deposit(stock,row)
assert.deepEqual(balance(stock.r02),[15,0,1])
assert.throws(()=>deposit({...stock,ice:16},row),/重复入库/)
stock.r02[0].sent=[5,5,5];stock.loops=[2,2,2]
const queue=queueFor(stock.r02,stock,-1)
assert.ok(queue.some(t=>t.i===3))
for(const task of queue){
 assert.equal(signReturn(stock.r02,stock,task,task.seal-.001),false)
 assert.equal(signReturn(stock.r02,stock,task,task.seal),true)
 assert.equal(signReturn(stock.r02,stock,task,task.end),false)
}
assert.deepEqual(balance(stock.r02),[0,0,1])
assert.deepEqual(decode(encode(stock)),stock)
assert.equal(stock.r02[0].retired,1)
assert.deepEqual(shelves(stock.r02,4,-1).targets.map(a=>a.name),['W-01','R-02'])
console.log('PASS · R02 crew spaces, R01 centre route, W05 sample, 15 + 1 kg, return replay and preserved residue')
const src=process.argv[2]
if(src){
 const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>({addColorStop(){}}))})
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 const {baseline}=await import('../hades-043/baseline.js')
 const b=baseline(true)
 function mesh(name,obj){
  const data=[],v=new T.Vector3(),inst=new T.Matrix4()
  obj.updateWorldMatrix(true,true)
  obj.traverseVisible(o=>{
   if(!o.isMesh)return
   const a=o.geometry.attributes.position,idx=o.geometry.index,w=o.matrixWorld.clone()
   for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
    if(o.isInstancedMesh){o.getMatrixAt(i,inst);w.copy(o.matrixWorld).multiply(inst)}
    if(name==='stationary'){
     if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
     const b=o.geometry.boundingBox.clone().applyMatrix4(w)
     if(b.max.x<425||b.min.x>452)continue
    }
    for(let j=0;j<(idx?.count??a.count);j++){
     v.fromBufferAttribute(a,idx?idx.getX(j):j).applyMatrix4(w)
     data.push(v.x,v.y,v.z)
    }
   }
  })
  assert.ok(data.length>0&&data.every(Number.isFinite))
  writeFileSync(join(src,name+'.bin'),new Float64Array(data))
 }
 mesh('rear',b.rings[1]);mesh('stator',b.stages[2][0])
 for(const ring of b.rings)ring.visible=false
 mesh('stationary',b.root)
 const hall=new T.Group()
 const {idleHall}=await import('./hall.js')
 mesh('depot',idleHall(hall))
 const fixed=layout().filter(l=>['K01','主轴','M01','L03','短颈检修层','径向接驳','W05 清洗座','W05 取罐轨','总仓巡检廊','接驳厅','E02 滴灌回收','W06 育苗回运'].includes(l.id))
 writeFileSync(join(src,'plan.json'),JSON.stringify({...p,fixed,sweeps:['feed','drain','receiver'].map(swept)}))
}
console.log('PASS · M01 / P-01 tee, B1 4 seats, two ports × 720 phases, 9 return pairs, cargo handoff source and local ledgers')
