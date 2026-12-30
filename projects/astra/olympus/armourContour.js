// A surveyed outline can cross gaps on a single planar course. Reproject it
// onto each real plate, then clip. Never extend a measurement around a bend.
import * as T from 'three'
import {point} from './armourPlates.js'
const check=(ok,why)=>{if(!ok)throw Error(why)}
const onPlane=(p,plane)=>p.faces.every(f=>f.p.every(a=>Math.abs(plane.distanceToPoint(a.clone().applyMatrix4(p.host.matrixWorld)))<.0002))
function surface(p){
 p.host.updateWorldMatrix(true,false)
 const m=p.host.matrixWorld,tri=new T.Triangle(...p.faces[0].p.map(v=>v.clone().applyMatrix4(m)))
 const normal=tri.getPlane(new T.Plane()),uv=p.faces[0].uv
 const project=v=>{
  const w=tri.getBarycoord(v,new T.Vector3())
  return [0,1].map(j=>w.x*uv[0][j]+w.y*uv[1][j]+w.z*uv[2][j])
 }
 return {normal,project,valid:Math.abs(m.determinant())>1e-7}
}
function clip(uv,p){
 for(const [j,b,s] of [[0,0,1],[1,0,1],[0,p.w,-1],[1,p.h,-1]]){
  const part=[]
  let prev=uv.at(-1)
  for(const next of uv){
   const inside=(next[j]-b)*s>=0
   if(inside!==((prev[j]-b)*s>=0)){
    const t=(b-prev[j])/(next[j]-prev[j])
    const cut=prev.map((v,k)=>v+(next[k]-v)*t)
    cut[j]=b;part.push(cut)
   }
   if(inside)part.push(next)
   prev=next
  }
  uv=part
 }
 return uv.map(([x,y])=>[Math.max(0,Math.min(p.w,x)),Math.max(0,Math.min(p.h,y))])
}
export function measuredPath(live,id,points,split=false){
 const base=live.get(id)
 check(base&&Array.isArray(points)&&points.length<=128,'请指定基准板号，轮廓不超过 128 点')
 const coords=points.map(q=>{
  check(Array.isArray(q)&&q.length===3&&Number.isFinite(q[1])&&Number.isFinite(q[2]),'无效测点')
  const [key,x,y]=q,p=live.get(key)
  check(p&&p.group===base.group,'请在同一装甲带上取点')
  const a=point(p,x,y)
  check(a,'测点位于开口或板外')
  p.host.updateWorldMatrix(true,false)
  return a.applyMatrix4(p.host.matrixWorld)
 })
 if(points.every(q=>q[0]===id)){
  const local=points.map(q=>q.slice(1))
  return split?[[id,local]]:local
 }
 const frame=surface(base)
 check(frame.valid&&onPlane(base,frame.normal),'弧面请分板描绘')
 check(!/^(BR|RA|RB|C)$/.test(base.code),'弧甲和活动闸片请分板描绘')
 const included=new Set(points.map(q=>q[0]))
 check(included.has(id),'请从选中板面起笔')
 check([...included].every(k=>onPlane(live.get(k),frame.normal)),'板件不共面，请分板登记')
 if(!split)return coords.map(frame.project)
 const rows=[]
 for(const p of live.values()){
  if(p.group!==base.group)continue
  const f=surface(p)
  if(!f.valid||!onPlane(p,frame.normal))continue
  const uv=clip(coords.map(f.project),p)
  if(uv.length<3)continue
  const area=uv.reduce((s,[x,y],i)=>{const [u,v]=uv[(i+1)%uv.length];return s+x*v-y*u},0)
  if(Math.abs(area)>1e-8)rows.push([p.id,uv])
 }
 check([...included].every(k=>rows.some(([id])=>k===id)),'每块选板须有有效测量面积')
 return rows
}
export function splitContour(live,outline){
 const {plate,key,kind,loss,points}=outline
 check(typeof key==='string'&&/^[A-Za-z0-9_.:-]{1,40}$/.test(key)&&points?.length>=3,'请提供轮廓编号和至少三个测点')
 return measuredPath(live,plate,points,true).map(([id,uv])=>({plate:id,key:key+':'+id,kind,loss,uv}))
}
