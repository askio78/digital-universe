import * as T from 'three'
import {TOP,furniture} from './lift.js'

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
 planet.layers.enable(1);scene.add(planet)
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
 stars.layers.set(1);stars.layers.enable(31);scene.add(stars)
}
export function bridge(scene){
 const room=new T.Group()
 room.position.y=TOP;scene.add(room)
 const ink=0x101b29,slate=0x29394b,steel=0x536578,ivory=0xa5b2ba,amber=0xff7737,ice=0xa2eaff
 const cube=new T.BoxGeometry(),mats=new Map()
 function block(c,x,y,z,l,h,w){
  if(!mats.has(c))mats.set(c,c===ice||c===amber?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.66}))
  const m=new T.Mesh(cube,mats.get(c));m.scale.set(l,h,w);m.position.set(x,y,z);room.add(m);return m
 }
 function display(title,x,y,z,angle,width,tilt=0){
  const c=document.createElement('canvas');c.width=768;c.height=192
  const ctx=c.getContext('2d'),map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  const screen=new T.Mesh(new T.PlaneGeometry(width,width/4),new T.MeshBasicMaterial({map}))
  screen.position.set(x,y,z);screen.rotation.order='YXZ';screen.rotation.y=angle;screen.rotation.x=tilt
  room.add(screen)
  return function draw(t){
   ctx.fillStyle='#081827';ctx.fillRect(0,0,768,192)
   ctx.fillStyle='#f58341';ctx.fillRect(0,0,12,192)
   ctx.font='bold 72px sans-serif';ctx.fillStyle='#d2f5ff';ctx.fillText(t||title,43,118,640)
   for(let i=0;i<9;i++){ctx.fillStyle=i<6?'#5ed6ec':'#254968';ctx.fillRect(711,156-i*16,30,9)}
   map.needsUpdate=true
  }
 }
 // Window framing, deck panels, overhead ribs and the upper landing.
 // L01-B independent shaft, x 98–102, z −6.5 to −2.6 m.
 block(ink,88.5,-1.81,0,19,.2,18)
 block(ink,100,-1.81,-7.75,4,.2,2.5)
 block(ink,100,-1.81,3.2,4,.2,11.6)
 block(slate,90.5,1.98,0,23,.22,18)
 block(slate,102,0,0,.3,4,18)
 for(let x=80;x<102;x+=2){
  if(x<=96)block(slate,x,-1.72,0,1.965,.04,17.98)
  else{
   block(slate,x,-1.72,-7.75,1.965,.04,2.48)
   block(slate,x,-1.72,3.2,1.965,.04,11.58)
  }
  block(ink,x,1.8,0,.17,.2,18)
 }
 for(const d of [-1,1]){
  block(slate,90.5,0,9*d,23,4,.26)
  for(let x=81;x<102;x+=4){
   block(steel,x,0,d*8.78,.42,3.6,.3)
   block(ice,x,.3,d*8.61,.095,1.6,.04)
   block(ink,x+1,0,d*8.84,1.48,2.95,.08)
  }
  for(const z of [2.8,7.6]){
   block(ink,90.5,1.62,d*z,23,.24,.54)
   block(ice,90.5,1.48,d*z,22.9,.04,.16)
   const cut=d<0&&z===2.8
   block(z===2.8?amber:ice,cut?88.5:90.5,-1.69,d*z,cut?18.85:22.85,.016,.05)
  }
 }
 for(const z of [-9,-6,-3,3,6,9])block(steel,79,0,z,.55,4,.28)
 for(const y of [-1.42,1.62])block(slate,79,y,0,.65,1,18)
 block(ice,79.35,-1,0,.03,.04,17.85)
 block(ink,97.98,0,5.15,.19,4,7.7)
 block(slate,100,1.28,1.95,4,1.36,1.39)
 block(slate,100,-1.76,1.95,4,.12,1.39)
 display('L01   轴向通道',100,1.22,1.24,Math.PI,2.55)()
 for(const d of [-1,1]){
  block(steel,100+d*1.45,-.55,1.95,1.1,2.3,1.39)
  block(amber,100+d*1,-.55,1.23,.16,2.3,.06)
 }
 const doors=[-1,1].map(()=>block(steel,100,-.55,1.46,.9,2.3,.12))
 display('指挥甲板   02',100,.2,-8.78,0,4.6)()
 display('舰桥   /   L01',97.86,.2,4.5,-Math.PI/2,3.4)()
 const monitors=[],emergency=new T.Group()
 emergency.name='PM-E · 舰桥应急席';room.add(emergency)
 for(const [i,[x,z,l,w]] of furniture.entries()){
  const base=room.children.length
  block(ink,x,-1.36,z,l*.82,.67,w*.82)
  block(steel,x,-1.06,z,l,.12,w)
  if(!i){
   block(ink,x,-1.11,z,.84,.19,.82)
   block(ink,x+.44,-.39,z,.25,1.4,1.15)
   block(steel,x+.49,.32,z,.24,.34,.79)
   for(const d of [-1,1]){
    block(slate,x,-.93,d*.51,.94,.44,.14)
    block(amber,x+.58,-.28,d*.48,.05,1.15,.05)
   }
   display('舰长席',x+.58,-.18,0,Math.PI/2,.81)()
  }else if(i===1){
   block(ink,x,-.88,z,l,.29,w)
   block(ice,x,-.73,z,l*.84,.026,w*.9)
  }else{
   block(slate,x,-.74,z,l,.5,w)
   block(ink,x,-.24,z,3.54,.84,.15).rotation.x=Math.sign(z)*.26
   monitors.push(display(['航行   待命','航向   保持','动力   待机','双环   静止'][i-2],x,-.23,z-Math.sign(z)*.1,z<0?0:Math.PI,3.28,-.26))
   for(let j=-6;j<=6;j++)block(j%4?ice:amber,x+j*.24,-.475,z-Math.sign(z)*.48,.15,.04,.08)
  }
  // Keep the complete PM-E console in its own named exportable assembly.
  if(x===87&&z>0)emergency.add(...room.children.slice(base))
 }
 monitors.forEach(draw=>draw())
 const status=display('',86.99,-.92,0,Math.PI/2,1.66,-.16)
 const holo=new T.Group(),wire=new T.MeshBasicMaterial({color:ice,wireframe:true,transparent:true,opacity:.46})
 room.add(holo);holo.position.set(86,0,0)
 function part(g,z){
  const m=new T.Mesh(g,wire);m.position.z=z;holo.add(m);return m
 }
 part(new T.BoxGeometry(.088,.088,2.4),0)
 part(new T.CylinderGeometry(.125,.05,.51,8),-1.07).rotation.x=Math.PI/2
 part(new T.CylinderGeometry(.18,.11,.58,8),1).rotation.x=Math.PI/2
 const wheels=[-.5,.46].map(z=>{
  const ring=part(new T.TorusGeometry(.415,.035,4,32),z)
  for(let i=0;i<4;i++){
   const spoke=new T.Mesh(new T.BoxGeometry(.82,.021,.024),wire)
   spoke.rotation.z=i*Math.PI/4;ring.add(spoke)
  }
  return ring
 })
 for(const a of [0,2.094,4.189]){
  const nozzle=part(new T.CylinderGeometry(.075,.062,.25,8),1.32)
  nozzle.rotation.x=Math.PI/2;nozzle.position.x=.115*Math.sin(a);nozzle.position.y=.115*Math.cos(a)
 }
 room.traverse(o=>o.layers.enable(1))
 let last
 return {room,emergency,update(s,turn,rings,drive,cooling,thrust,grid){
  doors.forEach((m,i)=>m.position.x=100+(i?1:-1)*(.45+(s.y===TOP?s.open:0)*.9))
  const mode=drive.every(Boolean)?'双环运行':turn?(drive[0]?'前环运行':'后环运行'):'双环静止'
  const key=mode+cooling+thrust+(grid?grid.bus()+grid.s.draw.toFixed(1):'')
  if(key!==last){
   monitors[0](thrust)
   status(mode+'   /   '+cooling)
   monitors[1](grid?'负载  '+grid.s.draw.toFixed(1)+' MW':'航向   保持')
   monitors[2](grid?'PM-E    '+grid.bus()+'    [ E ]':cooling);monitors[3](mode)
   wire.color.setHex(turn?0x50ffbc:ice);last=key
  }
  wheels.forEach((w,i)=>w.rotation.z=rings[i].rotation.x)
 }}
}
