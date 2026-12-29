// Static comparison only. No crew mutation, save operations or construction.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {layout} from '../../olympus/shipPlan.js'
import {passages} from '../../olympus/passages.js'
import {base,teams,roles,plans,views,seats,steps,slopes,route,eye,coords,projector,service} from './design.js'
const prev=readFileSync(new URL('../../../../docs/olympus/space-206/verification.json',import.meta.url))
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
function walk(path,items,k){
 let run=0,free=Infinity,point,near
 const [pz,pr]=projector(k)
 for(let j=1;j<path.length;j++){
  const p=path[j-1],q=path[j],dif=q.map((o,i)=>o-p[i]),distance=hyp(...dif)
  run+=distance
  const count=Math.ceil(distance/.01)
  for(let i=0;i<=count;i++){
   const [x,y,z]=p.map((t,l)=>t+dif[l]*i/count)
   function inspect(d,t){if(d<free){free=d;point=[x,y,z].map(fixed);near=t}}
   for(const m of items)inspect(m.distance(x,z),m.s.name)
   inspect(hyp(x,z-pz)-pr,'投影座')
   inspect(8.55-Math.abs(x),'舷侧内装')
   inspect(hyp(Math.abs(x)-7.10,max(0,4.05-z,z-13.5))-.054,'坡道外栏')
   if(z<13.5&&y===.4)inspect(13.5-z,'平台后沿')
   if(z>13.5)inspect(hyp(z-13.5,max(0,Math.abs(x)-7.1)),'平台后沿')
   if(z<19)inspect(hyp(max(0,1.25-Math.abs(x)),19-z),'井前隔墙')
  }
 }
 return {m:fixed(run),obstacle:near,centerClearance:fixed(free),point,marginRadius026:fixed(free-.26-.005),marginRadius045:fixed(free-.45-.005)}
}
function rays(k,items){
 // Horizontal sample to window. An opaque bounding disk overestimates the transparent projection.
 const [x,y,z]=eye(k,true),[pz,pr]=projector(k)
 let open=0,stowed=0,edges=0,ray=[]
 for(let j=-160;j<=160;j++){
  let tx=j*.05
  if([3,6].some(u=>Math.abs(Math.abs(tx)-u)<=.12)){edges++;continue}
  let hit=false,holo=false
  for(let i=0;i<=600;i++){
   let t=i/600,u=x+t*(tx-x),v=z*(1-t)
   if(hyp(u,v-pz)<=pr)holo=true
   if(items.some(o=>o.s.i!==14&&o.s.y+(o.b?1.42:o.s.i>13?1.14:1.34)>=y&&o.distance(u,v)<.001)){hit=true;break}
  }
  if(!hit){stowed++;if(!holo)open++}
  if(j===0)ray.push({hit,holo})
 }
 return {eye:[x,y,z].map(fixed),aperture:321-edges,withProjection:open,withoutProjection:stowed,center:ray[0]}
}
function inspect(k){
 let list=seats(k),items=list.flatMap(shapes),issues=[],minimum=Infinity,foot=Infinity
 for(const [i,b] of items.entries()){
  let r=b.s
  for(const c of items.slice(i+1)){
   if(r.i===c.s.i||Math.abs(r.y-c.s.y)>5)continue
   const d=gap(b,c);minimum=min(minimum,d)
   if(d<0)issues.push([r.name,c.s.name,'叠置',fixed(d)])
  }
  for(const [x,z]of b.points){
   if(k==='C'){
    if(r.y<0?Math.abs(x)>8||z<3||z>16:z<11.46&&Math.abs(x)<4.96)issues.push([r.name,'挑空或边界'])
   }else{
    let l=r.i<4?.41:r.i<10?4.95:9.12,h=r.i<4?4.95:r.i<10?9.12:13.5
    let d=min(5.5-Math.abs(x),z-l,h-z)
    foot=min(foot,d)
    if(d<0)issues.push([r.name,'平台边缘',fixed(d)])
   }
  }
  if(k!=='C'){
   const [z,p]=projector(k)
   const d=b.distance(0,z)-p;minimum=min(minimum,d)
   if(d<0)issues.push([r.name,'投影座',fixed(d)])
  }
 }
 const info={k,minimumSAT:fixed(minimum),issues,seats:list.map(o=>({seat:o.i+1,xyz:coords(o).map(fixed),yaw:fixed(o.yaw*180/Math.PI)}))}
 if(k!=='C')Object.assign(info,{deckMargin:fixed(foot),walks:[-1,1].map(d=>walk(route(d),items,k)),rays:rays(k,items)})
 if(k==='B')info.emergencySpur=walk(service(-1),items,k)
 return info
}
const comparisons=['A','B','C'].map(inspect)
const result={archive:'2.07',baseline:base,runtime:'V0.50.2',state:'待评审，未施工',priorHash:createHash('sha256').update(prev).digest('hex'),model,teams,roles,plans,views,steps,slopes,comparisons,network:{roundTrips:graph.places.length,backupOnly:one,bothOff:off,originalPoint:[87,2.65]},limits:['测试段截止门前，不穿越闭门。沿线取样间距至多一厘米，半径 0.26 / 0.45 m，预扣 5 mm。','仅桌椅近似平面与指定障碍，未包络抽屉、转身、机械运动或人群。','按 1.18 m 眼高水平投向前窗，座区按高 1.42 m 简化，透明投影按不透明圆柱保守估计。','L01 穿门、X100 共因、PM-E 交互半径、下层接应和消防待验证。']}
for(const s of comparisons)if(s.issues.length)console.error(s.k,s.issues)
console.log(JSON.stringify(result,null,2))
assert(comparisons.every(i=>!i.issues.length))
assert(comparisons[1].walks.every(w=>w.marginRadius026>=0))
assert(slopes.every(([a,b,y,z])=>12*(z-y)<=b-a+.00001))
