export const clamp=v=>Math.max(0,Math.min(1,v))
export const lerp=(a,b,u)=>a+(b-a)*u
export const ease=u=>clamp(u)**2*(3-2*clamp(u))
export const span=(t,a,b)=>ease((t-a)/(b-a))
export const point=(t,a,b,c,d)=>span(t,a,b)-span(t,c,d)
export const mix=(a,b,u)=>a.map((x,i)=>lerp(x,b[i],u))
export function at(frames,t){
 const i=frames.findIndex(r=>r[0]>=t)
 if(i<1)return frames[i===0?0:frames.length-1].slice(1)
 const a=frames[i-1],b=frames[i]
 return mix(a.slice(1),b.slice(1),span(t,a[0],b[0]))
}
export const length=pts=>pts.slice(1).reduce((s,p,i)=>s+Math.hypot(...p.map((v,k)=>v-pts[i][k])),0)
export function along(pts,u){
 let d=clamp(u)*length(pts)
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],l=Math.hypot(...a.map((v,k)=>v-b[k]))
  if(l>1e-7&&d<=l)return mix(a,b,d/l)
  d-=l
 }
 return pts.at(-1).slice()
}
export function model(id,key,t,data,opt={}){
 const f={id,key,t,type:'local',level:'green',actors:[],labels:[],paths:[],doors:[],marks:[],markers:[],eye:[.42,.85,1]}
 f.actor=(kind,n,p,yaw=0,walk=false,tag='')=>f.actors.push({kind,n,p,yaw,walk,tag})
 f.label=(s,p,level='')=>f.labels.push({s,p,level})
 f.path=(pts,c='teal',w=.042)=>f.paths.push({pts,c,w})
 f.door=(p,open,w,axis)=>f.doors.push({p,open,w,axis})
 f.zone=(p,size,c)=>f.marks.push({p,size,c})
 f.story=(frames)=>{
  const row=frames.filter(v=>v[0]<=t).at(-1)
  ;[,f.title,f.note,f.gauge,f.level='green']=row
  f.markers=frames.map(([v,s])=>[v,s])
 }
 return f
}
