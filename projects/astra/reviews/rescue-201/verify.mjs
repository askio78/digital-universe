// Read-only design audit. Nothing from this file is bundled into the flight build.
import assert from 'node:assert/strict'
import {inspect} from '../zeus-050/envelopes.mjs'
import {passages} from '../../olympus/passages.js'
import {loadCase} from '../../olympus/zeusBays.js'
import {cells,positionOf} from '../../olympus/hangars.js'
import {bays,budget,condition,release,rescue,airlock,cable,boxes,sweep,rises,fleet,footprint,ledger,correction,length,vols,rnd,P} from './design.js'
import {trim,pages} from './pages.js'
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,[x,y].join(' vs '))
const g=passages(undefined,undefined,true,true,true)
const graph=new Map([...g.nodes].map(([id,p])=>[id,new Set(p.edges.map(e=>e.to.id))]))
const pos=new Map([...g.nodes].map(([id,p])=>[id,[p.x,p.z]]))
function link(a,b){graph.get(a).add(b);graph.get(b).add(a)}
function path(a,b,block=[]){
 const deny=new Set(block)
 if(deny.has(a))return []
 const queue=[[a]],seen=new Set([a])
 for(const walk of queue){
  const p=walk.at(-1)
  if(p===b)return walk
  for(const q of graph.get(p))if(!deny.has(q)&&!seen.has(q)){seen.add(q);queue.push([...walk,q])}
 }
 return []
}
const healthy=()=>g.places.every(q=>path('ax100',q.id).length&&path(q.id,'ax100').length)
assert(healthy());assert.equal(g.places.length,133)
const isolate=[...g.nodes.values()].filter(q=>q.plane==='axis'&&q.x>=112&&q.x<=152&&q.z===0).map(q=>q.id)
const ends=['ax100','ax161'],cores=['zeusCore','athenaCore']
for(const core of cores)for(const end of ends)assert(!path(core,end,isolate).length)
const routes=[],test=boxes(),wire={}
for(const {i,id,xr,d,stop,...rest} of bays){
 const a=id+'3',old=i?'ax150':'ax114',end='ax'+stop,safe=a+'safe'
 assert(graph.get(old).delete(end)&&graph.get(end).delete(old))
 let prev=i?'A2door':'Z1door'
 for(const [suffix,z] of [['turn',6.5],['inner',4.9],['outer',2.5],['safe',0]]){
  const key=a+suffix;pos.set(key,[xr,d*z]);graph.set(key,new Set());link(prev,key);prev=key
 }
 link(safe,old);link(safe,end)
 const pts=cable(bays[i]);wire[id]={m:rnd(length(pts)),pts}
 for(let j=1;j<pts.length;j++)test[id+'-cable'+j]=sweep(pts[j-1],pts[j])
}
assert(healthy())
for(const [i,core] of cores.entries()){
 const end=ends[i],out=path(core,end,isolate),back=path(end,core,isolate)
 assert(out.length>0);assert.deepEqual(out,[...back].reverse())
 assert(!path(core,end,[...isolate,bays[i].id+'3outer']).length)
 assert(path(cores[1-i],ends[1-i],[...isolate,bays[i].id+'3outer']).length)
 for(const e of ends)assert(!path(core,e,[...isolate,'A3safe','Z3safe']).length)
 const m=length(out.map(id=>pos.get(id)));near(m,i?21.5:24.5);routes.push({out,back,m})
}
assert(routes[0].out.every(x=>!routes[1].out.includes(x)))
const denied=[{a:P-1},{b:P+1},{a:P-.2,b:P+.2},{o:19.49},{ob:23.51},{smoke:.005},{other:1},{mate:true},{signal:false},{local:false},{occupied:true},{jammed:true},{hold:4.99},{signs:1},{b:NaN}]
assert(release()&&denied.every(k=>!release(k)))
for(let n=0;n<=2800;n++){
 const {inner,outer,z}=airlock(n/100)
 assert(!inner||!outer)
 if(Math.abs(z-4.9)<footprint.fold/2)near(inner,1)
 if(Math.abs(z-2.5)<footprint.fold/2)near(outer,1)
}
assert(footprint.fold<2.4&&footprint.width<1.6&&footprint.swing<2.4)
assert(!condition(67).canCheck&&condition(68).canCheck&&!condition(61,1).canCheck&&condition(62,1).canCheck&&!condition(80,2).canCheck)
assert(rescue(270).credit&&!rescue(269).credit&&rescue(234,1).credit&&!rescue(233,1).credit)
assert(!rescue(360,2).credit&&rescue(300,2).air===0)
const endurance=[0,1,2,3].map(k=>budget(k).map(a=>a.seconds))
assert.deepEqual(endurance[0],[1920,2160,3600,3510])
assert(endurance[1][0]<1800&&endurance[2][2]<1800&&endurance[3][0]<60)
const old=loadCase();near(old.about340,trim(0).long);near(old.mass,trim(0).mass)
near(trim(2,correction*1000).cross,0);near(trim(2,correction*1000).mass,12.15)
// A point reference about [340,0,0]. Supply real masses, intrinsic inertia and
// the ship's base tensor before deriving a CG or issuing a manoeuvre clearance.
function moments(parts){
 const f=[0,0,0],I=[0,0,0,0,0,0]
 let mass=0
 for(const [name,m,x,y,z] of parts){
  mass+=m;const u=x-340
  ;[u,y,z].forEach((v,j)=>f[j]+=v*m)
  ;[y*y+z*z,u*u+z*z,u*u+y*y,-u*y,-u*z,-y*z].forEach((v,j)=>I[j]+=v*m)
 }
 return [mass,...f,...I].map(v=>rnd(v,6))
}
const parts=ledger().parts
near(moments(parts)[1],trim(1).long);near(moments(parts)[3],trim(1).cross)
const k1=[...g.places].filter(p=>/^K[AB]\d$/.test(p.id))
assert.equal(k1.length,4)
const cases=[]
for(const rise of rises)for(let mask=0;mask<8;mask++)for(let hd=0;hd<4;hd++)for(let kd=0;kd<2;kd++){
 const ps=fleet(rise).map((p,i)=>['child'+i,1,...p]).filter((p,i)=>mask&(1<<i))
 for(const p of cells)if(hd&(p.d===1?1:2))ps.push([p.id,1,...positionOf(p)])
 if(kd)for(const p of k1)ps.push([p.id,1,p.x,0,p.z])
 const v=moments(ps);assert(v.every(Number.isFinite));cases.push([rise,mask,hd,kd,...v])
}
assert.equal(cases.length,192)
test.rejected=[155,-.15,-6.5,3.95,3,2.42]
const hits=inspect(test)
const conflict=Object.keys(hits).filter(n=>Object.values(hits[n]).some(Boolean)).sort()
assert.deepEqual(conflict,['A-cable3','A-cable6','A-wall','Z-cable6','Z-wall','rejected'])
console.log(JSON.stringify({status:'REVIEW ONLY / V0.50.1 unchanged',modes:pages.reduce((n,p)=>n+p.modes.length,0),
 destinations:g.places.length,isolate,routes,vols,denials:denied.length,airlockSamples:2801,footprint,
 transferSeconds:[rescue(0).finish,rescue(0,1).finish],endurance,wire,hits,
 trim:{current:trim(0),parts,proposed:trim(1),transferTonnes:correction,after:trim(2,correction*1000)},
 sensitivity:{description:'1 t per marker. No base ship or intrinsic inertia. K1 service points only. No flight clearance.',
 fields:'rise, child bits 1/2/4, hangar port/starboard bits 1/2, K1 all, t, first X-340/Y/Z (t m), Ixx Iyy Izz Ixy Ixz Iyz (t m2)',cases}},null,1))
