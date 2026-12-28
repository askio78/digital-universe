// Reproducible checks for the separate design review. No ship save or launch.
import assert from 'node:assert/strict'
import * as D from './design.js'
import {readShip,box3} from './survey.mjs'
import {passages} from '../../olympus/passages.js'
import {ratings as R} from '../../olympus/powerSpec.js'
import {pages} from './pages.js'
const {scan,parts,sha}=await readShip()
assert.equal(sha,'0583221f2fb1d27259a151f16a1ed8747c543654f3f3d0c2dff2873ae0ad0516')
const {sides,pod,sleeve,pedestal,sweep,folds,pitch,solar,ledger,service,minFeed,F,A,X}=D
const round=x=>+x.toFixed(8)
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,[x,y].join(' ≠ '))
const clear=[],conflicts=[]
for(const d of sides){
 for(const [name,b]of [['pod',pod(d)],['inflated',[479,0,51*d,48,20,22]],['pedestal',pedestal(d)],['fold',sweep(d)],['exchange',[479,0,71*d,31,14,24]]]){
  const hits=scan(b)
  assert.deepEqual(hits,{},name)
  clear.push({name,b,hits})
 }
 for(const x of [F,A]){
  const b=sleeve(x,d),hits=scan(b)
  assert(hits['动力舱']>0)
  assert(!Object.keys(hits).some(k=>/散热|重力环/.test(k)))
  assert.equal(Object.keys(hits).some(k=>k.includes('承力节点')),x===F)
  conflicts.push({b,hits})
 }
 const bounds=box3(sweep(d))
 for(let t=0;t<=100;t+=.25){
  let prev=[X,D.H,d*D.root]
  for(const {x,y,z,rotation,tip}of folds(d,t)){
   near((tip[1]+prev[1])/2,y);near((tip[2]+prev[2])/2,z)
   near(tip[2]-prev[2],d*Math.cos(rotation)*pitch)
   near(tip[1]-prev[1],-d*Math.sin(rotation)*pitch)
   for(const p of [tip,prev])for(const j of sides){
    assert(x+22*j>=bounds.min.x&&x+22*j<=bounds.max.x)
    assert(p[1]-.16>=bounds.min.y&&p[1]+.16<=bounds.max.y)
    assert(p[2]-.16>=bounds.min.z&&p[2]+.16<=bounds.max.z)
   }
   assert((pitch-6)*Math.cos(rotation)>.12)
   prev=tip
  }
 }
}
const g=passages(undefined,undefined,true,true,true)
const graph=new Map([...g.nodes].map(([k,n])=>[k,new Set(n.edges.map(e=>e.to.id))]))
function add(a,b){
 for(const k of [a,b])if(!graph.has(k))graph.set(k,new Set())
 graph.get(a).add(b);graph.get(b).add(a)
}
function reach(a,deny=[]){
 const paths=new Set([a])
 for(const x of paths)for(const y of graph.get(x))if(!deny.includes(y))paths.add(y)
 return paths
}
const spots=g.places.map(p=>p.id)
function existing(){
 const open=reach('ax100')
 assert(spots.every(s=>open.has(s)&&reach(s).has('ax100')))
 return spots.length
}
assert.equal(existing(),133)
assert(graph.get('ax431').delete('ax524')&&graph.get('ax524').delete('ax431'))
add('ax431','front');add('front','aft');add('aft','ax524')
for(const d of sides){
 for(const end of ['front','aft']){add(end,end+d);add(end+d,'console'+d)}
 add('console'+d,'wing'+d);add('console'+d,'refuge'+d)
}
const egress=[]
for(const d of sides){
 const entry='console'+d
 for(const deny of [[],['front'+d],['aft'+d],['front'+d,'aft'+d],['front','aft']]){
  const walk=reach('ax524',deny),ok=walk.has(entry)
  assert.equal(ok,deny.length<2);assert.equal(reach(entry,deny).has('ax524'),ok)
  assert.equal(walk.has('wing'+d),ok);assert(reach(entry,deny).has('refuge'+d))
  egress.push({d,deny,returns:ok})
 }
}
assert.equal(existing(),133)
near(service,2.67765);near(minFeed,786140.64/604800)
near(R.fuelMJ*R.efficiency/1000,1296)
near(solar(),1.4633472);near(solar(2),solar()/4);near(solar(1,60),solar()/2)
near(solar(1,0,1),0);near(solar(1,0,0,1),solar()/2)
assert(D.eachMW>=service)
for(let k=0;k<5;k++)for(let n=0;n<=864;n++){
 const q=ledger(k,n/4)
 near(q.total,q.used+q.aux+q.missing)
 near(q.left+q.used,1296)
 if(k>2)near(q.aux+q.apLeft,(k-2)*D.stock)
 if(n>672)near(q.aux,ledger(k,168).aux)
 for(const a of Object.values(q))assert(a>=-1e-8)
}
const cases=D.scenarios.map((name,k)=>({name,h168:ledger(k,168),h216:ledger(k)}))
near(ledger(0).missing,786.14064);near(ledger(1).missing,343.62444672);near(ledger(2).left,98.89174656)
assert(ledger(3).left>0&&ledger(4).left>0)
const bus=[2,1,0].map(n=>{
 const external=solar(1,0,0,n),internal=n?service-external:0,legacy=n?0:service
 near(external+internal+legacy,service);assert(external+internal<=n*D.eachMW)
 return {availableSides:n,external,internal,legacy}
})
console.log(JSON.stringify({review:'2.04',live:'v0.50.2',construction:false,
 chapters:pages.length,views:pages.reduce((a,p)=>a+p.modes.length,0),
 model:{sha,parts,clear,conflicts,warning:'静态导出三角面相交，仅限外廓。无实体、运动、承力或舱压签收。'},
 wings:{positionsPerSide:401,folded:round(2*folds(1,0).at(-1).tip[2]),open:round(2*folds(1,100).at(-1).tip[2]),netMW:solar(),utilization:round(minFeed/solar()),AU2:solar(2)},
 walk:{places:existing(),egress,scope:'假设穿壳改造成功的通路图，未开放真实入口'},
 energy:{service,minFeed,cases,bus,assumedStockGJe:D.stock,assumedNetMW:D.eachMW,thermalApproved:false,autonomyApproved:false}},null,2))
