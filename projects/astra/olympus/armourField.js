// Ship-local surface measurements. Per-cell masks are allocated on a hit only.
// A pressure alarm, a failed light or a closed shutter is never a surface reading.
import * as T from 'three'
import {splitContour} from './armourContour.js'
import {onFace,point} from './armourPlates.js'
export const kinds=['无采样','擦蚀','凹损','裂纹','贯穿']
export const colors=['#193445','#f4d46e','#ff9b49','#ff705e','#ff3648']
const valid=n=>Number.isFinite(n)
const eq=(a,b)=>Math.abs(a-b)<1e-6
const EPS=1e-6
export function grid(p){
 const pitch=Math.max(.005,Math.max(p.w,p.h)/640)
 const w=Math.ceil(p.w/pitch-1e-8),h=Math.ceil(p.h/pitch-1e-8)
 return {w,h,dx:p.w/w,dy:p.h/h}
}
function field(p){
 const g=grid(p)
 return {...g,id:p.id,type:new Uint8Array(g.w*g.h),loss:new Uint8Array(g.w*g.h),
  history:[],revision:0,area:0,breach:0,peak:0,worst:0}
}
function summarize(p,f){
 const hole=[f.w,f.h,0,0]
 let pixels=0,holes=0,peak=0,worst=0,left=f.w,right=-1,top=f.h,bottom=-1
 for(let n=0;n<f.type.length;n++)if(f.type[n]){
  const i=n%f.w,j=Math.floor(n/f.w)
  pixels++
  if(f.type[n]===4){
   holes++
   hole[0]=Math.min(hole[0],i);hole[1]=Math.min(hole[1],j)
   hole[2]=Math.max(hole[2],i+1);hole[3]=Math.max(hole[3],j+1)
  }
  peak=Math.max(peak,f.loss[n]);worst=Math.max(worst,f.type[n])
  left=Math.min(i,left);right=Math.max(right,i)
  top=Math.min(j,top);bottom=Math.max(j,bottom)
 }
 const size=f.dx*f.dy
 Object.assign(f,{peak,worst,area:Math.min(p.area,pixels*size),breach:Math.min(p.area,holes*size),
  hole:holes?hole.map((n,i)=>n*(i%2?f.dy:f.dx)):null,
  bounds:pixels?[left*f.dx,top*f.dy,(right+1)*f.dx,(bottom+1)*f.dy]:null})
 f.revision++
}
function cells(p,g,fn){
 const q=new T.Vector3()
 for(const face of p.faces){
  const us=face.uv.map(v=>v[0]),vs=face.uv.map(v=>v[1])
  const x0=Math.max(0,Math.floor(Math.min(...us)/g.dx)),x1=Math.min(g.w,Math.ceil(Math.max(...us)/g.dx))
  const y0=Math.max(0,Math.floor(Math.min(...vs)/g.dy)),y1=Math.min(g.h,Math.ceil(Math.max(...vs)/g.dy))
  for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
   const x=(i+.5)*g.dx,y=(j+.5)*g.dy
   if(onFace(face,x,y,q))fn(j*g.w+i,q,x,y)
  }
 }
}
function write(f,n,k,loss){
 f.type[n]=Math.max(f.type[n],k)
 f.loss[n]=Math.max(f.loss[n],loss)
}
function patch(f,k,loss,x,y,z,r){
 // Explicit deterministic test footprint, not a fracture prediction.
 const a=(x*.94+y*.342),b=(y*.94-x*.342)
 const theta=Math.atan2(b,a)
 const dent=Math.hypot(a,b*1.2,z)/r
 const edge=.94+.077*Math.cos(5*theta+.17)+.042*Math.sin(11*theta)+.039*Math.cos(17*theta)
 if(k===3){
  const t=a/r
  const delta=Math.abs(b/r-.15*t-.044*Math.sin(8*t)-.018*Math.sin(22*t))
  return Math.abs(t)<1&&Math.abs(z)<r*.3&&delta<.04*(1.36-Math.abs(t))? [3,loss]:null
 }
 if(k===1)return Math.hypot(a,b*4,z)/r<edge?[1,loss]:null
 if(dent>edge)return null
 if(k===2)return [2,Math.max(1,Math.round(loss*(1-.88*dent/edge)))]
 if(dent<edge*.52)return [4,100]
 if(dent<edge*.73)return [2,Math.round(90-110*(dent/edge-.52))]
 if(Math.abs(Math.sin(4*theta+.25*Math.sin(22*dent)))<.15)return [3,65]
 return [1,Math.max(1,Math.round(35*(1-dent/edge)))]
}
function inPolygon(pts,u,v){
 let flag=false
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){
  const [x,y]=pts[i],[a,b]=pts[j]
  if((y>v)!==(b>v)&&u<(a-x)*(v-y)/(b-y)+x)flag=!flag
 }
 return flag
}
export const schema='Olympus.surface/1'
const ensure=(ok,reason)=>{if(!ok)throw Error(reason)}
const revision=p=>[p.id,p.w,p.h,p.area].map(x=>typeof x==='number'?x.toFixed(4):x).join('/')
export function survey(clock,trial=false){
 const mode=trial?'trial':'flight'
 const retestLabel=trial?'试验换板后复测':'换板复测登记'
 const known=new Map()
 let live=new Map(),log=[],records=new Map(),serial=0,rev=0
 const seen=new Set()
 const active=()=>[...records.values()].filter(f=>live.has(f.id)&&f.area>0)
 const sync=plates=>{
  const next=new Map(plates.map(p=>[p.id,p]))
  for(const p of plates)if(records.has(p.id))ensure(records.get(p.id).shape===revision(p),'板形已变，请核对装配')
  for(const p of plates)known.set(p.id,p)
  live=next;rev++
 }
 function stamp(event,touched){
  if(!touched.length)return null
  event.number=++serial;event.time=clock();event.boards=[]
  for(const [p,f] of touched){
   const prev=f.area
   summarize(p,f)
   f.shape=revision(p)
   f.history.push(event.number);records.set(p.id,f)
   event.boards.push({plate:p.id,area:f.area,change:f.area-prev,hole:f.breach,runs:encode(f).runs})
  }
  log.push(event);rev++
  return event
 }
 function impact(id,u,v,kind,radius){
  ensure(trial,'冲击模拟仅可用于独立演练')
  const base=live.get(id)
  ensure(base&&[u,v,radius].every(valid)&&[1,2,3,4].includes(kind)&&radius>=.02&&radius<=15,'试验输入无效')
  const pos=point(base,u,v)
  ensure(pos,'选点位于开口或板外')
  base.host.updateWorldMatrix(true,false)
  ensure(Math.abs(base.host.matrixWorld.determinant())>EPS,'护板收纳中，请先展开')
  pos.applyMatrix4(base.host.matrixWorld)
  const axis=new T.Vector3(1,0,0).transformDirection(base.host.matrixWorld)
  const frame=base.faces.find(f=>onFace(f,u,v,new T.Vector3()))
  const tri=new T.Triangle(...frame.p)
  const normal=tri.getNormal(new T.Vector3()).transformDirection(base.host.matrixWorld)
  if(Math.abs(normal.dot(axis))>.94)axis.set(0,0,1).transformDirection(base.host.matrixWorld)
  axis.projectOnPlane(normal).normalize()
  const vertical=normal.clone().cross(axis),q=new T.Vector3()
  const touched=[]
  for(const p of live.values()){
   if(p.group!==base.group)continue
   p.host.updateWorldMatrix(true,false)
   const m=p.host.matrixWorld
   if(Math.abs(m.determinant())<=EPS||p.box.clone().applyMatrix4(m).distanceToPoint(pos)>radius*1.25)continue
   const f=records.get(p.id)||field(p)
   let hit=false
   cells(p,f,(n,a)=>{
    q.copy(a).applyMatrix4(m).sub(pos)
    if(q.lengthSq()>radius*radius*1.55)return
    const change=patch(f,kind,[0,18,56,74,100][kind],q.dot(axis),q.dot(vertical),q.dot(normal),radius)
    if(!change)return
    hit=true;write(f,n,...change)
   })
   if(hit)touched.push([p,f])
  }
  ensure(touched.length,'试验范围小于采样间距，请增大半径')
  return stamp({source:'试验冲击',id,u,v,kind,radius,xyz:pos.toArray()},touched)
 }
 // A sensor polygon is a new observation, not an instruction to clear older
 // damage. Validate and stage the whole batch before publishing any part of it.
 function ingest(data,manual=false){
  ensure(!data?.mode||data.mode===mode,'演练与本航次不可混用')
  if(data?.outline){
   ensure(!data.scans&&data.schema===schema,'请单独提交跨板轮廓')
   data={...data,scans:splitContour(live,data.outline)}
  }
  ensure(data?.schema===schema&&Array.isArray(data.scans)&&data.scans.length>0&&data.scans.length<=128,'需导入 surface/1 测量文件')
  const queued=new Map(),keys=new Set()
  let work=0
  for(const scan of data.scans){
   const {plate:id,key,kind,loss,uv}=scan||{},p=live.get(id)
   ensure(p&&typeof key==='string'&&/^[A-Za-z0-9_.:-]{1,64}$/.test(key),'板号或采样编号无效')
   ensure(!seen.has(key)&&!keys.has(key),'重复读数 '+key)
   keys.add(key)
   ensure([1,2,3,4].includes(kind)&&Number.isInteger(loss)&&loss>0&&loss<=100&&(kind===4)===(loss===100),'深度与损伤类型不符')
   ensure(Array.isArray(uv)&&uv.length>=3&&uv.length<=128&&uv.every(a=>Array.isArray(a)&&a.length===2&&a.every(valid)&&a[0]>=0&&a[0]<=p.w+EPS&&a[1]>=0&&a[1]<=p.h+EPS),'轮廓超出板面坐标范围')
   let f=queued.get(p)
   if(!f){f=records.has(id)?structuredClone(records.get(id)):field(p);queued.set(p,f)}
   work+=f.w*f.h*uv.length
   ensure(work<=80000000,'测量批量过大，请分批')
   let added=false
   cells(p,f,(n,q,u,v)=>{if(inPolygon(uv,u,v)){write(f,n,kind,loss);added=true}})
   ensure(added,'轮廓中无有效板面采样')
  }
  for(const key of keys)seen.add(key)
  return stamp({source:manual?'手描轮廓':'导入轮廓',id:data.outline?.plate||data.scans[0].plate,scans:structuredClone(data.scans),outline:structuredClone(data.outline)},[...queued])
 }
 // Only a positive, separately recorded retest can retire an active record.
 function retest(id,confirmed){
  const p=live.get(id),f=records.get(id)
  ensure(p&&f?.area>0,'无待复检损伤')
  ensure(trial||confirmed===f.history.at(-1),'请核实换板复测及最新板号')
  const saved=encode(f)
  f.type.fill(0);f.loss.fill(0)
  return stamp({source:retestLabel,id,prior:saved},[[p,f]])
 }
 function encode(f){
  const runs=[]
  for(let n=0;n<f.type.length;){
   const k=f.type[n],d=f.loss[n]
   if(!k){n++;continue}
   let stop=n+1
   while(stop<f.type.length&&f.type[stop]===k&&f.loss[stop]===d)stop++
   runs.push([n,stop-n,k,d]);n=stop
  }
  const {type,loss,...info}=f
  return {...info,runs}
 }
 function exportMap(){
  return {schema:'Olympus.map/1',mode,seconds:clock(),units:'m',events:structuredClone(log),boards:[...records.values()].map(f=>({...encode(f),installed:live.has(f.id)}))}
 }
 function unpack(p,row){
  const f=field(p)
  let end=0
  ensure(Array.isArray(row.runs),'缺少板面像素')
  for(const [i,n,k,d]of row.runs){
   ensure([i,n,k,d].every(Number.isInteger)&&i>=end&&n>0&&i+n<=f.type.length&&[1,2,3,4].includes(k)&&d>0&&d<=100&&(k===4)===(d===100),'破损数据无效')
   f.type.fill(k,i,i+n);f.loss.fill(d,i,i+n);end=i+n
  }
  summarize(p,f)
  ensure(eq(f.area,row.area)&&eq(f.breach,row.hole),'面积校核失败')
  return f
 }
 function snapshot(id,number){
  const p=known.get(id)
  const row=log[number-1]?.boards.find(q=>q.plate===id)
  return p&&row?unpack(p,row):null
 }
 function restore(data){
  ensure(data?.schema==='Olympus.map/1'&&data.mode===mode&&data.units==='m'&&Array.isArray(data.boards)&&Array.isArray(data.events),'测绘档案无效或演练与本航次不符')
  const next=new Map(),used=new Set(),masks=new Map()
  ensure(data.boards.length<=known.size&&data.events.length<=4096,'超出测绘档案容量')
  let count=0,work=0
  for(const item of data.boards){
   const p=known.get(item.id)
   ensure(p&&!next.has(item.id)&&revision(p)===item.shape,'归档板号或配装不符')
   const g=grid(p)
   count+=g.w*g.h
   ensure(count<=30000000&&g.w===item.w&&g.h===item.h,'采样规格不符')
   const mask=new Uint8Array(g.w*g.h)
   cells(p,g,n=>{mask[n]=1})
   masks.set(p.id,mask)
   const f=unpack(p,{...item,hole:item.breach})
   f.shape=revision(p)
   next.set(p.id,f)
  }
  const last=new Map()
  for(const [i,e] of data.events.entries()){
   ensure(e?.number===i+1&&next.has(e.id)&&valid(e.time)&&e.time>=0&&Array.isArray(e.boards)&&e.boards.length>0&&e.boards.some(b=>b.plate===e.id),'历史事件无效')
   const imported=['手描轮廓','导入轮廓'].includes(e.source)
   ensure(imported||e.source===retestLabel||trial&&e.source==='试验冲击','未知来源')
   if(imported){
    ensure(Array.isArray(e.scans)&&e.scans.length>0,'缺少轮廓')
    for(const s of e.scans){
     ensure(typeof s.key==='string'&&!used.has(s.key)&&/^[A-Za-z0-9_.:-]{1,64}$/.test(s.key)&&e.boards.some(b=>b.plate===s.plate),'采样编号无效')
     used.add(s.key)
    }
   }
   for(const b of e.boards){
    const f=next.get(b.plate)
    ensure(f&&f.history.at(-1)!==e.number&&valid(b.area)&&valid(b.hole)&&valid(b.change),'历史板号无效')
    work+=f.w*f.h
    ensure(work<=120000000,'历史数据量超限')
    const snap=unpack(known.get(b.plate),b),mask=masks.get(b.plate)
    ensure(!snap.type.some((k,n)=>k&&!mask[n]),'破损点落在开口')
    const old=last.get(b.plate)
    ensure(eq(b.area-(old?.area||0),b.change),'历史面积不符')
    if(e.source===retestLabel)ensure(old?.area>0&&b.area===0&&e.boards.length===1,'复测记录无效')
    else ensure(b.area>0&&(!old||!snap.type.some((k,n)=>k<old.type[n]||snap.loss[n]<old.loss[n])),'缺少复测')
    f.history.push(e.number);last.set(b.plate,snap)
   }
  }
  for(const f of next.values()){
   const snap=last.get(f.id)
   ensure(snap&&!f.type.some((k,n)=>k!==snap.type[n]||f.loss[n]!==snap.loss[n]),'历史与现况不符')
  }
  records=next;log=structuredClone(data.events);serial=log.length;rev++
  seen.clear();for(const key of used)seen.add(key)
 }
 return {sync,active,mode,get live(){return live},get log(){return log},get revision(){return rev},
  read:id=>records.get(id),impact,ingest,exportMap,restore,retest,snapshot}
}
