import * as T from 'three'

// A narrow equipment layer for the inspection camera. Exports clone the
// installed assemblies, never an inspection-only floor or camera prop.
export const dcLayer=25,ink=0x142231,rail=0x374f65,alloy=0x839cb2,ceramic=0xc3d2d8,
 copper=0xc97035,amber=0xf48032,ice=0x74ebff,mint=0x71fac5,red=0xff604c
export function damageKit(){
 const cube=new T.BoxGeometry(),materials=new Map()
 const lamp=color=>new T.MeshBasicMaterial({color,toneMapped:false})
 function material(c){
  if(typeof c!=='number')return c
  if(!materials.has(c))materials.set(c,[ice,mint,amber,red].includes(c)?lamp(c):
   new T.MeshStandardMaterial({color:c,metalness:.32,roughness:.48}))
  return materials.get(c)
 }
 const group=(name,parent)=>{
  const o=new T.Group();o.name=name
  parent?.add(o);return o
 }
 function batch(parent){
  const bins=new Map()
  function box(c,x,y,z,w,h,d,tilt=0){
   if(!bins.has(c))bins.set(c,[])
   bins.get(c).push(new T.Matrix4().makeRotationZ(tilt).scale(new T.Vector3(w,h,d)).setPosition(x,y,z))
  }
  function flush(){
   for(const [c,ms] of bins){
    const m=new T.InstancedMesh(cube,material(c),ms.length)
    ms.forEach((a,i)=>m.setMatrixAt(i,a));parent.add(m)
   }
   bins.clear()
  }
  return {box,flush}
 }
 function part(parent,c,x,y,z,w,h,d){
  const m=new T.Mesh(cube,material(c))
  m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m)
  return m
 }
 function label(parent,title,x,y,z,w,h,angle=0,color='#a4efff'){
  if(typeof document==='undefined')return
  const cv=document.createElement('canvas')
  cv.width=640;cv.height=128
  const c=cv.getContext('2d')
  c.fillStyle='#0e2030';c.fillRect(0,0,640,128)
  c.fillStyle='#f28343';c.fillRect(0,0,13,128)
  c.fillStyle=color;c.font='bold 73px system-ui';c.textAlign='center'
  c.fillText(title,322,89,596)
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}))
  m.position.set(x,y,z);m.rotation.y=angle;parent.add(m)
  return m
 }
 const install=root=>root.traverse(o=>{o.layers.set(1);o.layers.enable(dcLayer)})
 return {group,batch,part,material,lamp,label,install}
}
