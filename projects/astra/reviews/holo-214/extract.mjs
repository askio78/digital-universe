import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
// Geometry-only, working from the unmodified flight export. In the standalone
// atlas each vertex is a signed XYZ triplet in units of 2.5 cm.
export async function readShip(file){
 const f=readFileSync(file), end=20+f.readUInt32LE(12)
 const sha=createHash('sha256').update(f).digest('hex')
 const data=JSON.parse(f.subarray(20,end))
 data.materials=data.materials.map(()=>({}));data.images=[];data.textures=[]
 for(const n of data.nodes)delete n.extras
 const j=Buffer.from(JSON.stringify(data)),len=(j.length+3)&~3
 const buf=Buffer.concat([f.subarray(0,20),j,Buffer.alloc(len-j.length,32),f.subarray(end)])
 buf.writeUInt32LE(len,12);buf.writeUInt32LE(buf.length,8)
 const result=await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'')
 const root=result.scene.children[0];root.updateMatrixWorld(true)
 const map={},bounds=new T.Box3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),tri=new T.Triangle(a,b,c)
 const picked=[]
 for(const top of root.children){
  const name=top.name
  let key=/重力环/.test(name)?'ring':/中央龙骨|固定轴承|升降井/.test(name)?'truss':/推进器|动力舱/.test(name)?'drive':/机库/.test(name)?'bay':/母港/.test(name)?'port':/舰首|阿特拉斯|普罗米修斯|^K1|^[AB][12]$/.test(name)?'skin':/D\+\+|ZEUS|POSEIDON|HADES|DEMETER|船员外廊|赫菲斯托斯|LC-01/.test(name)?'inside':''
  if(!key)continue
  const v=map[key]??=[],start=v.length
  top.traverse(o=>{
   if(!o.isMesh)return
   const geo=o.geometry,pos=geo.attributes.position,idx=geo.index
   for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
    const m=new T.Matrix4()
    if(o.isInstancedMesh)o.getMatrixAt(j,m)
    m.premultiply(o.matrixWorld)
    for(let i=0;i<(idx?.count||pos.count);i+=3){
     a.fromBufferAttribute(pos,idx?idx.getX(i):i).applyMatrix4(m)
     b.fromBufferAttribute(pos,idx?idx.getX(i+1):i+1).applyMatrix4(m)
     c.fromBufferAttribute(pos,idx?idx.getX(i+2):i+2).applyMatrix4(m)
     if(tri.getArea()<(key==='inside'?.95:key==='ring'?2.5:1.7))continue
     for(const p of [a,b,c]){bounds.expandByPoint(p);v.push(Math.round(p.x*40),Math.round(p.y*40),Math.round(p.z*40))}
    }
   }
  })
  picked.push([name,key,(v.length-start)/9])
 }
 console.log(sha,picked,bounds)
 const raw={}
 for(const [key,v] of Object.entries(map)){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  const edges=new T.EdgesGeometry(geo,38).attributes.position
  const lines=[]
  for(let i=0;i<edges.count;i+=2){
   a.fromBufferAttribute(edges,i);b.fromBufferAttribute(edges,i+1)
   if(a.distanceTo(b)<(key==='inside'?3:6)*40)continue
   lines.push(...a.toArray(),...b.toArray())
  }
  const bin=x=>{if(x.some(n=>Math.abs(n)>32767))throw Error("Vertex range");return Buffer.from(new Int16Array(x).buffer).toString("base64")}
  raw[key]=[bin(v),bin(lines)]
 }
 return {raw,sha,picked,limits:[bounds.min.toArray(),bounds.max.toArray()]}
}
