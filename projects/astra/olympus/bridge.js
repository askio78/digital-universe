import * as T from 'three'
import {TOP} from './lift.js'

// Distant scenery in world space, shared by both cameras.
export function sky(scene){
 const planet=new T.Mesh(new T.SphereGeometry(697,96,64),new T.ShaderMaterial({
  vertexShader:`varying vec3 n; varying vec3 v;
  void main(){n=normal;v=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 n;varying vec3 v;
  void main(){
   vec3 N=normalize(n);
   float edge=1.-max(0.,dot(N,normalize(v)));
   float lat=N.y+.25*N.z+.012*sin(N.z*24.+N.y*16.);
   float b=.42+.09*sin(37.*lat)+.05*sin(lat*170.)+.04*sin(lat*370.);
   float sun=smoothstep(-.12,.86,dot(N,normalize(vec3(-.25,.75,.45))));
   vec3 c=vec3(.012,.036,.086)+sun*mix(vec3(.035,.185,.38),vec3(.74,.89,1.),b);
   gl_FragColor=vec4(c+vec3(.22,.55,.83)*pow(edge,4.),1.);
  }`}))
 planet.position.set(-2900,-492,-665)
 planet.layers.enable(1);planet.layers.enable(27);scene.add(planet)
 const pts=[]
 let seed=51
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<15000;i++){
  const t=rand()*6.283,u=rand()*2-1,r=Math.sqrt(1-u*u)
  pts.push(4200*r*Math.cos(t),4200*u,4200*r*Math.sin(t))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const stars=new T.Points(g,new T.PointsMaterial({size:1.55,color:0xb6d5ff,sizeAttenuation:false,fog:false}))
 stars.layers.set(1);stars.layers.enable(27);stars.layers.enable(31);scene.add(stars)
}
import {build} from './flagRoom.js'
import {assembly} from './flagGlass.js'
import {skeleton,box,group,ink,slate,orange,cyan,nameplate,steel} from './flagFrame.js'
export function bridge(scene){
 const room=group(scene,0,TOP,0),local=group(room,79,-1.7,0)
 local.rotation.y=Math.PI/2
 room.name='D++ / 全景式旗舰指挥中心'
 const m=build('D',true,true)
 local.add(m.scene)
 m.holo.visible=m.people.visible=m.wire.visible=m.paths.visible=m.slice.visible=false
 const shell=group(local)
 shell.name='D++ / B 外绕深箱梁 · 三段独立承压'
 const support=skeleton('deep')
 shell.add(support.g)
 const plates=assembly(shell)
 const doors=[-1,1].map(()=>box(room,steel,100,-.585,1.46,.9,2.23,.14))
 const emergency=group(room,94.551,-.38,3.42)
 emergency.name='PM-E · 舰桥应急席'
 box(emergency,slate,0,0,0,.054,.9,1.22)
 box(emergency,ink,-.036,.08,0,.018,.55,1.17)
 nameplate(emergency,'PM–E   /   AUX',-.048,.162,0,.985,.198,cyan,0,-Math.PI/2)
 for(let j=-4;j<=4;j++)box(emergency,j<2?cyan:orange,-.052,-.091,j*.108,.013,.066,.078,true)
 box(room,ink,101.97,-.06,0,.12,3.36,2.52)
 room.traverse(o=>{o.layers.set(1);o.layers.enable(27)})
 shell.traverse(o=>o.layers.enable(0))
 const lights=m.scene.children.filter(o=>o.isLight)
 for(const lamp of lights){lamp.userData.level=lamp.intensity}
 // Group remains at world X/Z for the separate Zeus / Athena hardwired channels.
 function update(s,windows,dc,grid,near=true){
  doors.forEach((o,i)=>o.position.x=100+(i?1:-1)*(.45+(s.y===TOP?s.open:0)*.9))
  const alert=dc.s.id==='BR',power=grid.powered('life')
  for(const d of m.dials)d.surface.material=d.materials[+alert]
  for(const [i,l] of lights.entries()){
   l.visible=near
   l.intensity=l.userData.level*(power?.86:.16)
   if(i<4)l.color.setHex(alert?(i%2?0xff4e23:0xff7c48):(i%2?0xffa34b:0x63c6ff))
  }
  plates(windows.snapshot())
 }
 function exportModel(){
  const model=room.clone()
  const drop=[]
  model.traverse(o=>{if(o.isLight||o.name==='BR / direct channels'||!o.visible)drop.push(o)})
  for(const o of drop)o.removeFromParent()
  return model
 }
 return {room,emergency,update,exportModel,m,shell}
}
