// Extract the commissioned model in ship-local metres. Deliberately ignore camera
// visibility: the bridge camera hides most of the source objects. A stowed
// alternative port structure, in contrast, is physically absent.
import * as T from 'three'
import {p3Names} from './propulsion.js'
export function hullMeshes(ship,rings){
 const map=new Map(),a=new T.Vector3(),b=a.clone(),c=a.clone(),tri=new T.Triangle(a,b,c)
 ship.updateWorldMatrix(true,true)
 const local=ship.matrixWorld.clone().invert()
 for(const top of ship.children){
  const name=top.name,spin=rings.indexOf(top)
  const k=spin>=0?'ring':/中央龙骨|固定轴承|升降井/.test(name)?'truss':/推进器|动力舱/.test(name)?'drive':
   /机库/.test(name)?'bay':/母港/.test(name)?'port':/舰首|阿特拉斯|普罗米修斯|^K1|^[AB][12]$/.test(name)?'skin':
   /D\+\+|ZEUS|POSEIDON|HADES|DEMETER|船员外廊|赫菲斯托斯|LC-01/.test(name)?'inside':''
  if(!k)continue
  const p3=k==='drive'?top.children.find(o=>p3Names.includes(o.name))?.name:''
  const key=k+spin+(p3||'')
  if(!map.has(key))map.set(key,{k,spin,p3,points:[]})
  const {points}=map.get(key),threshold=k==='inside'?.95:spin>=0?2.5:1.7
  const frame=spin<0?local:new T.Matrix4().makeRotationX(-top.rotation.x).multiply(local)
  function collect(o){
   if(!o.visible&&/^母港 C\d+$/.test(o.name))return
   for(const child of o.children)collect(child)
   if(!o.isMesh)return
   const pos=o.geometry.attributes.position,idx=o.geometry.index
   if(!pos)return
   const m=new T.Matrix4()
   for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
    if(o.isInstancedMesh)o.getMatrixAt(j,m)
    m.premultiply(o.matrixWorld).premultiply(frame)
    for(let i=0;i+2<(idx?.count||pos.count);i+=3){
     a.fromBufferAttribute(pos,idx?idx.getX(i):i).applyMatrix4(m)
     b.fromBufferAttribute(pos,idx?idx.getX(i+1):i+1).applyMatrix4(m)
     c.fromBufferAttribute(pos,idx?idx.getX(i+2):i+2).applyMatrix4(m)
     if(tri.getArea()<threshold)continue
     for(const p of [a,b,c])points.push(Math.round(p.x*40)/40,Math.round(p.y*40)/40,Math.round(p.z*40)/40)
    }
   }
  }
  collect(top)
 }
 const build=pts=>new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3))
 return [...map.values()].filter(t=>t.points.length).map(({k,spin,p3,points})=>{
  const geometry=build(points),edges=new T.EdgesGeometry(geometry,38),p=edges.attributes.position,lines=[]
  geometry.computeVertexNormals()
  for(let i=0;i<p.count;i+=2){
   a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1)
   if(a.distanceTo(b)>=(k==='inside'?3:6))lines.push(a.x,a.y,a.z,b.x,b.y,b.z)
  }
  edges.dispose()
  return {k,spin,p3,geometry,edge:build(lines)}
 })
}
