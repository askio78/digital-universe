// Static comparison only. No crew mutation, save operations or construction.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {layout} from '../../olympus/shipPlan.js'
import {passages} from '../../olympus/passages.js'
import {base,teams,roles,plans,views,seats,tiers,levels,ramps,route,eye,coords,branches,codes,obstacles,probes,foreRamp} from './design.js'
const prev=readFileSync(new URL('../../../../docs/olympus/command-207/verification.json',import.meta.url))
const model=layout().slice(0,3)
assert.deepEqual(model[0].box,[90.5,30,0,23,3.8,18])
assert.equal(new Set(roles.map(o=>o.type)).size,16)
const graph=passages(undefined,undefined,true,true,true)
const seen=(start,omit=[])=>{
 const s=new Set([start])
 for(const id of s)for(const e of graph.nodes.get(id).edges)if(!omit.includes(e.to.id))s.add(e.to.id)
 return s
}
const a=seen('bridge')
assert(graph.places.every(({id})=>a.has(id)&&seen(id).has('bridge')))
assert.equal(graph.places.length,133)
const one=seen('bridge',['l01','bridgeCar']).has('R01'),off=seen('bridge',['l01','bridgeCar','upperB','rescueLift']).has('R01')
assert(one&&!off)
const emergency=graph.nodes.get('emergency')
assert.deepEqual([emergency.x,emergency.z],[87,2.65])
const fixed=n=>+n.toFixed(4)
const min=Math.min,max=Math.max,hyp=Math.hypot
function shapes(s){
 const u=Math.cos(s.yaw),v=Math.sin(s.yaw)
 return [[.71,-1.273,-.463,0],[.48,-.463,.437,1]].map(([w,l,h,b])=>{
  const points=[-w,w].flatMap(x=>[l,h].map(z=>[s.x+x*u+z*v,s.z+z*u-x*v]))
  return {s,w,l,h,b,points,axes:[[u,-v],[v,u]],distance(x,z){
   const du=u*(x-s.x)-v*(z-s.z),dv=v*(x-s.x)+u*(z-s.z)
   return hyp(max(0,Math.abs(du)-w),max(0,l-dv,dv-h))
  }}
 })
}
function gap(a,b){
 return max(...[...a.axes,...b.axes].map(([u,v])=>{
  const projection=b=>b.points.map(([x,z])=>x*u+z*v)
  const l=projection(a),r=projection(b)
  return max(min(...l)-max(...r),min(...r)-max(...l))
 }))
}
import {readShip,box3} from '../space-206/survey.mjs'
import {outfitted} from '../../olympus/shipPlan.js'
import {hardware} from '../../olympus/foreStructure.js'
const orig=JSON.parse(prev)
const blocks=[...outfitted(),...hardware().map(({id,at,size})=>({id,box:[...at,...size]}))]
const ship=await readShip()
assert.equal(blocks.length,380)
assert.equal(ship.sha,'0583221f2fb1d27259a151f16a1ed8747c543654f3f3d0c2dff2873ae0ad0516')
const structural=probes.map(([name,box])=>({name,box,overlap:blocks.filter(b=>box3(box).intersectsBox(box3(b.box))).map(b=>b.id),triangles:ship.scan(box)}))
assert(structural[0].overlap.includes('Z3-line5')&&structural[0].overlap.includes('A3-firestop'))
assert(structural.slice(1).every(s=>!s.overlap.length))
const lerp=(x,y,t)=>x+(y-x)*t
const projection=k=>k==='D'?[8.99,.76]:k==='B'?[5.76,.645]:[5.76,.76]
function sample(path,items,k){
 let length=0,clear=99,near,at,count=0,slope=0
 const [pz,rad]=projection(k)
 for(let j=1;j<path.length;j++){
  const [ax,ay,az]=path[j-1],[bx,by,bz]=path[j],horizontal=hyp(bx-ax,bz-az)
  const len=hyp(horizontal,by-ay),n=Math.ceil(len/.01)
  if(!horizontal)continue
  length+=len;slope=max(slope,Math.abs(by-ay)/horizontal)
  for(let i=0;i<=n;i++){
   const t=i/n,x=lerp(ax,bx,t),z=lerp(az,bz,t),y=lerp(ay,by,t)
   count++
   function test(d,s){if(d<clear){clear=d;near=s;at=[x,y,z].map(fixed)}}
   for(const b of items)test(b.distance(x,z),b.s.name)
   for(const [name,u,v]of obstacles)test(hyp(max(0,Math.abs(x-u)-.25),max(0,Math.abs(z-v)-.25)),name+' 封堵')
   test(hyp(x,z-pz)-rad,'投影座')
   test(8.52-Math.abs(x),'内壁')
   if(z<19)test(hyp(max(0,1.25-Math.abs(x)),19-z),'井前隔墙')
   if(k==='D'){
    for(const d of [-1,1]){
     test(hyp(x-7.23*d,max(0,.60-z,z-14.50))-.04,'坡外护栏')
     test(hyp(x-5.61*d,max(0,4.30-z,z-14.50))-.04,'坡内护栏')
     test(hyp(x-4.5*d,max(0,3.10-z,z-5.58))-.04,'航行区侧栏')
     test(hyp(max(0,1-x*d,x*d-4.5),z-5.64)-.04,'中层横栏')
    }
    test(hyp(max(0,4.51-x,x-5.60),z-3.0),"横坡出口台沿")
    test(hyp(x-5.58,max(0,.63-z,z-3.04))-.04,'横坡端栏')
    test(hyp(max(0,Math.abs(x)-3.90),z-2.161)-.04,'横坡栏杆')
    test(hyp(max(0,Math.abs(x)-7.24),max(0,z-.78)),'前部设备带')
    if(z>12.92)test(hyp(max(0,Math.abs(x)-5.60),z-12.92),'后沿')
   }else{
    const tail=k==='B'?13.5:14.05,head=k==='B'?4.05:2.25
    test(hyp(Math.abs(x)-7.10,max(0,head-z,z-tail))-.056,'侧栏')
    test(hyp(max(0,Math.abs(x)-7.10),z-tail)-.051,'平台后沿')
   }
  }
 }
 return {m:fixed(length),count,slope:fixed(slope),critical:near,at,free:fixed(clear),person:fixed(clear-.26-.005),wide:fixed(clear-.45-.005)}
}
function inspect(k){
 const positions=seats(k),boxes=positions.flatMap(shapes)
 let minimum=99,issues=[]
 const [pz,rad]=projection(k)
 for(const [i,b]of boxes.entries()){
  for(const q of boxes.slice(i+1))if(b.s.i!==q.s.i){
   const d=gap(b,q);minimum=min(d,minimum)
   if(d<0)issues.push(['交叠',b.s.name,q.s.name,fixed(d)])
  }
  const d=b.distance(0,pz)-rad
  if(d<0)issues.push(['投影',b.s.name,fixed(d)])
  for(const [x,z]of b.points){
   const t=tiers(k).find(([lo,hi])=>z>=lo&&z<=hi)
   if(!t||b.s.y!==t[2]||Math.abs(x)>5.5)issues.push([b.s.name,'边缘',fixed(x),fixed(z)])
  }
 }
 const [cx,cy,cz]=eye(k,'capt')
 const rays=[]
 for(const eh of [1.08,1.18,1.28]){
  const y=cy+eh-1.18
  let on=0,off=0,center=false,openCenter=false
  for(let i=-50;i<=50;i++){
   const u=i*.05
   let desk=false,holo=false
   for(let j=0;j<=640;j++){
    const t=j/640,x=lerp(cx,u,t),z=lerp(cz,0,t)
    if(hyp(x,z-pz)<=rad&&y<=levels[k][1]+2.06)holo=true
    if(boxes.some(q=>(!q.b||q.s.i!==14)&&q.s.y+(q.b?1.42:q.s.i>13?k==='D'?.92:1.14:1.34)>=y&&q.distance(x,z)<.001)){desk=true;break}
   }
   if(!desk){off++;if(!holo)on++}
   if(i===0){center=!desk;openCenter=!desk&&!holo}
  }
  rays.push({eye:eh,off,on,center,openCenter})
 }
 const paths=[]
 for(const d of [-1,1]){
  paths.push({id:d<0?'L01':'L01-B',...sample(route(k,d),boxes,k)})
  if(k==='D')branches(k,d).forEach((p,i)=>paths.push({id:i===1?'前部横坡':d<0?'左侧坡':'右侧坡',...sample(p,boxes,k)}))
 }
 if(k==='D')paths.push({id:'PM-E 末段',...sample([[-2.65,-.85,9.13],[-2.65,-.85,8]],boxes,k)})
 const pme=min(...boxes.map(b=>b.distance(-2.65,8)))
 const measures=positions.map(r=>({seat:r.i+1,xyz:coords(r).map(fixed),yaw:fixed(r.yaw*180/Math.PI)}))
 if(k==='B')assert.deepEqual(measures,orig.comparisons[1].seats)
 return {k,seats:measures,minimum:fixed(minimum),issues,paths,rays,pmE:fixed(pme),drop:fixed(levels[k][3]-levels[k][0]),run:fixed(positions[14].z-positions[10].z)}
}
const comparisons=codes.map(inspect)
for(const w of comparisons)if(w.issues.length)console.error(w.k,w.issues)
for(const r of Object.values(ramps).flat().concat([foreRamp]))assert(12*Math.abs(r[3]-r[2])<=r[1]-r[0]+1e-8)
console.log(JSON.stringify({archive:'2.08',baseline:base,runtime:'V0.50.2',state:'候选评审，未施工',sourceSHA256:createHash('sha256').update(prev).digest('hex'),shipHash:ship.sha,model,teams,roles,plans,views,levels,ramps,foreRamp,structural,comparisons,network:{roundTrips:graph.places.length,backupOnly:one,bothOff:off,originalPoint:[87,2.65]},limits:['以 380 个登记框及原船三角面作静态初筛。表面相交必须另核，不能批准拆壳。','主线截止双井门前，支路独立统计。每厘米取样，半径 0.26 / 0.45 m 再扣 0.005 m。未验证救援担架、动态交会、门扇和柜体开启。','三个坐姿眼高对前窗中央 5 m 水平投射各 101 线。人员椅背高 1.42 m，投影按实心圆柱保守估计。不同于 2.07 全窗计数。','L01 与 X100 未销项。PM-E 仅测现役位置到座桌距离，须核操作高度与签收。']},null,2))
assert(comparisons.every(x=>!x.issues.length))
