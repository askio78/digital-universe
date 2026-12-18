import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {cargoCell,gate,finish} from './cargoCell.js'

const $=id=>document.getElementById(id)
export function cargoView(scene){
 const screen=$('cargoView'),slider=$('loadTime')
 let cell,active=false,playing=false,accepted=false,time=0,zoom=1,yaw=.24,pitch=.31,drag,detail=false
 function controls(){
  slider.max=accepted?finish:gate
  slider.value=time
  $('loadPlay').textContent=time===finish?'重新演练':playing?'暂停':time===gate&&!accepted?'确认接货':time?'继续':'启动卸货'
  $('loadView').textContent=detail?'全景':'跟随货箱'
  $('loadView').classList.toggle('on',detail)
 }
 function reset(on){
  active=on;time=0;accepted=playing=detail=false;drag=null
  $('loadPanel').hidden=!on
  screen.classList.toggle('loadingCell',on)
  if(on&&!cell){
   cell=cargoCell();scene.add(cell.root)
   scene.children.filter(c=>c.isLight).forEach(c=>c.layers.enable(8))
  }
  if(cell)cell.root.visible=on
  if(on){
   $('cargoLabel').textContent='D01　/　标准货箱交接试验'
   zoom=1;yaw=.24;pitch=.31;controls()
  }
 }
 $('loadPlay').onclick=()=>{
  if(time===finish){time=0;accepted=false}
  if(time===gate)accepted=true
  playing=!playing;controls()
 }
 $('loadReset').onclick=()=>reset(true)
 $('loadView').onclick=()=>{detail=!detail;controls()}
 slider.oninput=()=>{time=+slider.value;playing=false;controls()}
 screen.addEventListener('pointerdown',e=>{
  if(!active||e.target!==screen)return
  screen.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
 })
 screen.addEventListener('lostpointercapture',()=>drag=null)
 screen.addEventListener('pointermove',e=>{
  if(!active||!drag)return
  yaw-=(e.clientX-drag[0])*.007
  pitch=T.MathUtils.clamp(pitch+(e.clientY-drag[1])*.006,.03,1.47)
  drag=[e.clientX,e.clientY]
 })
 screen.addEventListener('wheel',e=>{
  if(!active)return
  e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.53,1.7)
 },{passive:false})
 $('loadFile').onclick=async()=>{
  const button=$('loadFile');button.disabled=true
  playing=false;controls()
  try{
   const bytes=await new GLTFExporter().parseAsync(cell.root.clone(),{binary:true})
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}))
   link.download='D01-C01.glb';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  }catch{button.textContent='重试导出'}finally{button.disabled=false}
 }
 function draw(cam,dt){
  if(playing){
   const end=accepted?finish:gate
   time=Math.min(end,time+dt);slider.value=time
   if(time===end){playing=false;controls()}
  }
  const q=cell.pose(time)
  const target=detail?q.crate.clone():new T.Vector3(-.31,.49,-.54)
  const distance=zoom*(detail?1.7:3.24)*Math.max(1,.87*innerHeight/innerWidth)
  cam.layers.set(8)
  cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance).add(target)
  cam.lookAt(target)
  const waiting=time===gate&&!accepted
  $('loadStatus').textContent=waiting?'吊具已撤离　·　请确认接货':time===finish?'待检位已接收　·　演练不入账':'承托　/　'+q.owner+'　·　'+time.toFixed(1)+' s'
  return ['C01　/　'+(waiting?'等待确认':q.phase),'总重 20 kg　·　演练不计入库存']
 }
 return {reset,draw}
}
