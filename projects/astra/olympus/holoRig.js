import * as T from 'three'
import {hoists,levels,centres,lounge} from './hangars.js'
import {colours} from './holoSignals.js'
import {centre} from './holoControl.js'
import {hullMeshes} from './holoMesh.js'
import {moduleWarnings} from './holoModules.js'

// Reuse the 2.14 projection in the room's world coordinates, outside the
// physical ship export. No new walking surfaces, colliders or light sources.
export function holoRig(scene,ship,devices,systems){
const v=(...a)=>new T.Vector3(...a)
const {projection}=devices,s=projection.s
const mount=new T.Group(),pivot=new T.Group(),hull=new T.Group(),detail=new T.Group(),fx=new T.Group()
mount.name='D++ · 全息态势台'
mount.position.set(...centre);mount.position.y-=.30;pivot.position.y=.30
mount.visible=false;scene.add(mount);mount.add(pivot);pivot.add(hull);hull.add(detail,fx)
pivot.scale.setScalar(1/800);hull.position.x=-340
const entries=[],warnings=moduleWarnings(hull)
const clock={value:0}
function install({k,spin,p3,geometry,edge}){
 const uni={warning:{value:-1},tick:clock,col:{value:new T.Color()},strength:{value:1}}
 const material=new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:true,side:T.DoubleSide,forceSinglePass:true,
 vertexShader:`varying vec3 N;varying vec3 P;varying vec3 local;
 void main(){vec4 pos=modelViewMatrix*vec4(position,1.);P=-pos.xyz;N=normalMatrix*normal;local=position;gl_Position=projectionMatrix*pos;}`,
 fragmentShader:`uniform float tick,strength,warning; uniform vec3 col;
 varying vec3 N;varying vec3 P;varying vec3 local;
 void main(){
 vec3 n=normalize(N);
 float edge=pow(1.-abs(dot(n,normalize(P))),2.);
 float lit=.23+.54*abs(dot(n,normalize(vec3(.30,.86,.41))))+.32*edge;
 float bands=smoothstep(.78,1.,cos(local.y*1.18))*.10;
 float scan=1.-smoothstep(0.,22.,abs(local.x-mod(tick*79.,820.)+64.));
 vec3 c=col*(lit+bands+.28*scan)+vec3(.16,.34,.36)*edge+.08*scan;
 gl_FragColor=vec4(c,strength*(.76+.20*edge+.1*scan));
 #include <colorspace_fragment>
 if(warning>=0.0){
  float l=clamp(lit,0.,1.);
  float modulate=.8+.18*l+bands*.66;
  vec3 lo=vec3(.49+.35*l,.009+.064*l,.055+.08*l);
  vec3 hi=vec3(1.,.026+.094*l,.032+.06*l);
  vec3 red=mix(lo,hi,warning)*modulate+edge*vec3(.17,.17,.104);
  gl_FragColor=vec4(mix(gl_FragColor.rgb,red,.82+.18*warning),.95);
 }
 }`})
 const mesh=new T.Mesh(geometry,material);mesh.renderOrder=2;hull.add(mesh)
 const lines=new T.LineSegments(edge,new T.LineBasicMaterial({color:0x80e6ff,transparent:true,opacity:.48,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}))
 lines.renderOrder=6;hull.add(lines)
 entries.push({k,spin,p3,mesh,lines,uni,geometry,edge})
}
const palettes={
 ring:[0x2eacfa,0x99eeff],truss:[0x258be2,0x6de4ff],drive:[0x239beb,0x96f3ff],
 bay:[0x50d6fc,0x96ffff],port:[0x338dce,0x70d3ff],skin:[0x52cbff,0x9efaff],inside:[0x38e8ba,0xafffdf]
}
function wire(parent,pts,color,opacity,order=7,closed=false){
 const geo=new T.BufferGeometry().setFromPoints(pts)
 const obj=new (closed?T.LineLoop:T.Line)(geo,new T.LineBasicMaterial({color,transparent:true,depthWrite:false,opacity,toneMapped:false,blending:T.AdditiveBlending}))
 obj.renderOrder=order;parent.add(obj);return obj
}
function circle(parent,r,y,color,opacity){
 return wire(parent,Array.from({length:144},(_,i)=>v(Math.cos(i*Math.PI/72)*r,y,Math.sin(i*Math.PI/72)*r)),color,opacity,7,true)
}
const rings=[]
for(const r of [.118,.18,.25,.273,.37,.396])rings.push(circle(mount,r,-.295,0x4cdaff,r===.273?.82:.44))
const circleTicks=[]
for(let i=0;i<120;i++){
 const c=Math.cos(i*Math.PI/60),s=Math.sin(i*Math.PI/60)
 for(const r of [.365,i%10?.356:.328])circleTicks.push(v(c*r,-.294,s*r))
}
const ticks=new T.LineSegments(new T.BufferGeometry().setFromPoints(circleTicks),new T.LineBasicMaterial({color:0x99f8ff,transparent:true,opacity:.73,toneMapped:false}))
mount.add(ticks)
const glow=new T.Mesh(new T.PlaneGeometry(.89,.89),new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,
 vertexShader:'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 u; void main(){float r=length(u-.5)*2.;gl_FragColor=vec4(.025,.65,1.,.46*pow(max(0.,1.-r),1.7)+.12*exp(-abs(r-.62)*55.));}'}))
glow.rotation.x=-Math.PI/2;glow.position.y=-.295;mount.add(glow)
const rays=new T.Mesh(new T.CylinderGeometry(.32,.17,.305,72,1,true),new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
 vertexShader:'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 u;void main(){float f=pow(1.-u.y,1.75)*(.12+.06*pow(abs(sin(u.x*176.)),8.));gl_FragColor=vec4(.05,.75,1.,f);}'}))
rays.scale.y=2;rays.position.y=.005;mount.add(rays)
function block(parent,p,size,color,alpha=.9){
 const mat=new T.MeshBasicMaterial({color,transparent:true,opacity:alpha,depthTest:false,depthWrite:false,toneMapped:false})
 const b=new T.Mesh(new T.BoxGeometry(...size),mat);b.position.set(...p);b.renderOrder=10;parent.add(b);return b
}
const y=levels[1],mid=(centres[0]+centres.at(-1))/2
const route=(p,s,c)=>block(detail,p,s,c,.92)
route([291,0,0],[389,4,4],0xffb75e)
route([100,15,4.5],[4,30,4],0xffb75e)
route([89,28,0],[21,5,17],0x7fffe2)
for(const d of [1,-1]){
 for(const level of levels){
  route([mid,level,d*lounge],[68,3.7,3.7],0x67ffd8)
  for(const x of hoists)route([x,level,d*lounge/2],[3,3,lounge],0x67ffd8)
 }
 for(const x of hoists)route([x,y/2,0],[3,y,3],0xffb75e)
}
function palette(x){
 for(const {k,mesh,lines,uni} of entries){
  const ghost=x&&['skin','ring','port','drive','bay'].includes(k)
  const [col,edge]=palettes[k]
  mesh.visible=lines.visible=k!=='inside'||x
  mesh.material.depthWrite=!ghost
  mesh.renderOrder=ghost?4:2
  uni.col.value.set(x&&k==='truss'?0xfaa34c:col)
  uni.strength.value=ghost?(k==='ring'?.095:.028):.99
  lines.material.color.set(x&&k==='truss'?0xffd291:edge)
  lines.material.opacity=ghost?(k==='ring'?.11:.038):k==='drive'?.25:.50
 }
 detail.visible=x
}
function layers(o){o.layers.set(1);o.layers.enable(27)}
mount.traverse(layers)
const icons=[]
function mark(i){
 if(icons[i])return icons[i]
 const area=block(fx,[0,0,0],[1,1,1],0xffffff)
 const target=new T.Mesh(new T.RingGeometry(.76,1,40),new T.MeshBasicMaterial({side:T.DoubleSide,depthWrite:false,transparent:true,toneMapped:false}))
 const dot=new T.Mesh(new T.CircleGeometry(.32,24),target.material)
 const band=new T.Mesh(new T.TorusGeometry(101,3,6,80),target.material)
 band.rotation.y=Math.PI/2
 target.add(dot);fx.add(target,band)
 for(const obj of [area,target,dot,band]){layers(obj);obj.renderOrder=14}
 // Face the actual observing camera, including free walking and the captain.
 target.onBeforeRender=(_,__,camera)=>{
  hull.getWorldQuaternion(eye).invert()
  target.quaternion.copy(eye).multiply(camera.getWorldQuaternion(facing))
  target.updateMatrixWorld(true)
 }
 return icons[i]={area,target,band}
}
let config='',mode,shown=0
const eye=new T.Quaternion(),facing=new T.Quaternion()
function update(enabled,inspect=false){
 mount.visible=enabled&&projection.powered()&&!s.folded
 if(!enabled)return
 const data=projection.sample()
 if(!mount.visible)return data
 const version=[devices.portOps.s.fit.rise,...systems.slots].join('/')
 if(version!==config){
  for(const {mesh,lines} of entries)for(const o of [mesh,lines]){
   hull.remove(o);o.geometry.dispose();o.material.dispose()
  }
  entries.length=0
  hullMeshes(ship,devices.rings).forEach(install)
  hull.traverse(layers);config=version;mode=null
 }
 if(mode!==s.xray){mode=s.xray;palette(mode)}
 if(s.xray)for(const path of detail.children)path.material.depthTest=!inspect
 warnings(data,entries,devices.armour?.live,inspect,s.xray)
 clock.value=data.time;pivot.rotation.y=s.yaw
 for(const {spin,mesh,lines} of entries)if(spin>=0)mesh.rotation.x=lines.rotation.x=data.rings[spin].angle
 shown=0
 for(const alert of data.alerts){
  if(!alert.at)continue
  const {area,target,band}=mark(shown++),active=alert===data.active
  const colour=colours[alert.level]
  // Keep the complete reticle above the miniature in inspection views.
  // A walking observer behind bulkheads must not see it through the wall.
  area.material.depthTest=target.material.depthTest=!inspect
  target.renderOrder=active?18:15
  target.children[0].renderOrder=target.renderOrder
  area.material.color.setHex(colour);target.material.color.setHex(colour)
  target.material.opacity=active?1:.68;area.material.opacity=active?.95:.55
  for(const obj of [area,target,band])obj.position.set(...alert.at)
  area.scale.set(...alert.size);area.visible=!alert.ring;band.visible=!!alert.ring
  target.visible=true;target.scale.setScalar(active?23+4*Math.sin(data.time*4):12)
 }
 for(let i=shown;i<icons.length;i++)for(const obj of Object.values(icons[i]))obj.visible=false
 return data
}
return {update,mount,entries,hull}
}
