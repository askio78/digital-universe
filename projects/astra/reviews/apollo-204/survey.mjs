// Geometry only. Decode the static ship export without starting an image loader.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
export const vec=(...a)=>new T.Vector3(...a)
export const box3=b=>new T.Box3().setFromCenterAndSize(vec(...b.slice(0,3)),vec(...b.slice(3)))
export async function readShip(){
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
 const models=[]
 for(const [i,node] of g.children.entries()){
  const bounds=new T.Box3().setFromObject(node)
  const label=data.nodes[data.nodes[0].children[i]].name||'section'+i
  if(bounds.max.x<415)continue
  node.traverse(o=>{
   if(!o.isMesh)return
   const p=o.geometry.attributes.position,idx=o.geometry.index
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
   const count=o.isInstancedMesh?o.count:1
   for(let j=0;j<count;j++){
    const m=new T.Matrix4()
    if(o.isInstancedMesh)o.getMatrixAt(j,m)
    m.premultiply(o.matrixWorld)
    const outer=o.geometry.boundingBox.clone().applyMatrix4(m)
    if(outer.max.x<415)continue
    models.push({label,p,idx,m,outer})
   }
  })
 }
 const scan=b=>{
  const tri=new T.Triangle(),hits={}
  const check=box3(b)
  for(const {label,p,idx,m,outer} of models){
   if(!outer.intersectsBox(check))continue
   const end=idx?idx.count:p.count
   for(let i=0;i<end;i+=3){
    if(idx)tri.setFromAttributeAndIndices(p,idx.getX(i),idx.getX(i+1),idx.getX(i+2))
    else tri.setFromAttributeAndIndices(p,i,i+1,i+2)
    tri.a.applyMatrix4(m);tri.b.applyMatrix4(m);tri.c.applyMatrix4(m)
    if(check.intersectsTriangle(tri))hits[label]=(hits[label]||0)+1
   }
  }
  return hits
 }
 return {scan,sha,parts:models.length}
}
