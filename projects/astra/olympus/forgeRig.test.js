import assert from 'node:assert/strict'
import {Group,Box3} from 'three'
import {pose} from './forgeMotion.js'
import {plate,cell,lock,frame,units,tool,sideTool,cassette,loads} from './forgeSpec.js'
import {outfitted} from './shipPlan.js'
import {buildForge} from './forgeRig.js'
import {gap} from './hades.js'
const root=new Group(),rig=buildForge(root)
const corners=m=>new Box3().setFromObject(m,true)
const toBox=b=>['x','y','z'].map(k=>(b.min[k]+b.max[k])/2).concat(['x','y','z'].map(k=>b.max[k]-b.min[k]))
const eq=(a,b)=>assert(Math.abs(a-b)<1e-6,[a,b].join(' / '))
const [X,,Z]=cell
let last,travel=0,closest=Infinity,crossing=Infinity,lens=Infinity,bot=Infinity
for(let k=0;k<=16300;k++){
 const t=k/100,q=pose(t),{arm,old,fresh,sled,inner,outer,pressure}=q
 assert(inner*outer===0)
 if(inner>0)eq(pressure,101)
 if(outer>0)eq(pressure,0)
 if(t>=31&&t<132)eq(q.scan.x,342.2)
 if(q.scan.scanning&&q.scan.count===1)lens=Math.min(lens,-1.45+1.01-.56*q.scan.extend-.21-.16-.03-(plate[1]+.021))
 if(last){
  for(const id of ['fresh','old','arm','clean','dirty']){
   const d=q[id].map((n,i)=>n-last[id][i]);assert(Math.hypot(...d)<.029,id+' '+t)
   if(id==='arm'&&d[0]){eq(arm[1],.49);crossing=Math.min(crossing,arm[1]-.011+1.63)}
  }
  travel+=Math.abs(sled-last.sled)
 }
 for(const part of [q.clean,q.dirty]){
  if(Math.abs(part[2]+27.28)<.192)eq(inner,1)
  if(Math.abs(part[2]+28.45)<.192)eq(outer,1)
 }
 if(k>=8400&&k<9150){assert.deepEqual(arm,old);eq(q.grip,1)}
 if(k>=9550&&k<10300){assert.deepEqual(arm,fresh);eq(q.grip,1)}
 const dist=gap([...q.clean,...cassette],[...q.dirty,...cassette]);closest=Math.min(closest,dist)
 assert(dist>.0299)
 if(k%50===0){
  rig.update(q,{step:k>=3100?4:0})
  rig.root.updateMatrixWorld(true)
  const b=toBox(corners(rig.bot.root))
  bot=Math.min(bot,gap(b,[arm[0],arm[1]+.079,arm[2],.42,.182,.25]))
  assert(gap(b,[...q.dirty,...cassette])>.05)
  eq(rig.old.position.y,old[1]);eq(rig.fresh.position.z,fresh[2])
  eq(rig.gates[0].position.y,inner*.39-.06)
  eq(rig.hoist.position.x,arm[0])
 }
 last=q
}
console.log("robot",bot);eq(travel,17.2);eq(lens,.236);assert(bot>.03&&bot<.3&&crossing>2)
assert.deepEqual(last.fresh,plate);assert.deepEqual(last.old,[X,-.06,Z])
assert.throws(()=>pose(-1));assert.throws(()=>pose(NaN))
assert(gap(tool,lock)===0&&gap(sideTool,lock)>.8)
const chart=outfitted().filter(row=>row.k===11)
assert.equal(chart.length,10)
assert.deepEqual(chart.filter(x=>!x.planned).map(e=>e.box),Object.values(units))
const ext=corners(rig.root)
assert(ext.min.z> -38.83&&ext.max.x<356.16&&ext.max.y<1.45&&ext.min.y> -2.45)
const load=loads()
assert(closest>load.track.mm/1000)
console.log('PASS · 16301 poses · 327 physical samples',{travel,closest,crossing,lens,bot})
