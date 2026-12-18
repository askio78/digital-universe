import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {shelves,stocked,receive,balance} from './warehouse.js'
import {cargoCell,finish} from './cargoCell.js'
import {samples,check,review} from './quarantine.js'
const cell=cargoCell(),v=new Vector3()
const room=cell.root.getObjectByName('R02 / 后环总仓')
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
let rows=[]
for(let n=0;n<12;n++){
 const i=n%2,k=i?1:-1
 const run=t=>cell.pose(finish,t,samples[i],'shelve',[],'',0,'',rows).qc.lift
 const q=run(stocked),zone=q.spoke
 const item={id:'ship'+n,sector:zone,lane:k,product:i?122:150}
 assert.ok(!q.plan.full)
 const mill=cell.root.getObjectByName(i?'B / 选矿压制':'A / 融冰净化')
 const product=mill.getObjectByName(i?'精矿锭':'净水转运罐')
 const bin=mill.getObjectByName('残料匣')
 const tray=cell.root.getObjectsByProperty('name','成品接收座')[i]
 for(let tick=0;tick<=720;tick+=n<2?1:180){
  cell.tick(.016)
  const h=run(106+tick/60)
  assert.equal(h.spoke,zone)
  const p=h.stock.positions[0]
  if(tick>=273){
   room.worldToLocal(product.getWorldPosition(v))
   near(v.x,p.x+.16*k);near(v.y,p.y+(i?.102:.05)-.16);near(v.z,p.z)
   room.worldToLocal(bin.getWorldPosition(v))
   near(v.x,h.stock.positions[1].x+.16*k+.235*k)
   near(v.y,h.stock.positions[1].y+.015-.16)
  }
  if(tick===720){
   room.worldToLocal(tray.getWorldPosition(v))
   near(v.z,1.53);near(p.x,q.plan.targets[0].x);near(p.y,q.plan.targets[0].y)
   near(h.stock.locked,1)
  }
 }
 rows=receive(rows,item)
 assert.equal(receive(rows,item),rows)
}
assert.deepEqual(balance(rows),[90,73.2,28.8])
const full=Array.from({length:12},(_,n)=>({id:String(n),sector:1,lane:n%2?1:-1,product:130}))
assert.ok(shelves(full,1,1).full)
assert.equal(new Set(shelves(full,1,1).stored.map(x=>x.name)).size,24)
assert.throws(()=>receive(full,{...full[0],id:'overflow'}))
assert.ok(!shelves(full,2,1).full)
near(check(118,samples[2],'shelve').limit,review)
const target=cell.pose(finish,106,samples[0],'store').qc.lift.spoke
const busy=full.map(r=>({...r,sector:target}))
cell.pose(finish,79,samples[0],'unload')
const rerouted=cell.pose(finish,106,samples[0],'store',[],'',0,'',busy).qc.lift
assert.notEqual(rerouted.spoke,target)
assert.equal(rerouted.plan.full,false)
