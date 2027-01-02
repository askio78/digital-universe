// Standalone review data, pinned to the unmodified V0.52.3 flight export.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
export const flight='f7e367fb5fee2341dae00874ee2dff614f4914ff31f3235783d1da8075477eec'
export async function parse(file){
 const f=readFileSync(file), end=20+f.readUInt32LE(12)
 assert.equal(createHash('sha256').update(f).digest('hex'),flight)
 const data=JSON.parse(f.subarray(20,end))
 for(const n of data.nodes)delete n.extras
 data.images=[];data.textures=[]
 data.materials=data.materials.map(m=>({pbrMetallicRoughness:{baseColorFactor:m.pbrMetallicRoughness?.baseColorFactor||[.4,.55,.7,1]}}))
 const j=Buffer.from(JSON.stringify(data)),len=(j.length+3)&~3
 const buf=Buffer.concat([f.subarray(0,20),j,Buffer.alloc(len-j.length,32),f.subarray(end)])
 buf.writeUInt32LE(len,12);buf.writeUInt32LE(buf.length,8)
 const root=(await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'')).scene.children[0]
 root.updateMatrixWorld(true);return root
}
// Keep the actual labelled assemblies for close inspection. The lightweight
// context skin is decimated by face area. It never drives a clearance test.
export async function atlas(file){
 const root=await parse(file),chunks={},counts={};assert.equal(root.children.length,39)
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),t=new T.Triangle(a,b,c)
 const encode=x=>Buffer.from(new Int16Array(x).buffer).toString('base64')
 for(const [i,top]of root.children.entries()){
  const v=[],detail=[31,32,34,35,38,17,37,25].includes(i)
  const cutoff=detail?.009:i===24?.19:i===33?.12:i===27?.32:i===18?.6:[1,2].includes(i)?2.35:1.62
  top.traverse(o=>{
   if(!o.isMesh)return
   const geo=o.geometry,pos=geo.attributes.position,idx=geo.index
   for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
    const m=new T.Matrix4()
    if(o.isInstancedMesh)o.getMatrixAt(j,m)
    m.premultiply(o.matrixWorld)
    for(let k=0;k<(idx?.count||pos.count);k+=3){
     a.fromBufferAttribute(pos,idx?idx.getX(k):k).applyMatrix4(m)
     b.fromBufferAttribute(pos,idx?idx.getX(k+1):k+1).applyMatrix4(m)
     c.fromBufferAttribute(pos,idx?idx.getX(k+2):k+2).applyMatrix4(m)
     if(t.getArea()<cutoff)continue
     for(const p of [a,b,c])v.push(Math.round(p.x*40),Math.round(p.y*40),Math.round(p.z*40))
    }
   }
  })
  if(!v.length)continue
  const geo=new T.BufferGeometry(),lines=[]
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  const edges=new T.EdgesGeometry(geo,38).attributes.position
  for(let k=0;k<edges.count;k+=2){
   a.fromBufferAttribute(edges,k);b.fromBufferAttribute(edges,k+1)
   if(a.distanceTo(b)<(detail?.5:i===24?1.8:4.5)*40)continue
   lines.push(...a.toArray(),...b.toArray())
  }
  counts[i]=v.length/9
  chunks[i]=[encode(v),encode(lines),top.name]
 }
 const bin=gzipSync(Buffer.from(JSON.stringify(chunks)),{level:8})
 console.log('Flight mesh',Object.values(counts).reduce((a,b)=>a+b),bin.length)
 return {flight,counts,blob:bin.toString('base64')}
}
