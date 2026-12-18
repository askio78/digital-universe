import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {arrival,route} from './freight.js'
import {cycle} from './myrmidon.js'
import {DOCK} from './sortie.js'
const $=id=>document.getElementById(id)
export function robotView(scene,depot,bay){
 const screen=$('cargoView'),slider=$('antStep')
 const display=new T.Group()
 function plate(radius,y,h,color){
  const part=new T.Mesh(new T.CylinderGeometry(radius,radius,h,80),new T.MeshStandardMaterial({color,roughness:.65}))
  part.position.y=y;display.add(part)
 }
 plate(.49,-.047,.065,0x1c2c3c)
 plate(.485,-.014,.006,0xe17932)
 plate(.472,-.006,.012,0x344658)
 for(let i=0;i<60;i++){
  const a=i*Math.PI/30
  const line=new T.Mesh(new T.BoxGeometry(.004,.002,i%5?.018:.039),new T.MeshBasicMaterial({color:i%5?0x7b94a7:0xf6b070}))
  line.rotation.y=a;line.position.set(.435*Math.sin(a),.001,.435*Math.cos(a));display.add(line)
 }
 const shadow=new T.Mesh(new T.CircleGeometry(.22,40),new T.MeshBasicMaterial({color:0x0c1822,opacity:.55,transparent:true}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.002;display.add(shadow)
 display.traverse(o=>o.layers.set(7));scene.add(display)
 depot.bot.root.traverse(o=>o.layers.enable(7))
 scene.children.filter(o=>o.isLight).forEach(o=>o.layers.enable(7))
 let play=false,run=false,time=0,yaw=.65,el=.31,dist=1.13,drag
 function state(on){
  play=on
  $('freeze').disabled=!run
  $('freeze').textContent=play?'暂停':time===cycle?'重播':'继续'
  $('practice').textContent=run?'模型检视':'搬运演练'
 }
 function reset(active){
  run=false;time=0;slider.value=0;drag=null
  screen.classList.toggle('ant',active)
  $('antPanel').hidden=!active
  state(false)
 }
 $('practice').onclick=()=>{
  run=!run;time=0;slider.value=0;state(run)
 }
 $('freeze').onclick=()=>{if(time>=cycle)time=0;state(!play)}
 slider.oninput=()=>{run=true;time=+slider.value;state(false)}
 screen.onpointerdown=e=>{
  if(e.target!==screen||!screen.classList.contains('ant'))return
  screen.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
 }
 screen.onlostpointercapture=()=>drag=null
 screen.onpointermove=e=>{
  if(!drag)return
  yaw-=(e.clientX-drag[0])*.007
  el=T.MathUtils.clamp(el+(e.clientY-drag[1])*.006,.1,1.25)
  drag=[e.clientX,e.clientY]
 }
 screen.onwheel=e=>{
  if(!screen.classList.contains('ant'))return
  e.preventDefault();dist=T.MathUtils.clamp(dist*Math.exp(e.deltaY*.001),.78,1.73)
 }
 $('antFile').onclick=async()=>{
  const b=$('antFile');b.disabled=true
  try{
   const copy=depot.bot.root.clone()
   copy.rotation.set(0,0,0);copy.position.set(0,0,0)
   const data=await new GLTFExporter().parseAsync(copy,{binary:true})
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}))
   a.download='MYR-01.glb';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
  }catch{b.textContent='导出失败 · 重试'}finally{b.disabled=false}
 }
 function draw(cam,dt){
  if(play){time=Math.min(cycle,time+dt);slider.value=time;if(time>=cycle)state(false)}
  const q=route(run?arrival+time:0)
  depot.move(q)
  if(run)bay.capsule.position.set(q.sample.x,q.sample.y,q.sample.z-46)
  const target=new T.Vector3(DOCK+.62,-5.31,q.robot.z)
  display.position.set(DOCK+.62,-5.61,q.robot.z)
  if(run){target.x-=.235;target.y+=.085}
  const a=run?yaw-.44:yaw-Math.PI/2
  cam.layers.set(run?6:7)
  const radius=dist*(run?1.57:1)
  cam.position.set(Math.sin(a)*Math.cos(el),Math.sin(el),Math.cos(a)*Math.cos(el)).multiplyScalar(radius).add(target)
  if(run)cam.position.y=Math.max(cam.position.y,-5.04)
  cam.lookAt(target)
  return [run?'MYR–01　/　'+q.robot.stage:'MYR–01　/　工蚁',
   run?'模拟载荷 20 kg　·　不计入库存　·　'+time.toFixed(1)+' / 13 s':'高 0.61 m　·　拖动环视，滚轮缩放　·　滑动时间条检查动作']
 }
 return {draw,reset}
}
