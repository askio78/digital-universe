import * as T from 'three'
import {ground,height,choose,sites,stations,ease} from './terrain.js'
const $=id=>document.getElementById(id)
const palettes=[
 [0x321a24,0xf9b878,0xb36c4b,0x724335],
 [0x081633,0xc5ebfe,0xabcde1,0x6188ab],
 [0x170f24,0xe59b80,0x585568,0x322c36]
]
function landscape(i){
 const [sky,horizon,soil,rock]=palettes[i],world=new T.Scene()
 world.fog=new T.FogExp2(horizon,.012)
 const sun=new T.DirectionalLight(0xffebcb,3.55)
 sun.position.set(-22,33,12)
 world.add(sun,new T.HemisphereLight(0xd7eaff,0xc6a299,1.32))
 const fill=new T.DirectionalLight(0x86aaff,1.1);fill.position.set(10,5,-10);world.add(fill)
 const dome=new T.Mesh(new T.SphereGeometry(260,48,32),new T.ShaderMaterial({
  side:T.BackSide,uniforms:{sky:{value:new T.Color(sky)},horizon:{value:new T.Color(horizon)}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 sky,horizon;varying vec3 p;
   void main(){vec3 v=normalize(p);vec3 c=mix(horizon,sky,pow(smoothstep(-.08,.54,v.y),.44));
   float d=length(v-normalize(vec3(-.85,.24,-.56)));
   c+=vec3(1.,.78,.43)*(.12/(d+.05)+2.*(1.-smoothstep(.054,.056,d)));
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 }))
 world.add(dome)
 let seed=188
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const g=new T.PlaneGeometry(240,240,240,240).rotateX(-Math.PI/2)
 const pos=g.attributes.position,colors=[]
 for(let j=0;j<pos.count;j++){
  const x=pos.getX(j),z=pos.getZ(j),d=Math.hypot(x,z)
  const y=ground(i,x,z)+ease((d-38)/43)*(9+rand()*3+6*Math.sin(.16*x)*Math.sin(.2*z))
  pos.setY(j,y)
  colors.push(...new T.Color(soil).multiplyScalar(.78+.23*rand()+.1*Math.sin(x*.38+z*.7+y*6)).toArray())
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 const land=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true}))
 world.add(land)
 const stones=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({color:rock,flatShading:true}),560)
 const p=new T.Object3D()
 for(let j=0;j<stones.count;j++){
  const a=rand()*Math.PI*2,d=15+60*rand(),x=d*Math.sin(a),z=d*Math.cos(a)
  p.position.set(x,height(i,x,z),z)
  const r=.1+rand()**4*d*.063;p.scale.set(r,r*(.23+rand()),r*.86)
  p.rotation.set(rand(),a,rand());p.updateMatrix();stones.setMatrixAt(j,p.matrix)
 }
 world.add(stones)
 const cv=document.createElement('canvas');cv.width=cv.height=128
 const ctx=cv.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'#000f');gradient.addColorStop(.48,'#000a');gradient.addColorStop(1,'#0000')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(cv)
 const shadow=new T.Mesh(g.clone(),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map,polygonOffset:true,polygonOffsetFactor:-2}))
 const pt=choose(i)
 const uv=shadow.geometry.attributes.uv
 for(let j=0;j<pos.count;j++)uv.setXY(j,.5+(pos.getX(j)-pt.x-.75)/19,.5+(pos.getZ(j)-pt.z)/21)
 world.add(shadow)
 const pads=stations.map(([k,j],idx)=>{
  const f=pt.feet[idx]
  const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  m.position.set(pt.x+k*4.6,f.h+.04,pt.z+j*3.6)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(-f.dx,1,-f.dz).normalize())
  world.add(m);return m
 })
 return {world,pt,shadow,pads}
}
export function surface(berth,renderer,flight,release,wake){
 const {craft,frame}=berth,home=craft.parent
 const cam=new T.PerspectiveCamera(43,1,.1,320)
 const cache=[]
 let current=null,site=0,time=0,mode='',az=1.04,el=.28,radius=26,drag,trial
 const alive=()=>!!current
 function start(sim){
  if(current)return
  release();trial=sim
  berth.update({...flight,output:[0,0],reverse:0,side:0,lift:0})
  document.body.classList.add('surface')
  $('planet').hidden=false
  select(0)
 }
 function select(i){
  if(current&&mode!=='选址')return
  site=i;current=cache[i]??=landscape(i)
  current.world.add(craft)
  mode='选址';time=0;craft.rotation.set(0,0,0)
  for(const [j,b] of [...$('landingSites').children].entries())b.classList.toggle('on',i===j)
 }
 function leave(){
  if(!alive()||mode!=='选址')return
  home.add(craft);current=null;berth.update(flight)
  document.body.classList.remove('surface');$('planet').hidden=true;release();wake()
 }
 function action(){
  if(mode==='选址'&&current.pt){mode='降落';time=0}
  else if(mode==='着陆'){mode='起飞';time=0}
 }
 sites.forEach((name,i)=>{
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>select(i);$('landingSites').append(b)
 })
 $('trial').onclick=()=>start(true)
 $('landNow').onclick=action
 $('orbitReturn').onclick=leave
 const screen=$('planet')
 screen.onpointerdown=e=>{
  if(e.target!==screen)return
  screen.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
 }
 screen.onpointermove=e=>{
  if(!drag)return
  az-=(e.clientX-drag[0])*.006;el=T.MathUtils.clamp(el+(e.clientY-drag[1])*.005,-.04,1.32)
  drag=[e.clientX,e.clientY]
 }
 screen.onlostpointercapture=()=>drag=null
 screen.onwheel=e=>{if(e.target!==screen)return;e.preventDefault();radius=T.MathUtils.clamp(radius*Math.exp(e.deltaY*.001),16,50)}
 function key(e){
  if(e.repeat)return
  if(e.code==='KeyG')action()
  if(e.code==='Escape')leave()
 }
 function draw(dt){
  const {world,pt,shadow,pads}=current
  time+=dt
  if(mode==='降落'&&time>=10)mode='着陆'
  if(mode==='起飞'&&time>=10){mode='选址';if(!trial){leave();return}}
  const t=mode==='选址'?0:mode==='着陆'?10:mode==='起飞'?10-time:time
  const fold=ease((t-1.2)/3.2),deploy=ease((t-3)/3.4)
  const altitude=13*(1-ease((t-1.5)/8.5))
  const offset=1-ease((t-1.5)/5)
  craft.position.set(pt.x+offset*3,pt.y+altitude,pt.z-offset*8)
  const distances=pt.feet.map(f=>pt.y-f.h)
  const normals=pt.feet.map(f=>new T.Vector3(-f.dx*deploy,1,-f.dz*deploy).normalize())
  frame.pose(fold,deploy,deploy,distances,normals,.92*ease(altitude/.62))
  shadow.material.opacity=.82-.34*altitude/13
  pads.forEach(p=>p.material.opacity=.95*(1-ease(altitude/1.7)))
  const eye=craft.position.clone();eye.y-=1.05
  cam.position.set(radius*Math.sin(az)*Math.cos(el),radius*Math.sin(el),radius*Math.cos(az)*Math.cos(el)).add(eye)
  cam.position.y=Math.max(cam.position.y,height(site,cam.position.x,cam.position.z)+1.3)
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();cam.lookAt(eye)
  renderer.render(world,cam)
  const label=mode==='选址'?'悬停选址':mode==='着陆'?'四点着陆':t<1.5?'地形扫描':t<3?'折叠翼变位':t<6.5?'支腿变位':'垂直进近'
  $('zone').textContent=sites[site]+'　/　'+(mode==='起飞'?'自主起飞':label)
  $('groundReport').textContent=(pt.x||pt.z?'已避开陡坡 · 偏移 '+Math.hypot(pt.x,pt.z).toFixed(1)+' m':'落点通过')+'　最高坡度 '+Math.max(...pt.feet.map(f=>f.slope)).toFixed(1)+'°　目标净空 '+pt.clearance.toFixed(2)+' m'
  $('contact').textContent='离地余量 '+altitude.toFixed(1)+' m　·　'+(t===10?'已接地 4 / 4':'支腿展开 '+Math.round(deploy*100)+'%')
  $('gearStats').textContent=distances.map((d,i)=>['左后','左前','右后','右前'][i]+' '+(2.35+(d-2.35)*deploy).toFixed(2)).join('　')+' m'
  $('landNow').disabled=!['选址','着陆'].includes(mode)
  $('landNow').textContent=mode==='着陆'?'自主起飞 G':mode==='选址'?'自主降落 G':mode+'中'
  $('orbitReturn').hidden=mode!=='选址'
  $('orbitReturn').textContent=trial?'返回总装':'返回轨道'
  $('landingSites').hidden=mode!=='选址'
 }
 return {start,alive,draw,key}
}
