import assert from 'node:assert/strict'
import * as T from 'three'
import {gap} from './hades.js'
import {fittings} from './portTransit.js'
import {buildFlow} from './flowRig.js'
import {buildOre,buildOreTray} from './oreRig.js'
import {envelopes,transfer,jaw,throat,gateY,orePath} from './oreSpec.js'
import {handling,portals,returnPort} from './flowSpec.js'
import {equipped,layout} from './shipPlan.js'
import {pose} from './oreCycle.js'
import {haul} from './keel.js'
const traySize=[.58,.49,.58]
const segments=(pts,d)=>pts.slice(1).map((b,j)=>[...b.map((n,i)=>(n+pts[j][i])/2),...b.map((n,i)=>Math.abs(n-pts[j][i])+d[i])])
const nearest=(a,b)=>Math.min(...a.flatMap(x=>b.map(y=>gap(x,y))))
const extents=r=>{
 const b=r.box.slice(),c=Math.abs(Math.cos(r.angle)),s=Math.abs(Math.sin(r.angle))
 b[4]=r.box[4]*c+r.box[5]*s;b[5]=r.box[4]*s+r.box[5]*c
 return b
}
const chart=(rise=24)=>layout(fittings(rise)).filter(r=>!r.hub).map(r=>({...r,box:extents(r)}))
const flow=buildFlow(new T.Group()),travel=['can','residue'].map(k=>{
 const pts=[0,3.29,3.29+(k==='can'?6.6:7.16),k==='can'?16.44:17].map(d=>{
  const t=58+3*d/(k==='can'?16.44:17)
  flow.update({k,t,j:{},m:{},f:{},a:0})
  const g=flow.root.children.find(o=>o.children.some(v=>v.userData.indicator&&v.geometry.type==='BoxGeometry'))
  return g.position.toArray()
 })
 return segments(pts,traySize)
})
const hull=new T.Group(),rig=buildOre(hull),tray=buildOreTray(hull,true)
const {frame,port,service,spare,industrial:plant}=envelopes
const eq=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' ≠ '+b)
assert.deepEqual(frame,[323.39,-11.5,3.1,3.35,2.36,2])
assert.deepEqual(plant,[316,-16,64,36,16,26])
eq(frame[1]+frame[4]/2,port[1]-port[4]/2)
eq(returnPort[1]-returnPort[4]/2,port[1]+port[4]/2)
eq(frame[0]-.79,port[0])
const map=equipped().slice(layout().length)
assert.deepEqual(map.map(v=>v.planned),[false,false,true,true,true])
const body=new T.Box3().setFromObject(rig.body)
for(const [i,n] of ['x','y','z'].entries()){
 eq(body.min[n],frame[i]-frame[i+3]/2+(i===1?.01:0))
 eq(body.max[n],i===1?port[1]+port[4]/2:frame[i]+frame[i+3]/2)
}
eq(nearest([frame],travel.flat()),1.175);eq(nearest([port],travel.flat()),.43)
for(const rise of [18,24,30]){
 const hull=chart(rise),b1=hull.filter(q=>q.id==='B1 回运线').map(q=>q.box)
 const d=nearest([frame],b1)
 assert(d>9.32&&d<9.34)
 assert(nearest([frame,port,service,spare],hull.filter(q=>q.id!=='LC-01 回送').map(q=>q.box))>0)
}
const margin=.02
for(let n=0;n<=600;n++){
 const t=64+n/100,{y,first,second}=transfer(t)
 assert(!(first&&second))
 for(const [i,h] of gateY.entries())if(Math.abs(y-h)<jaw[1]/2+.019+margin){
  assert((i?second:first)*throat>jaw[2]+2*margin)
 }
 assert((throat-jaw[0])/2-margin>=.04999)
}
for(const k of ['metal','tail'])for(let i=0;i<(k==='metal'?6:12);i++){
 const slot={sector:4,m:i,r:i},path=orePath(slot,k)
 eq(path[1][1]-path[0][1],.045)
 assert(nearest(segments(path,jaw),[handling.work,handling.shift,handling.wait,handling.lane])>0)
 for(const a of [0,2]){
  eq(path[4][a],portals.residue[a])
  assert((portals.residue[a+3]-jaw[a])/2-margin>.0599)
 }
 for(let n=0;n<780;n++){
  const t=n/10,o={slot,job:{kind:k,t}},m=pose(o,.1),q={o,m,k,t,slot}
  tray.update(q);rig.update(q)
  const p=tray.pairs[+(k==='tail')].tray
  assert(p.visible!==rig.loads[+(k==='tail')].visible)
  if(t===0)eq(p.position.distanceTo(new T.Vector3(...path[0])),0)
  if(t===69.5)eq(rig.loads[+(k==='tail')].position.y,-.146)
 }
}
const acceleration=haul(63).velocity/3
eq(acceleration,115/45)
assert(20*acceleration<52)
console.log('PASS · hull, B1, W05, S04 ×18, doors, jaws, tolerance and 20 kg K01 brake load',20*acceleration,'N')
