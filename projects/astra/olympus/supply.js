import {cargoView} from "./cargoView.js"
import * as T from 'three'
import {robotView} from './robotView.js'
import {handoff,segments} from './hangarCargo.js'
import {route,arrival} from './freight.js'
import {DOCK,seats} from './sortie.js'
const $=id=>document.getElementById(id)
export function supply(scene,renderer,berth,boat,release,wake,renderReceiving,grid){
 const {bay,depot,base,craft,trunk,hangars}=berth
 const local=(x,y,z)=>craft.localToWorld(new T.Vector3(x,y,z))
 const standby=route(0)
 const cam=new T.PerspectiveCamera(52,1,.025,150)
 for(const obj of [depot.root,bay.tube,bay.freight,bay.capsule,...scene.children.filter(o=>o.isLight)])
  obj.traverse(m=>m.layers.enable(6))
 // Keep the workpiece clear of the desktop controls. Only this camera moves.
 let offset=0
 function project(dt,wide=false){
  const clear=innerWidth>820&&innerHeight>520&&!$('workDock').hidden&&!document.body.classList.contains('folded')
  const goal=clear&&wide?Math.min(innerWidth*.103,142):0
  offset+=(goal-offset)*(1-Math.exp(-dt*10))
  if(Math.abs(offset-goal)<.2)offset=goal
  if(offset)cam.setViewOffset(innerWidth,innerHeight,offset,0,innerWidth,innerHeight)
  else if(cam.view?.enabled)cam.clearViewOffset()
  else cam.updateProjectionMatrix()
 }
 let tracking=false
 let sortie=null,rate=2,pause=false
 const eye=new T.Vector3(),aim=new T.Vector3()
 let duty=null
 const walking=()=>!!duty&&!duty.follow
 function follow(show){
  if(!duty)return
  if(duty.follow!==show)release()
  duty.follow=show;wake()
  document.body.classList.toggle('surface',show)
  $('cargoView').hidden=$('backToShip').hidden=!show
  $('runEnd').hidden=true
  $('visitReceipt').hidden=true
 }
 function beginDuty(){
  duty={follow:false,stage:'出航准备',progress:0,seconds:0}
  rate=1;pause=false
  $('jobDismiss').hidden=true
  $('duty').hidden=false
 }
 function finishDuty(label,completed=false){
  if(!duty)return
  follow(false)
  $('jobText').textContent=label
  $('toDock').classList.remove('on');$('toStock').classList.remove('on')
  $('toStock').textContent=duty.receipt?'总仓 S0'+duty.receipt.sector:'后环总仓'
  $('jobFill').style.width=completed||duty.receipt?'100%':'0%'
  $('jobDismiss').hidden=false
  $('followJob').hidden=$('jobSpeed').hidden=true
  $('runEnd').hidden=false
  duty=null
  wake()
 }
 $('backToShip').onclick=()=>follow(false)
 $('followJob').onclick=()=>follow(true)
 $('jobDismiss').onclick=()=>$('duty').hidden=true
 $('jobSpeed').onclick=()=>{
  if(!duty)return
  if(duty.paused){$(sortie?'flightPause':'runPause').click();return}
  if(sortie||commit)$('flightSpeed').click()
  else $('runSpeed').click()
 }
 function fly(s,step,recall,finish,flight){
  start(s,null,4)
  sortie={step,recall,finish,flight}
  pause=false;rate=1
  $('flightSpeed').textContent='1×';$('flightPause').textContent='暂停'
  $('supplyNav').hidden=$('endSupply').hidden=true
  $('voyagePanel').hidden=false
  $('recallFlight').textContent='安全召回'
  eye.copy(local(6.93,2.69,-9.8));aim.copy(local(0,-.73,-2.2))
 }
 $('flightSpeed').onclick=()=>{rate=rate===1?2:rate===2?4:1;$('flightSpeed').textContent=rate+'×'}
 $('flightPause').onclick=()=>{pause=!pause;$('flightPause').textContent=pause?'继续':'暂停'}
 $('recallFlight').onclick=()=>{
  if(!sortie)return
  sortie.recall();pause=false;$('flightPause').textContent='暂停'
  $('recallFlight').textContent='返航中'
 }
 function track(dt){
  const f=sortie.flight
  const n=pause?1:rate
  const prior=craft.position.clone()
  if(!pause)duty.seconds+=dt*n
  let q
  for(let i=0;i<n;i++)q=sortie.step(pause?0:dt)
  if(q.done){
   const finish=sortie.finish
   sortie=null;$('voyagePanel').hidden=true;close()
   if(!q.recall||inventory.mineral)finish()
   else finishDuty(inventory.cargo?'已召回 · 20 kg 水冰留在艇上':'已召回 · 信使号停泊')
   return
  }
  berth.update(f,boat.desk)
  const drift=craft.position.clone().sub(prior)
  eye.add(drift);aim.add(drift)
  const state=bay.update(q.time,!!inventory.cargo)
  bay.cover.visible=!(q.time>17.5)
  duty.returning=!q.recall&&['返航','进坞','锁定','接廊'].includes(f.phase)
  duty.dock=f.locked?f.berth.id+' 锁定':f.phase
  duty.stage='信使号 '+f.berth.id+' · '+(q.time?state.stage:q.phase)
  duty.progress=Math.min(.32,duty.seconds/254)
  duty.paused=pause;duty.speed=rate
  let target=craft.position.clone(),camera=target.clone().add(new T.Vector3(15,7,-21))
  const docked=f.r<99
  if(docked){
   camera=local(6.91,2.69,-9.8)
   target=local(0,-.73,-2.2)
  }
  if(f.returned&&f.locked){
   camera=local(6.62,-3.27,-3.79);target=local(1.92,-3.45,-4.96)
  }
  if(q.phase==='扫描'){
   camera.set(338,11,465);target.set(316,1,501)
  }
  if(q.time){
   const p=bay.fuselage.position,k=state.fly
   target=local(0,p.y,p.z-.69)
   camera=local(-10+6*k,p.y+2-1.2*k,p.z+7-5.6*k)
   if(q.time>17.5){
    target=local(.8,-3.5,-4.96);camera=local(4.1,-3.2,-4.5)
   }
  }
  const blend=1-Math.exp(-dt*n*(q.time?4:2.7))
  if(!pause){eye.lerp(camera,blend);aim.lerp(target,blend)}
  if(walking()){bay.cover.visible=true;return}
  cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(aim)
  cam.fov=58;cam.aspect=innerWidth/innerHeight;cam.far=2800;cam.layers.set(0);project(dt)
  $('cargoLabel').textContent='S01　/　信使号 · 自动实采'
  $('supplyTitle').textContent=q.time?state.stage:q.phase
  $('supplyNote').textContent='I–01　·　'+(inventory.mineral?'矿样 ':'艇载 ')+inventory.cargo+' kg　/　目标 R02 总仓'
  $('voyageState').textContent=q.recall?'安全返航':q.time?'无人机作业':f.locked?'机库联锁':'远程跟踪'
  const fog=scene.fog;scene.fog=null
  try{renderer.render(scene,cam)}finally{scene.fog=fog}
 }
 let mode='',t=0,commit=null,inventory,previous
 const robot=robotView(scene,depot,bay)
 const {kits}=berth
 let picked=-1
 seats.forEach(({name},i)=>{
  const b=document.createElement('button')
  b.textContent=name.slice(0,2);b.title=name+' · 检视或收回'
  b.onclick=()=>{
   picked=kits.select(i)
   for(const [j,item] of [...$('kitPick').children].entries())item.classList.toggle('on',j===picked)
  }
  $('kitPick').append(b)
 })
 const cell=cargoView(scene)
 const pages=['舱外服与背包','设备架与 S01','三机托架','低温仓','卸货演示','工蚁','货箱交接']
 function tab(i){
  robot.reset(i===5)
  cell.reset(i===6)
  if(i===5)$('cargoLabel').textContent='MYR–01　/　工蚁 · 模块检视'
  else if(i!==6)$('cargoLabel').textContent=i<3?'EX–01　/　信使号 · 舱载装备':'LC-01　/　货运甲板'
  kits.reset();picked=-1
  $('kitPick').hidden=i!==0
  for(const b of $('kitPick').children)b.classList.remove('on')
  t=0;mode=pages[i]
  for(const [j,b] of [...$('supplyNav').children].entries())b.classList.toggle('on',i===j)
  berth.update(duty?boat.s:{...boat.s,storage:1})
  bay.update(0,!!inventory.cargo)
  trunk.move();depot.move(route(0));depot.stock(inventory.ice)
 }
 pages.forEach((name,i)=>{
  const b=document.createElement('button')
  b.textContent=name;b.onclick=()=>{if(!commit)tab(i)}
  $('supplyNav').append(b)
 })
 function start(s,finish=null,page=0){
  if(mode)return
  tracking=!!duty&&!!finish
  if(!duty)release()
  inventory=s;commit=finish
  previous=[base.visible,craft.visible,hangars.world.visible];base.visible=craft.visible=hangars.world.visible=true
  document.body.classList.toggle('surface',!walking())
  $('cargoView').hidden=walking()
  $('supplyNav').hidden=$('endSupply').hidden=!!commit
  tab(finish?4:page)
  if(duty)$('runEnd').hidden=true
 }
 function close(){
  if(sortie){$('recallFlight').click();return}
  if(!mode||commit)return
  renderReceiving(null)
  robot.reset(false)
  cell.reset(false)
  kits.reset();mode='';bay.cover.visible=true
  berth.update(boat.s);bay.update(0,!!inventory.cargo)
  trunk.move();depot.move(route(0));depot.stock(inventory.ice)
  ;[base.visible,craft.visible,hangars.world.visible]=previous
  document.body.classList.remove('surface')
  $('cargoView').hidden=true;if(!duty)release();wake()
 }
 $('endSupply').onclick=close
 function draw(dt){
  if(sortie){track(dt);return}
  if(tracking)dt*=rate
  t+=dt
  const i=pages.indexOf(mode)
  let title=mode,info=''
  function view(x,y,z,a,b,c){
   if(i<=2||i===4&&t<9.3){
    cam.position.copy(local(x,y,z-46))
    cam.lookAt(local(a,b,c-46))
   }else{
    cam.position.set(DOCK+x,y,z)
    cam.lookAt(DOCK+a,b,c)
   }
  }
  cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?84:i<=1?70:i===2?40:i===5?48:52
  cam.up.set(0,1,0);cam.far=i===6?Math.max(480,350*innerHeight/innerWidth):150
  cam.layers.set(i>=3?6:1)
  bay.cover.visible=i!==2&&i!==4
  if(i<=1){
   if(!i)kits.draw(dt)
   const k=i?1:-1
   view(-k*1.1,-.086,41.837,k*1.73,-.297,41.906)
   info=i?'急救 · 维修 · 地质采样 · 信标　 /　下层保留样品接收位':picked<0?'六人配装　·　按座号抽出舱外服与背包':seats[picked].name+'　·　舱外服、头盔与生命保障背包　·　再按收回'
  }else if(i===2){
   bay.update(0,!!inventory.cargo)
   const dy=bay.fuselage.position.y
   view(.18,dy+.89,41.25,0,dy-.12,44.29)
   info='I–03 照明　 /　I–01 采样　 /　I–02 测绘　·　共用非增压机库'
  }else if(i===3){
   view(5.1,-3.21,20,-.9,-4.23,18)
   info='LC-01 货运层　 /　水冰 '+inventory.ice+' kg　 /　100 kg　·　每格 10 kg'
  }else if(i===5){
   [title,info]=robot.draw(cam,dt)
  }else if(i===6){
   [title,info]=cell.draw(cam,dt)
  }else{
   const berthId=boat.s.berth
   const move=handoff(berthId,t),q=move.freight,clock=move.time
   title=(commit?'实际卸货':'演示 · 不计入库存')+'　/　'+move.stage
   info=berthId.id+'　→　LC-01　→　TK-01　·　气闸 '+Math.round(q.pressure)+' kPa'
   if(clock>=arrival)info='W01　·　20 kg　/　'+(clock<24.35?'货运车 → 接收座':clock<27.5?'低温仓接收中':'接收完毕 · 确认归位')
   bay.inner.position.z=-4.96+.62*q.inner
   bay.outer.position.z=-4.96+.62*q.outer
   bay.freight.position.z=-4.96+.61*q.hatch
   bay.capsule.position.copy(craft.worldToLocal(new T.Vector3(...move.at)))
   trunk.move(move,berthId)
   depot.move(t<9.3?standby:q)
   depot.stock((commit?inventory.ice:0)+20*q.fill)
   if(t<9.3)view(6.62,-3.27,42.21,1.92,-3.45,41.04)
   else if(move.transport){
    const [x,y,z]=move.at
    cam.position.set(x+1.07,y+1.32,z+1.36)
    cam.lookAt(x,y,z)
    info=berthId.id+'  →  LC-01　/　密封转运　·　标高 '+y.toFixed(1)+' m'
   }
   else if(clock<15.6)view(q.x+2.51,-3.42,q.z+2.25,q.x,-4.97,q.z-.71)
   else if(clock<16)view(2.2,-3.43,19.6,.12,-5.04,17)
   else if(clock<25)view(.87,-4.52,q.robot.z+1.58,.345,-5.18,q.robot.z)
   else view(4.15,-2.97,19.6,-.82,-4.27,17)
   if(tracking&&!move.transport){
    const blend=1-Math.exp(-dt*7)
    eye.lerp(cam.position,blend)
    aim.lerp(new T.Vector3(0,0,-3).applyQuaternion(cam.quaternion).add(cam.position),blend)
    cam.position.copy(eye);cam.lookAt(aim)
   }
   if(tracking&&move.transport){eye.copy(cam.position);aim.set(...move.at)}
   if(t>=move.duration){
    if(commit){const finish=commit;commit=null;close();finish(tracking?rate:2);return}
    tab(3)
   }
  }
  $('supplyTitle').textContent=title
  $('supplyNote').textContent=info
  project(dt,i===6||i===0||i===5&&!$('forgePanel').hidden)
  const link=i===6&&cell.link()
  if(duty){
   if(i===6){
    const s=cell.status()
    Object.assign(duty,s,{stage:title,progress:.44+.56*s.progress})
    $('visitReceipt').hidden=true
    if(s.warning){close();finishDuty(s.warning);return}
   }else{
    duty.dock='停泊';duty.stage=title;duty.progress=.32+.12*t/segments(boat.s.berth).duration;duty.speed=rate
   }
   if(walking())return
  }
  if(link)renderReceiving(link,cam,dt)
  else renderer.render(scene,cam)
 }
 // Throttle only actual shipboard transfer and processing. An EX-01
 // already outside remains on its own drive and the protected landing bus.
 function cargoLoad(){
  if(!mode||sortie)return 0
  if(commit)return tracking?rate:1
  const q=cell.status()
  return q.running&&!q.paused?q.speed:0
 }
 function tick(dt){
  const waiting=grid&&cargoLoad()&&(grid.held('cargo')||(!commit&&grid.held('water')))
  draw(waiting?0:dt)
  if(waiting)$('supplyNote').textContent=waiting+' · 已制动，保留当前货物和进度'
  if(!duty)return
  $('toDock').classList.toggle('on',!!sortie&&!!duty.returning)
  $('toStock').classList.toggle('on',!!duty.sector)
  $('jobText').textContent=(waiting?'等待复电 · ':duty.paused?'已暂停 · ':'')+duty.stage+(duty.sector?'　→ S0'+duty.sector:'')
  if(!sortie&&duty.backhaul?.car){
   const p=duty.backhaul
   $('jobText').textContent+=' · 回箱 '+p.phase+' · 空车距 LC-01 '+p.car.distance.toFixed(0)+' m'
  }
  if(sortie&&!duty.returning&&duty.seconds>=45&&duty.seconds<66&&duty.dock==='自由飞行'){
   $('jobText').textContent+=' · 即将返航'
   $('toDock').classList.add('on')
  }
  $('jobFill').style.width=Math.min(100,duty.progress*100)+'%'
  $('jobSpeed').hidden=$('followJob').hidden=false
  $('jobSpeed').textContent=duty.paused?'继续':(duty.speed||rate)+'×'
  $('jobSpeed').disabled=!!duty.receipt||(!sortie&&!commit&&$('runSpeed').disabled&&!duty.paused)
 }
 return {cargoLoad,fly,run:cell.run,start,close,draw:tick,active:()=>!!mode,
  inFlight:()=>!!sortie,observe:cell.observe,beginDuty,finishDuty,follow,walking,duty:()=>duty,link:()=>cell.link()}
}
