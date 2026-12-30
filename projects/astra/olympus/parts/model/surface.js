// Active components adopted from reviews/hades-043/surface.js (e34c121).
import * as T from 'three'
// Coalesce fixed exterior parts of the inspection copy only. Keep decals,
// glass, working clamps and all three interchangeable arches independent.
// Bake a directional light field in hull coordinates for software WebGL.
export function surface(nodes){
 const opaque=[],pt=new T.Vector3(),n=new T.Vector3(),col=new T.Color()
 const tr=new T.Matrix4(),tmp=new T.Matrix4(),rot=new T.Matrix3()
 const mask=1|8192|33554432
 let vertices=0,indices=0
 for(const parent of nodes){
  parent.updateWorldMatrix(true,true)
  parent.traverseVisible(o=>{
   const m=o.material
   if(!o.isMesh||!(o.layers.mask&mask)||!m?.color||m.map||m.transparent||o.isSkinnedMesh)return
   const g=o.geometry
   if(!g.attributes.normal)return
   const instances=o.isInstancedMesh?o.count:1
   opaque.push(o)
   vertices+=instances*g.attributes.position.count
   indices+=instances*(g.index?.count??g.attributes.position.count)
  })
 }
 const p=new Float32Array(3*vertices),rgb=new Float32Array(3*vertices),idx=new Uint32Array(indices)
 let cursor=0,t=0
 for(const o of opaque){
  const m=o.material,g=o.geometry,{position,normal,color}=g.attributes
  const instanceCount=o.isInstancedMesh?o.count:1
  const mat=m.color.clone()
  for(let k=0;k<instanceCount;k++){
   tr.copy(o.matrixWorld)
   if(o.isInstancedMesh){
    o.getMatrixAt(k,tmp);tr.multiply(tmp)
    if(o.instanceColor){o.getColorAt(k,mat);mat.multiply(m.color)}
   }
   rot.getNormalMatrix(tr)
   if(g.index)for(let j=0;j<g.index.count;j++)idx[t++]=cursor+g.index.getX(j)
   else for(let j=0;j<position.count;j++)idx[t++]=cursor+j
   for(let j=0;j<position.count;j++,cursor++){
    pt.fromBufferAttribute(position,j).applyMatrix4(tr).toArray(p,cursor*3)
    if(m.vertexColors&&color)col.fromBufferAttribute(color,j).multiply(mat)
    else col.copy(mat)
    if(!m.isMeshBasicMaterial){
     n.fromBufferAttribute(normal,j).applyNormalMatrix(rot)
     const {x,y,z}=n
     const a=Math.max(0,-.507*x+.845*y+.169*z)*.84
     const b=Math.max(0,.218*x+.436*y-.873*z)*.97
     const c=Math.max(0,.728*x-.485*y+.485*z)*.58
     const d=Math.max(0,-.577*(x+y+z))*.39
     const f=1-(m.metalness||0)*.44
     col.r*=f*(.28+y*.11+a+.56*b+.58*c+d)
     col.g*=f*(.36+y*.13+.79*a+.79*b+.74*c+.57*d)
     col.b*=f*(.44+y*.12+.57*a+b+c+.35*d)
     if(m.emissive&&m.emissiveIntensity){
      col.r+=m.emissive.r*m.emissiveIntensity
      col.g+=m.emissive.g*m.emissiveIntensity
      col.b+=m.emissive.b*m.emissiveIntensity
     }
    }
    col.toArray(rgb,cursor*3)
   }
  }
  o.visible=false
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setAttribute('color',new T.BufferAttribute(rgb,3))
 g.setIndex(new T.BufferAttribute(idx,1))
 const out=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 out.name='评审 · 固定外表面'
 return out
}
