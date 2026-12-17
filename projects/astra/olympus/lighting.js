import * as T from 'three'

// Hull blocks direct sunlight. Preserve the external scene's lighting through the windscreen.
function shield(shader){
 const chunk=T.ShaderChunk.lights_fragment_begin
  .replace('getDirectionalLightInfo( directionalLight, directLight );','$& directLight.color *= 0.038;')
  .replace('irradiance += getHemisphereLightIrradiance','irradiance += 0.26 * getHemisphereLightIrradiance')
 shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',chunk)
}
export function cabinLighting(craft){
 const lamps=[],strips=[]
 const frame=new T.MeshStandardMaterial({color:0x334455,metalness:.56,roughness:.42})
 const trim=new T.MeshStandardMaterial({color:0xb6bbc1,metalness:.44,roughness:.4})
 const lens=new T.MeshBasicMaterial({toneMapped:false})
 function fixture(x,z){
  const unit=new T.Group()
  unit.name='EX-01 / 顶灯组件 '+(lamps.length+1)
  unit.position.set(x,1.53,z);craft.add(unit)
  function bar(material,dx,y,dz,w,h,d){
   const m=new T.Mesh(new T.BoxGeometry(w,h,d),material)
   m.position.set(dx,y,dz);m.layers.enable(1);unit.add(m)
  }
  bar(frame,0,-.065,0,.54,.15,.86)
  bar(trim,0,-.146,0,.495,.034,.8)
  bar(frame,0,-.17,0,.445,.035,.76)
  bar(lens,0,-.195,0,.37,.026,.64)
  for(const k of [-1,1]){
   bar(frame,k*.243,-.142,0,.065,.12,.2)
   bar(frame,0,-.218,k*.15,.42,.022,.022)
   for(const j of [-1,1])bar(frame,k*.209,-.177,j*.361,.029,.024,.029)
  }
  return unit
 }
 for(const [x,y,z,range] of [[1.29,1.26,2.66,4.3],[-1.29,1.26,2.66,4.3],[0,1.26,-1,4.3],[0,1.26,-4.6,3.65]]){
  const l=new T.PointLight(0xffffff,0,range,2)
  l.name='EX-01 / 舱顶灯';l.position.y=y-1.53
  l.layers.set(3);fixture(x,z).add(l);lamps.push(l)
 }
 for(const part of craft.children){
  if(!part.isGroup||!part.userData.interior)continue
  part.traverse(o=>{
   const m=o.material
   if(!m?.isMeshStandardMaterial)return
   m.onBeforeCompile=shield
   if(m.emissiveIntensity>1)strips.push(m)
   else m.emissiveIntensity=.1
  })
 }
 let last
 return mode=>{
  if(last===mode)return
  last=mode
  const [color,power]=({正常:[0xfff0d9,13],待机:[0x84bfff,2.1],应急:[0xff3919,16]})[mode]
  lens.color.setHex(color).multiplyScalar(mode==='待机'?.56:1)
  lamps.forEach((l,i)=>{l.color.setHex(color);l.intensity=power*(i<2?1:1.7)})
  strips.forEach(m=>{m.emissive.setHex(color);m.emissiveIntensity=mode==='待机'?.5:1.6})
 }
}
