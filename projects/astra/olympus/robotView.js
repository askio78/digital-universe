import {reaction,recoveryTime} from './reaction.js'
import {workshop,slots} from './workshop.js'
import {moods,expression} from './face.js'
import {consoleRig} from './biped.js'
import {course} from './legDrive.js'
import {inspection} from './jetDrive.js'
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
  const line=new T.Mesh(new T.BoxGeometry(.004,.002,i%5 ? .018:.039),new T.MeshBasicMaterial({color:i%5?0x7b94a7:0xf6b070}))
  line.rotation.y=a;line.position.set(.435*Math.sin(a),.001,.435*Math.cos(a));display.add(line)
 }
 const shadow=new T.Mesh(new T.CircleGeometry(.22,40),new T.MeshBasicMaterial({color:0x0c1822,opacity:.55,transparent:true}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.002;display.add(shadow)
 display.traverse(o=>o.layers.set(7));scene.add(display)
 depot.bot.root.traverse(o=>o.layers.enable(7))
 scene.children.filter(o=>o.isLight).forEach(o=>o.layers.enable(7))
 let two=false,station,jet=false,fixture,legs=false,track
 let waveTime=5,inspect=false,closing=false,curl=0
 const controlsH01=['食指','中指','拇指'].map(name=>{
  const label=document.createElement('label'),input=document.createElement('input')
  label.style.cssText='display:flex;align-items:center;gap:12px;margin:7px 6px'
  input.type='range';input.min=0;input.max=100;input.value=0
  input.style.cssText='flex:1;accent-color:#fa8c40'
  input.oninput=()=>{closing=false;curl=0;$('grasp').textContent='握拳'}
  label.append(name,input);$('digits').append(label)
  return input
 })
 function hands(on=false){
  inspect=on;waveTime=5;closing=false;curl=0;pushTime=recoveryTime
  $('grasp').textContent='握拳'
  $('handView').textContent=on?'退出调试':'三指调试'
  $('digits').hidden=!on
  controlsH01.forEach(input=>input.value=0)
  if(on)focusFace(false)
 }
 $('wave').onclick=()=>{hands();focusFace(false);waveTime=0}
 $('handView').onclick=()=>hands(!inspect)
 $('grasp').onclick=()=>{
  if(!inspect)hands(true)
  closing=!closing
  $('grasp').textContent=closing?'松开':'握拳'
  curl=closing?1:-1
 }
 let choice=0,closeup=false
 function focusFace(on){
  if(on)hands()
  closeup=on
  $('portrait').textContent=on?'全身':'面屏特写'
  $('portrait').classList.toggle('on',on)
 }
 $('portrait').onclick=()=>focusFace(!closeup)
 moods.forEach((label,i)=>{
  const b=document.createElement('button')
  b.textContent=label;b.classList.toggle('on',!i)
  b.onclick=()=>{
   choice=i
   for(const o of $('moods').children)o.classList.toggle('on',o===b)
  }
  $('moods').append(b)
 })
 let play=false,run=false,time=0,yaw=.65,el=.31,dist=1.13,drag
 let pushTime=recoveryTime,ball=false,idleTime=0,apart=false,gap=0
 function split(on){
  hands()
  $('handTools').hidden=on||run
  apart=on;pushTime=recoveryTime
  $('portrait').disabled=on||run
  if(on)focusFace(false)
  $('coupling').textContent=on?'合上接口':'拆开接口'
 }
 let rig,installed='W01',next,bench=false,clock=0,rolling=false,detail=false
 const timeline=$('forgeTime')
 function controls(){
  const done=clock===13
  $('forgeLabel').textContent='当前 '+installed+'　→　目标 '+next
  $('forgePlay').textContent=done?'确认安装':rolling?'暂停':clock?'继续':'开始换装'
  $('forgeLeave').textContent=clock?'取消换装':'返回检视'
  $('forgeView').textContent=detail?'查看全景':'工位特写'
  for(const [i,b] of [...$('targets').children].entries()){
   b.disabled=slots[i]===installed||clock>0||rolling
   b.classList.toggle('on',slots[i]===next)
  }
 }
 slots.forEach((id,i)=>{
  const button=document.createElement('button')
  button.textContent=id+' '+['四轮','滚珠','舰外','四足','双足'][i]
  button.onclick=()=>{next=id;controls()}
  $('targets').append(button)
 })
 function hideBench(){
  if(rig)rig.root.visible=false
  depot.bot.root.visible=true
  bench=rolling=false
  $('forgePanel').hidden=true
  $('cargoLabel').textContent='MYR–01　/　工蚁 · 模块检视'
 }
 function leave(id){
  hideBench();$('antPanel').hidden=false;setBase(id)
 }
 $('forgeOpen').onclick=()=>{
  if(!rig){rig=workshop();scene.add(rig.root)}
  setBase(installed);focusFace(false)
  next=slots[(slots.indexOf(installed)+1)%slots.length]
  bench=true;detail=rolling=false;clock=0;timeline.value=0
  $('antPanel').hidden=true;$('forgePanel').hidden=false
  display.visible=depot.bot.root.visible=false
  $('cargoLabel').textContent='K1　 /　工蚁　·　底盘装配'
  rig.root.visible=true
  controls()
 }
 $('forgeLeave').onclick=()=>leave(installed)
 $('forgeView').onclick=()=>{detail=!detail;controls()}
 $('forgePlay').onclick=()=>{
  if(clock===13){leave(next);return}
  rolling=!rolling;controls()
 }
 timeline.oninput=()=>{rolling=false;clock=+timeline.value;controls()}
 function forgeDraw(cam,dt){
  if(rolling){
   clock=Math.min(13,clock+dt);timeline.value=clock
   if(clock===13){rolling=false;controls()}
  }
  const q=rig.pose(installed,next,clock)
  const target=new T.Vector3(0,detail ? q.y+.027:.135,detail ? .72:.23)
  const r=dist*(detail?1.25:2.48),angle=yaw-.18,pitch=Math.min(1.35,detail?el:el+.15)
  cam.layers.set(7)
  cam.position.set(Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch)).multiplyScalar(r).add(target)
  cam.lookAt(target)
  return ['赫菲斯托斯　/　换装台',(clock?q.phase:'选择目标底盘')+'　·　'+clock.toFixed(1)+' / 13 s']
 }
 function setBase(id){
  installed=id
  const on=id==='B01',useJet=id==='T01',useLegs=id==='L04'
  two=id==='L02'
  if(two&&!station){station=consoleRig();scene.add(station.rig)}
  if(station)station.rig.visible=false
  $('twoBase').classList.toggle('on',two)
  legs=useLegs
  if(legs&&!track){track=course();scene.add(track)}
  if(track)track.visible=false
  display.visible=true
  $('legBase').classList.toggle('on',legs)
  jet=useJet
  if(jet&&!fixture){fixture=inspection();display.add(fixture.panel)}
  if(fixture)fixture.panel.visible=false
  $('jetBase').classList.toggle('on',jet)
  ball=on;run=false;time=gap=idleTime=0;slider.value=0;split(false)
  depot.bot.configure(id)
  $('wheelBase').classList.toggle('on',!ball&&!jet&&!legs&&!two)
  $('ballBase').classList.toggle('on',ball)
  slider.setAttribute('aria-label',two?'作业进度':legs?'越障进度':jet?'检修进度':ball?'滚动进度':'搬运进度')
  state(false)
 }
 $('nudge').onclick=()=>{if(ball&&!run&&!apart&&gap===0&&pushTime>=recoveryTime){hands();focusFace(false);pushTime=0}}
 $('twoBase').onclick=()=>setBase('L02')
 $('legBase').onclick=()=>setBase('L04')
 $('jetBase').onclick=()=>setBase('T01')
 $('wheelBase').onclick=()=>setBase('W01')
 $('ballBase').onclick=()=>setBase('B01')
 $('coupling').onclick=()=>{if(!run)split(!apart)}
 function state(on){
  play=on;pushTime=recoveryTime
  $('nudge').hidden=!ball||run
  $('freeze').disabled=!run
  $('freeze').textContent=play?'暂停':time===cycle?'重播':'继续'
  $('coupling').disabled=run
  $('portrait').disabled=run||apart
  if(run){split(false);focusFace(false)}
  $('practice').textContent=run?'模型检视':two?'作业演练':legs?'越障演练':jet?'检修演练':ball?'移动演练':'搬运演练'
 }
 function reset(active){
  hideBench()
  focusFace(false);$('moods').firstChild.click()
  setBase('W01');drag=null;shadow.position.x=shadow.position.z=0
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
  if(e.target!==screen||!screen.classList.contains('ant'))return
  e.preventDefault();dist=T.MathUtils.clamp(dist*Math.exp(e.deltaY*.001),.78,1.73)
 }
 $('forgeFile').onclick=()=>download($('forgeFile'),rig.root,'Hephaestus-01.glb')
 $('antFile').onclick=()=>download($('antFile'),depot.bot.root)
 async function download(b,source,filename){
  b.disabled=true
  try{
   const name=filename||(two?'MYR-01-L02.glb':legs?'MYR-01-L04.glb':jet?'MYR-01-T01.glb':ball?'MYR-01-B01.glb':'MYR-01.glb')
   const copy=source.clone()
   copy.rotation.set(0,0,0);copy.position.set(0,0,0)
   const data=await new GLTFExporter().parseAsync(copy,{binary:true})
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}))
   a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
  }catch{b.textContent='导出失败 · 重试'}finally{b.disabled=false}
 }
 function draw(cam,dt){
  if(bench)return forgeDraw(cam,dt)
  if(play){time=Math.min(cycle,time+dt);slider.value=time;if(time>=cycle)state(false)}
  const freight=run&&!ball&&!jet&&!legs&&!two
  display.visible=!((legs||two)&&run)
  if(station)station.rig.visible=two&&run
  if(track)track.visible=legs&&run
  if(fixture){
   fixture.panel.visible=jet&&run
  }
  waveTime=Math.min(5,waveTime+dt)
  if(curl)controlsH01.forEach((input,i)=>{
   input.value=Math.min(100,Math.max(0,+input.value+dt*curl*(212-i*21)))
  })
  idleTime+=dt
  pushTime=Math.min(recoveryTime,pushTime+dt)
  $('nudge').disabled=apart||gap>0||pushTime<recoveryTime
  gap=T.MathUtils.clamp(gap+(apart?1:-1)*dt*2.5,0,1)
  const q=route(freight?arrival+time:0)
  depot.move(q,true)
  if(freight)bay.capsule.position.set(q.sample.x,q.sample.y,q.sample.z-46)
  const target=new T.Vector3(DOCK+.62,-5.31,q.robot.z)
  display.position.set(DOCK+.62,-5.61,q.robot.z)
  if(freight){target.x-=.235;target.y+=.085}
  let motion
  if(!freight){
   motion=depot.bot.exhibit(run?time:idleTime,run,gap,pushTime,{waveTime,fingers:inspect?controlsH01.map(input=>input.value/100):null})
   if(jet&&run)fixture.update(motion)
   const offset=motion.offset.applyQuaternion(depot.bot.root.quaternion)
   depot.bot.root.position.add(offset)
   shadow.position.set(offset.x,.002,offset.z)
   shadow.scale.setScalar(ball ? .63:jet ? .74:1)
   if(two){
    target.y+=.042
    if(run){
     station.rig.position.copy(display.position)
     station.update(motion)
     target.x-=.31+.23*motion.offset.x
    }
   }
   if(legs){
    target.y+=run ? .024:0
    if(run){
     track.position.copy(display.position)
     target.x+=offset.x;target.y+=offset.y
    }
   }
   if(jet){target.y+=.03;if(run){target.x-=.21;target.y+=.16}}
   target.y+=(ball ? .052:0)+gap*.079
  }
  const face=expression(run?time:idleTime,{choice,run,push:pushTime,apart})
  if(waveTime<3.18){
   if(!choice)face.mood=2
   depot.bot.head.rotation.z+=.12*Math.sin(waveTime*3.6)*Math.sin(Math.PI*waveTime/3.18)
  }
  depot.bot.face(face)
  if(face.mood===5&&!run)depot.bot.head.rotation.x+=.22
  const a=freight?yaw-.44:yaw-Math.PI/2+(two&&run ? 1.43:legs&&run ? .61:jet&&run ? 1.59:0)
  cam.layers.set(freight?6:7)
  const pitch=jet ? el-.22:ball ? Math.max(.025,el-.16):el
  const radius=dist*(freight?1.57:1+(!run ? .08:0)+(two ? (run ? .37:.24):legs ? .28:0)+(jet ? (run ? .32:.1):0)+gap*.23+(ball ? .15:0)+(run ? .19:0))
  cam.position.set(Math.sin(a)*Math.cos(pitch),Math.sin(pitch),Math.cos(a)*Math.cos(pitch)).multiplyScalar(radius).add(target)
  if(freight)cam.position.y=Math.max(cam.position.y,-5.04)
  if(!run&&!closeup&&!inspect&&cam.aspect>1.35){
   const shift=new T.Vector3(Math.cos(a),0,-Math.sin(a)).multiplyScalar(radius*.118)
   target.add(shift);cam.position.add(shift)
  }
  if(inspect){
   const wrist=depot.bot.root.getObjectsByProperty('name','腕部快换接口')[1]
   wrist.getWorldPosition(target)
   target.y+=.063
   cam.position.set(Math.sin(a)*Math.cos(pitch),Math.sin(pitch),Math.cos(a)*Math.cos(pitch)).multiplyScalar(.274*dist).add(target)
  }
  if(closeup){
   const head=depot.bot.head
   head.getWorldPosition(target)
   const direction=new T.Vector3(0,.06,1).applyQuaternion(head.getWorldQuaternion(new T.Quaternion()))
   const zoom=Math.max(.46,.54*dist)
   cam.position.copy(target).addScaledVector(direction,zoom)
   const right=new T.Vector3(direction.z,0,-direction.x).normalize()
   if(cam.aspect>1.3){
    target.addScaledVector(right,.062*zoom)
    cam.position.addScaledVector(right,.062*zoom)
   }
   target.y+=.03*zoom
  }
  cam.lookAt(target)
  if(waveTime<3.18)return ['H01　/　挥手问好','三指机械手　·　肩肘腕联动']
  if(inspect)return ['H01　/　三指机械手','独立调节指节　·　拖动环视　·　滚轮缩放']
  if(closeup)return ['CORE–01　/　表情面屏',(choice?'手动':'自动')+'　·　'+moods[face.mood]+'　·　滚轮缩放']
  if(two)return ['MYR–01　/　L02 双足',run?motion.phase+'　·　'+time.toFixed(1)+' / 13 s':apart?'腰部快锁 · 分离检视':'双足驻停　·　检修台复位']
  if(legs)return ['MYR–01　/　L04 四足',run?motion.phase+'　·　'+time.toFixed(1)+' / 13 s':apart?'腰部快锁 · 分离检视':'四足驻停　·　阶梯高 50 / 90 mm']
  if(jet)return ['MYR–01　/　T01 舰外推进',run?motion.phase+'　·　'+time.toFixed(1)+' / 13 s':apart?'腰部快锁 · 分离检视':'冷气姿控　·　检修待命']
  if(ball)return ['MYR–01　/　B01 滚珠','CORE–01　·　'+(run?motion.phase+'　'+time.toFixed(1)+' s':apart?'腰部快锁 · 分离检视':pushTime<recoveryTime?reaction(pushTime).phase:'陀螺仪　·　平衡驻停')]
  if(apart)return ['MYR–01　/　W01 四轮','CORE–01　·　腰部快锁 · 分离检视']
  return [run?'MYR–01　/　'+q.robot.stage:'MYR–01　/　工蚁',
   run?'H02　·　模拟 20 kg　·　不计入库存　·　'+time.toFixed(1)+' / 13 s':'高 0.61 m　·　拖动环视，滚轮缩放　·　滑动时间条检查动作']
 }
 return {draw,reset}
}
