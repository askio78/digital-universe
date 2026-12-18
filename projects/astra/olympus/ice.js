import {cycleTime} from './transferBay.js'
import * as T from 'three'
export function iceField(scene){
 const field=new T.Group()
 field.position.set(316,0,540);scene.add(field)
 let seed=211
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const stone=new T.IcosahedronGeometry(1,4),pos=stone.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const h=1+.095*Math.sin(6*x+2*y)*Math.cos(5*z)+.045*Math.sin(17*y+8*z)+.025*Math.sin(36*x+49*y-24*z)
  pos.setXYZ(i,x*h,y*h,z*h)
 }
 stone.computeVertexNormals()
 function mesh(parent,geo,color,x,y,z,lit=false){
  const mat=lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.83,flatShading:true})
  const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);parent.add(obj);return obj
 }
 const rock=mesh(field,stone,0x455666,0,0,0)
 rock.scale.set(19,16,22)
 const shard=new T.OctahedronGeometry(1)
 for(let i=0;i<64;i++){
  const a=rand()*6.28,r=rand()*12
  const x=Math.cos(a)*r,y=Math.sin(a)*r
  const crystal=mesh(field,shard,i%3?0x75cde0:0xbdedff,x,y,-21*Math.sqrt(1-(r/16)**2))
  crystal.scale.set(1+rand()*2,1+rand()*2,2+rand()*4)
  crystal.rotation.set(rand()-.5,rand()-.5,a)
  if(Math.hypot(x,y-2.6)<4.5)crystal.position.z+=1.9
 }
 const rubble=new T.IcosahedronGeometry(1,1)
 for(let i=0;i<44;i++){
  const a=rand()*6.28,d=26+rand()*31
  const chunk=mesh(field,rubble,0x526173,d*Math.sin(a),d*Math.cos(a),rand()*22-3)
  chunk.scale.setScalar(.25+rand()**3*3);chunk.rotation.set(a,2*a,d)
 }
 // A translucent survey plane sweeps the same seam targeted by the sampler.
 const fan=mesh(field,new T.ConeGeometry(1,1,48,1,true),0x52eaff,0,0,-43,true)
 fan.material.transparent=true;fan.material.side=T.DoubleSide
 fan.material.opacity=.13;fan.material.depthWrite=false;fan.material.blending=T.AdditiveBlending
 fan.rotation.x=-Math.PI/2
 const ring=mesh(field,new T.TorusGeometry(1,.015,8,80),0x68eaf9,0,0,-27,true)
 const vein=mesh(field,shard,0x60b9d7,0,2.6,-23)
 vein.scale.set(1.8,1.46,3.87)
 const chip=mesh(field,new T.OctahedronGeometry(.195),0xa7faff,0,2.6,-27)
 field.visible=false
 return (m,show)=>{
  field.visible=show
  const t=m.t
  ring.visible=m.phase==='扫描'||m.phase==='发现水冰'
  ring.scale.setScalar(m.phase==='扫描'?2+15*(t*2%1):7)
  fan.visible=m.phase==='扫描'
  fan.scale.set(ring.scale.x,32,ring.scale.x)
  chip.visible=m.phase!=='装载完成'&&(m.phase!=='采集'||m.t*cycleTime<9.46)
 }
}
