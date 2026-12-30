import * as T from 'three'
import {point,center} from './armourPlates.js'
import {colors} from './armourField.js'

function shape(plates){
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
const ink=colors.map(c=>[...c.matchAll(/[\da-f]{2}/gi)].map(m=>parseInt(m[0],16)))
export function pixels(f){
 const rgba=new Uint8ClampedArray(f.w*f.h*4)
 for(let i=0;i<f.type.length;i++){
  if(!f.type[i])continue
  const rgb=ink[f.type[i]]
  for(let j=0;j<3;j++)rgba[4*i+j]=rgb[j]
  rgba[4*i+3]=255
 }
 return rgba
}
const vertexShader=`varying vec3 n;
void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const fragmentShader=`uniform vec3 tint;uniform float opacity;varying vec3 n;
void main(){
 vec3 v=normalize(n);
 float d=abs(dot(v,normalize(vec3(.28,.79,.49))));
 float rim=pow(1.-abs(v.z),2.);
 gl_FragColor=vec4(tint*(.23+.85*d+.34*rim)+vec3(.007,.016,.018),opacity);
 #include <colorspace_fragment>
}`
function fill(color,opacity){
 return new T.ShaderMaterial({uniforms:{tint:{value:new T.Color(color)},opacity:{value:opacity}},vertexShader,fragmentShader,side:T.DoubleSide,transparent:true,forceSinglePass:true})
}
const lineMat=(color,opacity)=>new T.LineBasicMaterial({color,opacity,transparent:true,depthWrite:false,toneMapped:false})
function pair(g,mesh,wire,order){
 const a=new T.Mesh(g.geo||g.geometry,mesh),b=new T.LineSegments(g.wire||g.edge,wire)
 a.renderOrder=order;b.renderOrder=order+1;a.add(b)
 a.matrixAutoUpdate=false
 return a
}
export function viewer(d,state,map,window3d,anchor){
 const {renderer,projector}=d,scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,4500)
 const pick=new T.Raycaster(),backdrop=fill(0x38667a,.84),backwire=lineMat(0x5895aa,.45)
 const surface=fill(0x3087a8,.99),outlines=lineMat(0x89ebff,.76)
 surface.polygonOffset=true;surface.polygonOffsetFactor=-1;surface.polygonOffsetUnits=-1
 const groups=[],ghost=[],marks=[],dynamic=[],targets=[]
 const pane=new T.Group(),shown=new T.Group(),overlay=new T.Group()
 scene.add(pane,shown,overlay)
 const path=new T.BufferGeometry(),vertices=new T.Float32BufferAttribute(new Float32Array(128*3),3)
 path.setAttribute('position',vertices)
 const wire=new T.Line(path,lineMat(0xfff4be,1)),pins=new T.Points(path,new T.PointsMaterial({color:0xffd673,size:6,depthTest:false,toneMapped:false,transparent:true}))
 wire.material.depthTest=false;wire.renderOrder=12;pins.renderOrder=13
 wire.frustumCulled=pins.frustumCulled=false
 scene.add(wire,pins)
 const markerWorld=new T.Group(),markerHolo=new T.Group()
 projector.hull.add(markerHolo);d.scene.add(markerWorld)
 const pose=new T.Vector3(),aim=new T.Vector3(),frame=new T.Vector4(),eye=new T.Vector3()
 let picked='',revision=-1,last=-1,config=null,focus=false,spin=0,yaw=-.34,pitch=.40,zoom=1,dirty=true
 const shared=[surface,outlines,backdrop,backwire]
 function dispose(list,parent,owned){
  for(const item of list){
   parent.remove(item)
   item.traverse(o=>{
    if(owned)o.geometry?.dispose()
    if(o.material&&!shared.includes(o.material)){o.material.map?.dispose();o.material.dispose()}
   })
  }
  list.length=0
 }
 function setup(){
  if(config===map.live&&ghost[0]?.geometry===projector.entries[0]?.geometry)return
  config=map.live;dirty=true;revision=-1
  dispose(groups,shown,true);dispose(ghost,pane,false);targets.length=0
  const nodes=new Map()
  for(const p of map.live.values()){
   if(!nodes.has(p.host))nodes.set(p.host,[])
   nodes.get(p.host).push(p)
  }
  for(const [host,plates] of nodes){
   const g=shape(plates),mesh=pair(g,surface,outlines,2)
   mesh.userData={host,plates:g.lookup};groups.push(mesh);shown.add(mesh);targets.push(mesh)
  }
  for(const e of projector.entries){
   const o=pair(e,backdrop,backwire,0)
   o.userData={spin:e.spin,interior:e.k==='inside'};pane.add(o);ghost.push(o)
  }
 }
 function highlight(p,f,selected){
  const g=shape([p]),color=f?.area?colors[f.worst]:0x64ffdb
  const mat=new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity:f?.area?(selected?.19:.11):.35,depthTest:false,depthWrite:false,toneMapped:false,forceSinglePass:true})
  const multi=pair(g,mat,lineMat(selected?0xffedd1:color,1),6)
  multi.children[0].material.depthTest=false
  if(f?.area){
   const tex=new T.DataTexture(new Uint8Array(pixels(f).buffer),f.w,f.h)
   tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true
   const actual=new T.Mesh(g.geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,transparent:true,alphaTest:.4,depthTest:false,depthWrite:false,toneMapped:false,forceSinglePass:true}))
   actual.renderOrder=9;multi.add(actual)
   // The emissive overlay belongs to the projection. The separate exterior
   // layer is depth-tested, and never enters the physical model or export.
   if(!map.trial&&!map.historical){
    const emblem=multi.clone()
    emblem.traverse(o=>{o.material=o.material.clone();o.layers.set(1);o.layers.enable(27);o.renderOrder+=15})
    emblem.material.opacity=.38;markerHolo.add(emblem)
    const skin=actual.clone()
    skin.material=actual.material.clone();skin.material.depthTest=true
    skin.material.polygonOffset=true;skin.material.polygonOffsetFactor=-3;skin.material.polygonOffsetUnits=-3
    skin.matrixAutoUpdate=false;markerWorld.add(skin)
    dynamic.push({p,emblem,skin})
   }
  }
  multi.userData={host:p.host};marks.push(multi);overlay.add(multi)
 }
 function update(){
  if(!map.live.size)return
  if(map.revision!==revision||picked!==state.id){
   for(const a of dynamic){a.skin.material.dispose();a.emblem.traverse(o=>o.material.dispose())}
   markerHolo.clear();markerWorld.clear();dynamic.length=0
   dispose(marks,overlay,true)
   const ids=new Set(map.active().map(f=>f.id));ids.add(state.id)
   for(const id of ids)if(map.live.has(id))highlight(map.live.get(id),map.read(id),id===state.id)
   revision=map.revision;picked=state.id;dirty=true
  }
  for(const {p,emblem,skin} of dynamic){
   p.host.updateWorldMatrix(true,false)
   const m=p.host.matrixWorld
   emblem.traverse(o=>o.material.depthTest=!(d.flagDesk.open()&&d.flagDesk.inspect()))
   emblem.matrix.copy(m);skin.matrix.copy(m)
   emblem.matrixWorldNeedsUpdate=skin.matrixWorldNeedsUpdate=true
   emblem.visible=skin.visible=Math.abs(m.determinant())>1e-7
   for(let host=p.host;host&&skin.visible;host=host.parent)if(!host.visible)skin.visible=false
  }
 }
 function align(p){
  const n=new T.Triangle(...p.faces[0].p).getNormal(new T.Vector3())
  const mid=point(p,...center(p))
  if(n.y*mid.y+n.z*mid.z<0)n.negate()
  n.transformDirection(p.host.matrixWorld)
  if(p.code==='BR')n.set(-1,0,0)
  if(Math.abs(n.x)>.97&&p.code!=='BR')n.x=mid.x>316?1:-1
  yaw=Math.atan2(n.x,n.z);pitch=Math.asin(Math.max(-.991,Math.min(.991,n.y)))
  spin=p.host.rotation.x
 }
 function setFocus(on){
  focus=on;zoom=1;dirty=true
  if(on){const p=map.live.get(state.id);p.host.updateWorldMatrix(true,false);align(p)}
  else{yaw=-.34;pitch=.40}
 }
 function render(now){
  setup();update()
  const p=map.live.get(state.id)
  if(!p)return
  const r=window3d.getBoundingClientRect()
  if(r.width<2||r.height<2)return
  const step=Math.floor(now/100)
  if(!dirty&&step===last)return
  dirty=false;last=step
  for(const o of ghost){o.visible=!o.userData.interior||state.xray;o.matrix.makeRotationX(d.devices.rings[o.userData.spin]?.rotation.x||0);o.matrixWorldNeedsUpdate=true}
  for(const m of [...groups,...marks]){
   const host=m.userData.host
   host.updateWorldMatrix(true,false)
   m.matrix.copy(host.matrixWorld);m.matrixWorldNeedsUpdate=true
   m.visible=Math.abs(m.matrix.determinant())>1e-7
  }
  const trace=state.trace||[]
  for(const [i,[id,u,v]] of trace.entries()){
   const plate=map.live.get(id),p=point(plate,u,v).applyMatrix4(plate.host.matrixWorld)
   vertices.setXYZ(i,p.x,p.y,p.z)
  }
  if(trace.length)vertices.needsUpdate=true
  path.setDrawRange(0,trace.length)
  const transparent=state.xray||focus
  for(const mat of [surface,backdrop])mat.depthWrite=!transparent
  surface.uniforms.opacity.value=state.xray?.065:focus?.18:.99
  backdrop.uniforms.opacity.value=state.xray?.035:focus?.065:.88
  outlines.opacity=state.xray?.19:focus?.34:.77;backwire.opacity=state.xray?.18:focus?.1:.38
  const span=(focus?Math.max(p.w*1.65,p.h*1.9*r.width/r.height,1):Math.max(759,254*r.width/r.height))/zoom
  const height=span*r.height/r.width
  cam.left=-span/2;cam.right=span/2;cam.top=height/2;cam.bottom=-height/2
  const chosen=(point(p,...state.uv)||point(p,...center(p))).applyMatrix4(p.host.matrixWorld)
  if(focus)aim.copy(point(p,...center(p))).applyMatrix4(p.host.matrixWorld)
  else aim.set(340,0,0)
  eye.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
  cam.up.set(0,1,0)
  if(focus&&['RA','RB'].includes(p.code)){
   const axis=new T.Vector3(1,0,0),angle=p.host.rotation.x-spin
   eye.applyAxisAngle(axis,angle);cam.up.applyAxisAngle(axis,angle)
  }
  cam.position.copy(aim).addScaledVector(eye,1500)
  cam.lookAt(aim);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  pose.copy(chosen).project(cam)
  anchor.hidden=Math.abs(pose.x)>.99||Math.abs(pose.y)>.98||Math.abs(p.host.matrixWorld.determinant())<1e-7
  anchor.style.left=(pose.x+1)*50+'%';anchor.style.top=(1-pose.y)*50+'%'
  anchor.classList.toggle('leftward',pose.x>.54);anchor.classList.toggle('below',pose.y>.35)
  anchor.classList.toggle('bad',!!map.read(p.id)?.area)
  renderer.getViewport(frame)
  const bg=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
  renderer.setViewport(r.left,innerHeight-r.bottom,r.width,r.height)
  renderer.setClearColor(0x061422,1)
  try{renderer.render(scene,cam)}finally{renderer.setViewport(frame);renderer.setClearColor(bg,alpha)}
 }
 function hit(x,y){
  const r=window3d.getBoundingClientRect()
  pick.setFromCamera({x:2*(x-r.left)/r.width-1,y:1-2*(y-r.top)/r.height},cam)
  for(const h of pick.intersectObjects(targets,false)){
   if(!h.object.visible)continue
   const p=h.object.userData.plates[h.faceIndex]
   if(focus&&p.id!==state.id&&!(state.trace&&p.group===map.live.get(state.id).group))continue
   const uv=[h.uv.x*p.w,h.uv.y*p.h]
   if(point(p,...uv))return {id:p.id,uv}
  }
 }
 return {render,update,hit,setFocus,get focused(){return focus},dirty(){dirty=true},
  rotate(dx,dy){yaw-=dx*.009;pitch=T.MathUtils.clamp(pitch+dy*.009,-1.48,1.48);dirty=true},
  zoom(delta){zoom=T.MathUtils.clamp(zoom*Math.exp(delta),.4,focus?12:5);dirty=true}}
}
