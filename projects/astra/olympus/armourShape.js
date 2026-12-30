import * as T from 'three'

// The inspector and the hologram use the same fitted triangles and boundary.
export function shape(plates){
 const pos=[],uv=[],edge=[],lookup=[]
 for(const p of plates){
  const lines=new Map()
  for(const f of p.faces){
   lookup.push(p)
   for(let i=0;i<3;i++){
    const a=f.p[i],b=f.p[(i+1)%3],key=[a.toArray().join(','),b.toArray().join(',')].sort().join('/')
    if(lines.has(key))lines.delete(key);else lines.set(key,[...a.toArray(),...b.toArray()])
    pos.push(...a.toArray());uv.push(f.uv[i][0]/p.w,f.uv[i][1]/p.h)
   }
  }
  for(const line of lines.values())edge.push(...line)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 const wire=new T.BufferGeometry()
 wire.setAttribute('position',new T.Float32BufferAttribute(edge,3))
 return {geo,wire,lookup}
}
