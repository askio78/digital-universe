// Geometry only. Decode the static ship export without starting an image loader.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
export const vec=(...a)=>new T.Vector3(...a)
export const box3=b=>new T.Box3().setFromCenterAndSize(vec(...b.slice(0,3)),vec(...b.slice(3)))
export async function bowSkin(){
 const file=readFileSync(new URL('../../../../assets/olympus/Olympus-01.glb',import.meta.url))
 const sha=createHash('sha256').update(file).digest('hex')
 const end=20+file.readUInt32LE(12)
 const data=JSON.parse(file.subarray(20,end))
 data.materials=data.materials.map(()=>({}))
 data.images=[];data.textures=[]
 for(const n of data.nodes)delete n.extras
 const j=Buffer.from(JSON.stringify(data)),len=(j.length+3)&~3
 const buf=Buffer.concat([file.subarray(0,20),j,Buffer.alloc(len-j.length,32),file.subarray(end)])
 buf.writeUInt32LE(len,12);buf.writeUInt32LE(buf.length,8)
 const result=await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'')
 const g=result.scene.children[0];g.updateMatrixWorld(true)
 // Map world to local bridge metres, using the same datum as review 2.10.
 const toLocal=new T.Matrix4().set(0,0,-1,0,0,1,0,-28.3,1,0,0,-79,0,0,0,1)
 const window=box3([0,1.63,-.225,14.69,4.47,.83]),area=box3([0,1.6,0,20,7.2,7])
 const triangles=[],near=[],hits=[],tr=new T.Triangle()
 const row=v=>v.toArray().map(x=>+x.toFixed(4))
 g.traverse(o=>{
  if(!o.isMesh)return
  const geo=o.geometry,pos=geo.attributes.position,idx=geo.index
  if(!geo.boundingBox)geo.computeBoundingBox()
  for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
   const m=new T.Matrix4()
   if(o.isInstancedMesh)o.getMatrixAt(j,m)
   m.premultiply(o.matrixWorld).premultiply(toLocal)
   if(!area.intersectsBox(geo.boundingBox.clone().applyMatrix4(m)))continue
   for(let i=0;i<(idx?.count||pos.count);i+=3){
    tr.setFromAttributeAndIndices(pos,...[i,i+1,i+2].map(k=>idx?idx.getX(k):k))
    for(const v of [tr.a,tr.b,tr.c])v.applyMatrix4(m)
    if(!area.intersectsTriangle(tr))continue
    const block=window.intersectsTriangle(tr)?hits:near
    block.push(...row(tr.a),...row(tr.b),...row(tr.c))
    triangles.push(tr.clone())
   }
  }
 })
 const profiles=[]
 for(const x of [-6,0,6])for(const y of [0,1.65,3.3]){
  const ray=new T.Ray(vec(x,y,2.5),vec(0,0,-1))
  const crossings=[]
  for(const t of triangles){
   const p=ray.intersectTriangle(t.a,t.b,t.c,false,new T.Vector3())
   if(p&&p.z>=-3.5)crossings.push(+p.z.toFixed(4))
  }
  profiles.push({x,y,crossings:[...new Set(crossings)].sort((a,b)=>b-a)})
 }
 return {sha,near,hits,profiles}
}
