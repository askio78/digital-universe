import * as T from 'three'
import {shape} from './armourShape.js'

// Both warnings use the ship clock. Keep a red floor between peaks.
export function pulse(seconds,reduced=false){
 if(reduced)return 1
 const q=.5+.5*Math.cos(seconds*2*Math.PI/1.25)
 return q*q*(3-2*q)
}
export function moduleWarnings(hull){
 const group=new T.Group(),plates=new Map(),shine={value:0}
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 group.name='整板告警';hull.add(group)
 const fill=new T.ShaderMaterial({
  uniforms:{shine},transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,toneMapped:false,
  vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float shine;void main(){vec3 c=mix(vec3(.60,.012,.054),vec3(1.,.045,.048),shine);gl_FragColor=vec4(c,.39+.5*shine);}'
 })
 const outline=new T.LineBasicMaterial({color:0xff3d3d,depthWrite:false,transparent:true,toneMapped:false})
 function add(p){
  const g=shape([p]),panel=new T.Mesh(g.geo,fill),edge=new T.LineSegments(g.wire,outline)
  panel.name=p.id;panel.matrixAutoUpdate=false;panel.renderOrder=25;edge.renderOrder=26
  panel.add(edge);group.add(panel)
  for(const obj of [panel,edge]){obj.layers.set(1);obj.layers.enable(27)}
  plates.set(p.id,{p,panel,edge})
 }
 return function update(data,entries,live,inspect,xray){
  const active=new Set(),engines=new Set()
  for(const a of data.alerts){
   if(a.plate)active.add(a.plate)
   if(a.engine)engines.add(a.engine)
  }
  if(data.drill?.plate)active.add(data.drill.plate)
  if(data.drill?.engine)engines.add(data.drill.engine)
  shine.value=pulse(data.time,motion?.matches)
  fill.depthTest=outline.depthTest=!inspect
  outline.opacity=.60+.40*shine.value
  for(const [id,{p,panel,edge}] of plates)if(!active.has(id)||live?.get(id)!==p){
   group.remove(panel);panel.geometry.dispose();edge.geometry.dispose();plates.delete(id)
  }
  for(const id of active)if(!plates.has(id)&&live?.has(id))add(live.get(id))
  for(const {p,panel} of plates.values()){
   p.host.updateWorldMatrix(true,false)
   panel.matrix.copy(p.host.matrixWorld)
   panel.matrixWorldNeedsUpdate=true
   panel.visible=Math.abs(panel.matrix.determinant())>1e-7
  }
  for(const {p3,uni,lines,mesh} of entries)if(p3){
   const on=engines.has(p3)
   uni.warning.value=on?shine.value:-1
   lines.material.color.set(on?0xff624c:0x96f3ff)
   lines.material.opacity=on?.24+.48*shine.value:xray?.038:.25
   // In X-ray the failed unit stays solid. Occlusion still applies in the room.
   mesh.material.depthWrite=on||!xray
  }
 }
}
