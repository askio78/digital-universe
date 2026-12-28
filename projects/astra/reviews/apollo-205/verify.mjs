// Evidence for the independent overlay. Existing ship and review 2.04 stay read-only.
import assert from 'node:assert/strict'
import * as D from './design.js'
import {readShip,box3} from '../apollo-204/survey.mjs'
import {passages} from '../../olympus/passages.js'
import {equipment} from '../../olympus/powerDeck.js'
import {ratings as R} from '../../olympus/powerSpec.js'
import {pages} from './pages.js'
const {scan,parts,sha}=await readShip()
assert.equal(sha,'0583221f2fb1d27259a151f16a1ed8747c543654f3f3d0c2dff2873ae0ad0516')
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b)
const {sides,pod,candidate,inside,outer,pmHall,deploy,sunlight,heat,area}=D
const clearance=[],alternatives=[],openings=[],access=[],skins=[]
const record=(title,b)=>({title,b,hits:scan(b)})
function empty(group,title,b){
 const m=record(title,b)
 assert.deepEqual(m.hits,{},JSON.stringify(m))
 group.push(m)
}
function occupied(group,title,b){
 const m=record(title,b)
 assert(Object.keys(m.hits).length,JSON.stringify(m))
 group.push(m)
}
const existing=[...equipment,['P3',pmHall],['PM',[524,0,6.3,5,3.8,13]]]
const clearOfDeck=b=>{
 for(const [name,slot]of existing)assert(!box3(b).intersectsBox(box3(slot)),name+' x '+b)
}
// Avoid confusing surface tests with containment. Test 2,001 axial sections
// of each inflated prism inside both convex, linearly tapered octagons.
function envelope(b){
 const [x,y,z,l,h,w]=b
 const top=y+h/2,edge=Math.abs(z)+w/2
 assert(x-l/2>540&&x+l/2<593)
 for(let i=0;i<=2000;i++){
  const u=x-l/2+l*i/2000
  for(const f of [inside,outer]){
   const [B,W]=f(u)
   assert(top<B&&edge<W&&top/B+(edge/W-.62)*.43/.38<1)
  }
 }
}
for(const d of sides){
 for(const margin of [0,1,2]){
  const b=pod(d,margin)
  empty(clearance,'内置 +'+margin,b);envelope(b);clearOfDeck(b)
  assert(!box3(b).intersectsBox(box3(pod(-d,margin))))
 }
 occupied(clearance,'边界复查 +2.5',pod(d,2.5))
 occupied(alternatives,'初选 Z14 +2',pod(d,2,14))
 for(const k of [1,2])occupied(alternatives,k===1?'半埋':'扩壳',candidate(d,k))
 for(const b of D.paths(d)){empty(access,'值守与检修',b);clearOfDeck(b)}
 occupied(openings,'分段界面穿线',[540,12,d*12.5,7,1,1])
 occupied(openings,'可拆盖毛开口',D.cutout(d))
 empty(access,'后端转运位置',[590.5,12,d*12.5,4,6,5])
 assert(590.5-1.2>589&&590.5+1.2<593)
 // The hood must stop short of the last sloping dorsal rib.
 const rear=585+Math.cos(.24)+5*Math.sin(.24)
 assert(590.5-2.3>rear)
 for(let j=0;j<12;j++){
  const b=D.panel(d,j)
  // Conservative box around the sloped radiating tile, excluding new stand-offs.
  b[4]=1.91;b[3]=8.04
  empty(skins,'腹侧辐射面',b)
 }
}
for(const x of D.shafts)empty(access,'主轴上方候选接点',D.trunk(x))
occupied(openings,'收纳座与壳体接口',[516,31,0,26,4,26])
const wing=[]
for(const [name,b]of [['升降',D.rising],['径向收展',D.swept],['正入射上方至 Y122',[516,93,0,122,58,122]]])empty(wing,name,b)
for(let i=0;i<=1000;i++){
 const t=i/10
 for(const k of [0,1,2]){
  const p=deploy(t,k)
  assert(p.r>=12&&p.r<=60.001&&p.y<=64&&p.y>=35)
  if(p.y<64)assert.equal(p.r,12)
  if(t<100||k===2)assert.equal(p.active,0)
  if(p.jam)near(p.r,27.36)
  if(t===100)assert.equal(p.active,[12,10,0][k])
 }
}
const graph0=passages(undefined,undefined,true,true,true)
const graph=new Map([...graph0.nodes].map(([id,n])=>[id,new Set(n.edges.map(e=>e.to.id))]))
function add(a,b){
 for(const k of [a,b])if(!graph.has(k))graph.set(k,new Set())
 graph.get(a).add(b);graph.get(b).add(a)
}
function reach(a,deny=[]){
 const s=new Set([a])
 for(const k of s)for(const next of graph.get(k))if(!deny.includes(next))s.add(next)
 return s
}
const spots=graph0.places.map(p=>p.id)
function connected(){
 const from=reach('ax100')
 assert(spots.every(k=>from.has(k)&&reach(k).has('ax100')))
 return spots.length
}
assert.equal(connected(),133)
assert(graph.get('ax431').delete('ax524')&&graph.get('ax524').delete('ax431'))
add('ax431','ax510');add('ax510','ax524')
const egress=[]
for(const x of D.shafts){
 add('ax'+x,'lift'+x)
 for(const d of sides){
  add('lift'+x,'pass'+x+':'+d)
  add('pass'+x+':'+d,'desk'+d)
  add('desk'+d,'refuge'+d)
 }
}
for(const d of sides){
 for(const deny of [[],['P3','engine'],['lift524'],['lift510'],['ax524'],['lift524','lift510'],['ax524','ax510'],['ax431']]){
  const desk='desk'+d,available=reach(desk,deny),ok=available.has('ax100')
  assert.equal(ok,deny.join(',')!=='lift524,lift510'&&deny.join(',')!=='ax524,ax510'&&deny.join(',')!=='ax431')
  assert.equal(ok,reach('ax100',deny).has(desk));assert(available.has('refuge'+d))
  egress.push({d,deny,returns:ok})
 }
}
near(area,Math.PI*.9*3456)
near(sunlight().newMW/sunlight().oldMW,area/3840)
near(sunlight(2).newMW,sunlight().newMW/4)
near(sunlight(1,60).newMW,sunlight().newMW/2)
near(sunlight(1,90).newMW,0);near(sunlight(1,0,1).newMW,0)
near(sunlight(D.toAU()).newMW,D.service)
for(let i=0;i<=400;i++){
 const y=sunlight(1+i*.01)
 near(y.newMW+y.gap-y.surplus,D.service)
}
for(let t=345;t<=465;t++){
 assert(D.cooling(t)<D.cooling(t+1))
 assert(t<R.warnK&&heat(2,t).unmet>0)
}
assert(heat(0).free>0&&heat(1).unmet>0)
const data={review:'2.05',parent:'2.04',live:'v0.50.2',construction:false,chapters:pages.length,views:pages.reduce((n,p)=>n+p.modes.length,0),
 geometry:{sha,parts,clearance,alternatives,access,openings,wing,sectionsPerBox:2001,clearRadiatorBounds:skins.length,
  interbay:5,clearToP3:pod(1)[1]-9-pmHall[4]/2,clearToThrustBlock:620-17-589,
  warning:'表面相交及现役占位检查。装甲厚度、动态、材料和实际管线未核定。'},
 travel:{places:connected(),egress,scope:'假设拟增登降设施可用的图搜索。未证明人员穿行、舱压或救援。'},
 collector:{area,net:D.net,positionsPerState:1001,peakRatio:area/3840,distanceForService:D.toAU(),needFraction:D.minFeed/sunlight().newMW,
  cases:[[1],[1.5],[2],[5],[1,60],[1,0,.35],[1,0,0,10],[1,0,0,0]].map(inputs=>({inputs,...sunlight(...inputs)})),estimatedWindW:D.windW},
 thermal:{service:D.service,emissivity:R.emissivity,assumedView:D.viewFactor,perSideArea:D.strip*D.span,
 cases:[345,405,425,450,465].map(K=>({K,both:heat(0,K),single:heat(1,K),target:heat(2,K)})),approved:false}}
console.log(JSON.stringify(data,null,2))
