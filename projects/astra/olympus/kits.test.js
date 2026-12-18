import assert from 'node:assert/strict'
import * as T from 'three'
import {equipment} from './equipment.js'
import {seats} from './sortie.js'
const craft=new T.Group()
function box(g,c,x,y,z,w,h,d){
 const m=new T.Mesh(new T.BoxGeometry(w,h,d))
 m.position.set(x,y,z);g.add(m)
}
const kits=equipment(craft,box,()=>{})
assert.equal(kits.rows.length,6)
assert.equal(kits.rows.length,seats.length)
const trays=kits.rows.flat()
const bounds=trays.map(g=>new T.Box3().setFromObject(g,true))
for(const [i,g] of trays.entries()){
 g.updateWorldMatrix(true,true)
 const box=new T.Box3().setFromObject(g,true)
 assert(box.max.x< -1.43&&box.min.x> -2.16)
 assert(box.min.z> -5.63&&box.max.z< -2.55)
 assert(box.min.y> -1.69&&box.max.y<1)
 assert(g.name.endsWith(seats[Math.floor(i/2)].name.slice(0,2)))
 bounds[i]=box
 for(const other of bounds.slice(0,i))assert(!other.intersectsBox(box))
}
for(let i=0;i<6;i++){
 kits.select(i)
 for(let n=0;n<60;n++){
  kits.draw(1/60)
  assert(kits.rows.filter(([a])=>a.position.z>0).length<=1)
  for(const [a,b] of kits.rows)assert.equal(a.position.z,b.position.z)
 }
 for(const g of kits.rows[i]){
  assert.equal(g.position.z,.383)
  g.updateWorldMatrix(true,true)
  assert(new T.Box3().setFromObject(g,true).max.x< -1.05)
 }
}
kits.select(5);kits.draw(.5)
assert(trays.every(g=>!g.position.z))
console.log('E01 + E02: six paired kits, clear aisle, sequential retraction OK')
