// Plate registration is independent of merged vertex order, perspective and LOD.
// Coordinates on each plate are in metres. A face with a well may have several
// disconnected triangles. Never use a convex hull or a box for hit testing.
import * as T from 'three'
const catalog=new WeakMap()
const axes=[new T.Vector3(1,0,0),new T.Vector3(0,1,0),new T.Vector3(0,0,1)]
const v=a=>new T.Vector3(...a)
const pad=n=>String(n).padStart(2,'0')
export const side=d=>d>0?'P':'S'
export const categories={F:'舰首装甲带',BR:'舰桥防护闸片',RA:'前重力环',RB:'后重力环',HL:'左舷机库',HR:'右舷机库',C:'母港弧甲',PM:'动力舱装甲',HX:'哈迪斯外甲',O1:'观景台护板',O2:'巡检甲板'}
export const titles={PT:'左上',P:'左舷',PB:'左下',B:'腹面',SB:'右下',S:'右舷',ST:'右上',T:'背面'}
const lanes=Object.keys(titles)
export function plate(host,code,id,title,group,faces,thickness=null){
 if(!faces.length)throw Error('empty plate '+id)
 const uv=faces.flatMap(t=>t.uv)
 const lo=[0,1].map(j=>Math.min(...uv.map(a=>a[j])))
 const [w,h]=[0,1].map(j=>Math.max(...uv.map(a=>a[j]))-lo[j])
 if(!Number.isFinite(w+h)||w<=0||h<=0)throw Error('invalid metric '+id)
 const box=new T.Box3()
 let area=0
 for(const f of faces){
  f.uv=f.uv.map(q=>[q[0]-lo[0],q[1]-lo[1]])
  const [a,b,c]=f.uv
  f.det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  const actual=new T.Triangle(...f.p).getArea()
  if(actual<=1e-9||Math.abs(Math.abs(f.det)/2-actual)>Math.max(.0001,actual*.0001))throw Error('metric error '+id)
  for(const point of f.p)box.expandByPoint(point)
  area+=actual
 }
 const entry={host,code,id,title,group,faces,w,h,box,area,thickness}
 if(!catalog.has(host))catalog.set(host,[])
 catalog.get(host).push(entry)
 return entry
}
export function activePlates(roots,rise){
 const list=[],ids=new Set()
 for(const root of roots){
  root.traverse(host=>{
   for(const p of catalog.get(host)||[]){
    if(p.code==='C'&&!p.id.startsWith('C'+rise+'-'))continue
    if(ids.has(p.id))throw Error('duplicate plate '+p.id)
    list.push(p);ids.add(p.id)
   }
  })
 }
 return list
}
export function onFace(t,x,y,out){
 const [[a,b],[c,d],[e,f]]=t.uv
 const i=((x-a)*(f-b)-(y-b)*(e-a))/t.det
 if(i< -1e-7||i>1.0000001)return false
 const j=((c-a)*(y-b)-(d-b)*(x-a))/t.det
 if(j< -1e-7||i+j>1.0000001)return false
 out.copy(t.p[0]).multiplyScalar(1-i-j).addScaledVector(t.p[1],i).addScaledVector(t.p[2],j)
 return true
}
export function point(p,x,y,out=new T.Vector3()){
 for(const f of p.faces)if(onFace(f,x,y,out))return out
 return null
}
export function center(p){
 if(point(p,p.w/2,p.h/2))return [p.w/2,p.h/2]
 const f=p.faces.reduce((a,b)=>Math.abs(b.det)>Math.abs(a.det)?b:a)
 return [0,1].map(i=>f.uv.reduce((s,x)=>s+x[i]/3,0))
}
export function flat(host,code,id,title,group,tris,horizontal,up,thickness=null){
 const n=new T.Triangle(...tris[0]).getNormal(new T.Vector3())
 const u=horizontal.clone().projectOnPlane(n).normalize(),t=n.clone().cross(u).normalize()
 if(t.dot(up)<0)t.negate()
 return plate(host,code,id,title,group,tris.map(p=>({p,uv:p.map(a=>[a.dot(u),a.dot(t)])})),thickness)
}
export function rect(host,code,id,title,group,axis,sign,x,y,z,l,h,w){
 const size=[l,h,w],i=axis===0?2:0,j=axis===1?2:1
 const a=[x,y,z];a[axis]+=sign*size[axis]/2
 function corner(s,t){const b=[...a];b[i]+=s*size[i]/2;b[j]+=t*size[j]/2;return v(b)}
 const p=corner(-1,-1),q=corner(1,-1),r=corner(-1,1),s=corner(1,1)
 return flat(host,code,id,title,group,[[p,q,r],[q,s,r]],axes[i],axes[j],size[axis])
}
export function cap(host,code,id,title,group,geo,d){
 const attr=geo.attributes.position,rows=[]
 let y=-Infinity
 for(let i=0;i<attr.count;i++)y=Math.max(y,attr.getY(i)*d)
 for(let i=0;i<attr.count;i+=3){
  const row=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(attr,i+j))
  if(row.every(a=>Math.abs(a.y*d-y)<.00005))rows.push(row)
 }
 return flat(host,code,id,title,group,rows,axes[0],axes[2])
}
export function course(host,code,x,points,idx){
 const starts=code==='F'?[17,36,60,79,128,136,156]:[454,478,487,540,594]
 const band=starts.indexOf(x)+1
 if(!band)return
 const bins=lanes.map(()=>[])
 for(let i=0;i<idx.length;i+=6){
  const ps=idx.slice(i,i+6).map(j=>v(points.slice(3*j,3*j+3)))
  let lane=idx[i]
  if(lane>7)lane=ps.every(p=>Math.abs(p.z-32)<.01)?1:ps.every(p=>Math.abs(p.z+32)<.01)?5:7
  bins[lane].push(ps.slice(0,3),ps.slice(3))
 }
 for(const [k,tris] of bins.entries()){
  const l=lanes[k],name=pad(band)+' 带 · '+titles[l]
  flat(host,code,code+pad(band)+'-'+l,name,code+'-'+l,tris,axes[0],axes[k===3||k===7?2:1])
 }
}
// Develop a sequence of adjacent ruled facets without changing lengths.
export function strip(host,code,id,title,group,rows){
 const tris=[];let v0=0
 for(let i=1;i<rows.length;i++){
  const [a,b]=rows[i-1],[c,d]=rows[i]
  const w=a.distanceTo(b),v1=v0+a.distanceTo(c)
  tris.push({p:[a,b,c],uv:[[0,v0],[w,v0],[0,v1]]},{p:[b,d,c],uv:[[w,v0],[w,v1],[0,v1]]})
  v0=v1
 }
 return plate(host,code,id,title,group,tris)
}
export function ring(host,x,i,mesh){
 const code=x===201?'RA':'RB',p=mesh.geometry.attributes.position,rows=new Map()
 for(let j=0;j<p.count;j++){
  const u=p.getX(j),y=p.getY(j)
  if(Math.abs(Math.hypot(y,u)-105)>.0002)continue
  const a=Math.atan2(y,u)-i*Math.PI/24
  rows.set(Math.round(Math.atan2(Math.sin(a),Math.cos(a))*1e6),[v([x-10,y,-u]),v([x+10,y,-u])])
 }
 const pairs=[...rows].sort((a,b)=>a[0]-b[0]).map(k=>k[1])
 strip(host,code,code+'-'+pad(i+1),'外弧段 '+pad(i+1),code,pairs)
}
export function arc(host,rise,curve,x,width,a,b,lo,hi){
 const negative=hi<0,sign=negative?'I':'O',side=x<316?'F':'A'
 const group='C'+rise+'-'+side+sign
 const rows=Array.from({length:b-a+1},(_,i)=>{
  const [z,y]=curve[a+i](negative?lo:hi)
  return [-1,1].map(s=>v([x+s*width/2,y,-z]))
 })
 strip(host,'C',group+'-'+pad(a/5+1),(x<316?'前弧':'后弧')+' · '+(negative?'内':'外')+'面 '+pad(a/5+1),group,rows)
}
