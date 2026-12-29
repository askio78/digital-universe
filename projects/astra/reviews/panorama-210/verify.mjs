// Pure review tests. Use the original ship and its pressure model in memory only.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {bays,layers,housing,slide,sheets,createGuard,step,dtClose} from './protection.js'
import {probe} from './pressure-probe.mjs'
import {eye,branches,route} from '../flagship-208/design.js'
import {readShip,box3} from '../space-206/survey.mjs'
import {outfitted} from '../../olympus/shipPlan.js'
import {hardware} from '../../olympus/foreStructure.js'
const src=readFileSync(new URL('../../../../docs/olympus/bulkhead-209/verification.json',import.meta.url))
const hash=createHash('sha256').update(src).digest('hex')
assert.equal(hash,'49c2dfc7391b9a9711246acccb933a92d5833eaf0622c4c5b694f3b55fd19677')
const saved=console.log
let log=''
try{
 console.log=s=>{log+=s+'\n'}
 await import('../bulkhead-209/verify.mjs')
}finally{console.log=saved}
assert(src.equals(Buffer.from(log)))
const prior=JSON.parse(src),num=x=>+x.toFixed(5)
const survey=await readShip()
assert.equal(survey.sha,prior.shipHash)
const bodies=[...outfitted(),...hardware().map(({id,at,size})=>({id,box:[...at,...size]}))]
const scans=[]
function scan(what,x,y,z,w,h,t){
 const b=[79+z,28.3+y,-x,t,h,w].map(num)
 const hits=bodies.filter(q=>box3(b).intersectsBox(box3(q.box))).map(o=>o.id)
 scans.push({what,box:b,host:hits.includes('舰桥'),others:hits.filter(id=>id!=='舰桥'),triangles:survey.scan(b)})
}
const [ex,ey,ez]=eye('D','capt')
const deg=(x,z=ez)=>Math.atan2(x-ex,z)*180/Math.PI
function angle(x,w){return deg(x+w/2)-deg(x-w/2)}
const {rows,offRows,...br}=probe()
assert(br.others&&br.interlock&&!br.earlyRelease&&!br.balance)
assert(br.blackoutSeal&&br.first&&br.extract&&!br.blackedOutExit)
assert(br.end[1]<br.P&&br.failed[1]<br.P&&br.secondBlocked&&br.occupiedBlocked)
for(const routeRows of [rows,offRows]){
 assert.equal(routeRows.length,201)
 for(const [t,p,a,b] of routeRows)if(t>=br.first)assert(a*b===0&&p<=br.P)
}
const loads=bays.map(({id,x,y,w,h})=>{
 scan(id+' 双层框',x,y,-.02,w+.165,h+.165,.265)
 scan(id+' 收纳及全行程',x,y,-.39,w+.285,h+1.38,.5)
 const q=br.P*h/2
 return {id,angle:num(angle(x,w)),area:num(w*h),pressureForceKN:num(br.P*w*h),
  edgeKNperM:num(q),edgeEndKN:num(q*w/2),edgeMomentKNm:num(q*w*w/8),stripKNmPerM:num(br.P*h*h/8),sealPerimeterM:num(2*(w+h))}
})
for(const s of [-1,1]){
 scan('分隔框及灯座',s*4.65,1.64,.68,.43,3.32,1.50)
 scan('侧端框及过渡内衬',s*8.1,1.65,.22,1.8,3.35,.55)
}
const total=k=>num(loads.reduce((a,b)=>a+b[k],0))
const load={P:br.P,loads,forceKN:total('pressureForceKN'),area:total('area'),sealPerLayerM:total('sealPerimeterM'),
 perJunctionKN:num(loads[0].edgeEndKN+loads[1].edgeEndKN),gapMM:num(1000*(layers[0].z-layers[1].z-(layers[0].t+layers[1].t)/2))}
const sight={eye:[ex,ey,ez],prior:num(angle(0,5.39)),net:total('angle'),span:num(angle(0,14.4)),center:loads[1].angle,eyeline:[1.08,1.18,1.28].map(y=>[y,num((Math.atan2(3.155-y,ez)+Math.atan2(y-.175,ez))*180/Math.PI)])}
let spacing=100,stow=100,overlap=100,closest=100,stroke=0
for(let i=0;i<=100;i++){
 const all=[]
 for(const b of bays){
  const parts=sheets(b).map(([d,n])=>slide(b,d,n,step(i/100))).sort((a,b)=>a.y-b.y)
  all.push(...parts)
  for(const p of parts){
   assert(p.z-p.d/2>housing.back&&p.z+p.d/2<housing.front)
   closest=Math.min(closest,layers[1].z-layers[1].t/2-p.z-p.d/2)
   if(!i)stow=Math.min(stow,Math.abs(p.y-b.y)-(p.h+b.h)/2)
  }
  if(i===100){
   assert(parts[0].y-parts[0].h/2<b.y-b.h/2&&parts.at(-1).y+parts.at(-1).h/2>b.y+b.h/2)
   for(let k=1;k<parts.length;k++)overlap=Math.min(overlap,parts[k-1].y+parts[k].h-parts[k].y)
   stroke=Math.max(stroke,slide(b,1,2,0).y-slide(b,1,2,1).y)
  }
 }
 for(const [j,a] of all.entries())for(const b of all.slice(j+1)){
  const clearance=Math.max(...['x','y','z'].map((axis,k)=>Math.abs(a[axis]-b[axis])-(a['whd'[k]]+b['whd'[k]])/2))
  assert(clearance>0)
  spacing=Math.min(spacing,clearance)
 }
}
assert(num(overlap)===.044&&num(stow)===.04)
const guard={dtClose,steps:101,plates:18,minGap:num(spacing),toOuter:num(closest),park:num(stow),lap:num(overlap),longest:num(stroke)}
const d=createGuard()
for(const fault of ['jam','power','outer','breach','outage']){
 d.initialise();d.set(-1,.23,true);d.fault(fault,0);d.tick(6)
 assert(!d.set(0,0))
 if(fault==='jam'||fault==='outer'){
  assert(d.set(2,1));d.tick(5)
  assert.deepEqual(d.v.travel,[fault==='jam'?.52:1,.23,1])
 }else if(fault==='breach')assert.deepEqual(d.v.travel,[1,1,1])
 else assert.deepEqual(d.v.travel,[.23,.23,.23])
}
d.initialise();d.loop();d.tick(4);assert(d.v.travel.every(q=>q===1))
d.tick(1.2);d.tick(4);assert(d.v.travel.every(q=>q===0))
const clearance=[]
for(const sign of [-1,1])for(const [index,line] of [route('D',sign),...branches('D',sign)].entries()){
 let free=Infinity,count=0,overhead=Infinity,shadow=Infinity
 for(let j=1;j<line.length;j++){
  const a=line[j-1],b=line[j],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.01))
  for(let k=0;k<=n;k++){
   const coord=h=>a[h]+(b[h]-a[h])*k/n
   const x=Math.abs(coord(0)),z=coord(2)
   free=Math.min(free,z-.55)
   const lamp=Math.hypot(Math.max(4.435-x,0,x-4.865),Math.max(0,z-1.43))
   shadow=Math.min(shadow,lamp)
   // Projected footprint crosses the lamp. Check its underside against a 2 m tall envelope.
   if(lamp<=.455)overhead=Math.min(overhead,2.7065-coord(1)-2)
   count++
  }
 }
 clearance.push({sign,index,free:num(free),count,wide:num(free-.455),lampProjection:num(shadow),above2m:Number.isFinite(overhead)?num(overhead):null})
}
assert(clearance.every(c=>c.wide>0&&(c.above2m===null||c.above2m>0)))
console.log(JSON.stringify({archive:'2.10',baseline:'1f186455a1e98c74fd4d23d052692fc24fec101b',runtime:'V0.50.2',state:'仅评审，未施工',
 sourceSHA256:hash,shipHash:survey.sha,bodies:bodies.length,bays,layers,sight,load,guard,br,trace:[rows,offRows],scans,clearance,
 retained:{wall:prior.wall,wallCheck:prior.wallCheck,...prior.retained},
 limits:['视角按眼点至开口平面计算，未计遮挡、镀层及角撑。前窗样线记录仅限原中区。','按名义矩形和单层全压差估算。上下梁均分，梁端简支。未核定材料、冲击、接头、刚度或漏率。','扫掠采用板身包络，未计导靴、传动及变形。原舰体三角面和登记框只作冲突筛查。','BR 复用现役固定容积和漏率。单点按压力边界移动，未做多人、碰撞、穿门或独立救援验收。']},null,2))
