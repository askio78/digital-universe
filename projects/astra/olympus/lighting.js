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
 for(const [x,y,z,range] of [[1.08,.89,2.77,3.9],[-1.08,.89,2.77,3.9],[0,1.22,-1,4.3],[0,1.18,-4.6,3.65]]){
  const l=new T.PointLight(0xffffff,0,range,2)
  l.name='EX-01 / 舱顶灯';l.position.set(x,y,z)
  l.layers.set(3);craft.add(l);lamps.push(l)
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
  lamps.forEach((l,i)=>{l.color.setHex(color);l.intensity=power*(i<2?1:1.7)})
  strips.forEach(m=>{m.emissive.setHex(color);m.emissiveIntensity=mode==='待机'?.5:1.6})
 }
}
