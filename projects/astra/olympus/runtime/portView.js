// Select the dock and vehicle cameras and update local flight controls.
import {here as onHangar,label as hangarLabel} from '../hangars.js'
import {waterFull} from '../warehouse.js'
import {seats} from '../sortie.js'
import {aligned03} from '../evaSeal.js'
import {sites,nameOf,PORT,INNER,OUTER} from '../eva.js'
import * as T from 'three'
import {berth} from '../hull.js'
import {$,v,clamp} from './session.js'

export function createPortView(session,assembly,transit,freight){
 const {travelState,cameraState}=session
 const {scene,wake,person,portOps,grid,systems}=assembly
 const {boat,flight,dockNear,inDock,localX,onDeck,evaHold,lock,air,inPassage,hot,outboundBlock}=transit
 const {monitor,mission}=freight

 function updatePort(){
  const d=air.side,side=nameOf(d),z=person.z*d,out=lock.outside(),near=lock.near(),inLock=z>INNER+.5&&z<OUTER-.5
  const admit=z>=INNER-3&&z<INNER-.5&&air.mode==='ready'
  const outbound=d*Math.sin(cameraState.yaw)>0
  const vacuumHint=outbound?'外门已开 · 向前出舱，按 E 复压回舰':'按 E 关闭外门并复压，或继续舱外活动'
  const entryHint=!grid.main()?'应急供电 · 仅返舱，沿内门返回':portOps.sim.queue.length?'母港调度中 · 等待泊位停稳':hot()?'主机热态 · 禁止泄压，请沿内门返回':monitor.duty()||boat.pilot()?'信使号作业中 · 暂停出舱':outbound?'按 E 关闭内门并泄压，或转身返回':'内门已开 · 向前走回轴向通道'
  const canCycle=!out&&!air.auto&&inLock&&['entry','vacuum','hold','verify'].includes(air.mode)
  const current=lock.chambers[d],check=air.mode==='verify',holding=air.mode==='hold'
  $('cycle').hidden=!near||out||!(admit||canCycle)
  $('cycle').disabled=canCycle&&air.mode==='entry'&&(evaHold()||air.armed)
  $('cycle').textContent=holding?'复核保障 E':check?'验压放行 E':admit?'开启内门 E':air.mode==='entry'?'泄压出舱 E':'复压回舰 E'
  for(const id of ['look','home','up','down'])$(id).hidden=!out
  $('tour').hidden=!out||(air.auto&&!air.tour)
  $('tour').textContent=air.tour?'取消巡航':'巡航至'+sites[air.site][0]
  $('home').hidden=!out||air.tour
  $('destination').hidden=!out||air.auto
  $('destination').textContent='目标 '+nameOf(air.target)+' · T 切换'
  if(!near)return
  $('stations').hidden=inPassage()
  $('ride').hidden=true
  $('deckName').textContent='奥林匹斯号　 /　'+side
  $('readout').textContent=side+'　·　'+Math.round(air.pressure)+' kPa'
  const modes={shut:'内门关闭中',admit:'正在开启内门',sealIn:'内门关闭中',pump:'正在泄压，等待外门解锁',release:'外门开启中',sealOut:'外门关闭中',fill:'正在复压，等待内门解锁'}
  let hint=(d>0?'沿橙色':'沿青色')+'引导线前往内门 · 距离 '+Math.round(INNER-z)+' 米'
  if(!outbound&&air.mode==='entry')hint=entryHint
  if(z>=INNER-.5)hint=air.mode==='vacuum'?'外门已开，向外移动至失重区':'请走离门槛再操作'
  if(admit)hint='按 E 开启内门，走入气闸'
  if(canCycle)hint=air.mode==='entry'?entryHint:vacuumHint
  if(check)hint='外门已锁 · 101 kPa 稳压后，按 E 核验开门'
  if(holding)hint=z>OUTER-.94?'门槛占用 · 向内退回双门之间':z<INNER+.94?'请退回内廊，等待复闭':current.fault+' · 保持原位，条件恢复后按 E'
  if(air.auto)hint='正在通过外门'
  if(air.armed&&air.mode==='entry')hint='沿内门步行回舰 · 复闭后自动清点'
  if(inLock&&!aligned03(person.x-PORT))hint='先对准中央标线再操作，横偏须在 230 mm 内'
  if(inLock&&air.mode==='entry'&&air.note.includes('不足'))hint=air.note
  $('info').textContent=modes[air.mode]||hint
  if(air.armed)$('readout').textContent+=' · 个人氧 '+Math.floor(lock.bank.report().suit)+' s'
  $('guide').textContent='WASD 移动　Shift 加速　E 操作气闸　·　通行时两道门互锁'
  if(out){
   const target=nameOf(air.target)
   $('deckName').textContent='奥林匹斯号　 /　舱外导航'
   $('readout').textContent='距'+target+'　'+Math.hypot(person.x-PORT,person.z-air.target*OUTER,air.height).toFixed(1)+' 米'
   $('home').textContent=air.auto?'取消返舱 R':'辅助返舱 R'
   $('home').disabled=air.auto&&air.leg==='对准入口'&&Math.hypot(person.z,air.height)<36
   $('info').textContent=air.tour?'检修巡航 · '+air.leg:air.auto?'辅助返舱 · '+air.leg:air.blocked?'接近舰体 · 请向外移动后再绕行':air.note.includes('保留原')?air.note:'按 T 切换返舱目标 · 按 R 自动绕行至入口'
   $('readout').textContent+=' · 个人氧 '+Math.floor(lock.bank.report().suit)+' s'
   $('guide').textContent='WASD 平移　空格上升　Q 下降　Shift 加速　M 地图'
  }
 }
 $('circuit').onclick=()=>{
  if(travelState.circuit)travelState.circuit=null
  else if(onDeck()&&Math.abs(localX())<2)travelState.circuit={phase:'center',distance:0,velocity:0}
  wake()
 }
 function updateDock(cam){
  const s=flight,piloting=boat.pilot(),free=boat.flying(),seated=s.phase==='就座'
  const z=boat.local().z+46,upperBay=onHangar(person),direction=s.berth.d*Math.sin(cameraState.yaw)
  const row=boat.row(),door=boat.doorway(),rider=s.phase==='乘坐'
  $('landingSlot').hidden=!!monitor.duty()||mission.active()||!inDock()||!onHangar(person)||!(free||seated||!piloting&&Math.abs(person.z)<=46)
  $('landingSlot').textContent='返航 '+boat.desk.s.target.id+' T'
  $('abortReturn').hidden=s.phase!=='返航'||!!monitor.duty()
  $('board').hidden=!inDock()||(!piloting&&!door&&row<0)||(piloting&&!free&&!seated)
  $('otherSeat').hidden=!inDock()||piloting||row<0
  if(row>=0)$('otherSeat').textContent=seats[row+1].name+' B'
  $('stow').hidden=!inDock()||!boat.present()||piloting||z<40.5||z>=43.5
  $('stow').textContent=(s.stow?'关闭':'开启')+'储物柜 C'
  document.body.classList.toggle('flight',free||cameraState.tailCam)
  $('slideLeft').hidden=$('slideRight').hidden=!free
  $('tailCam').hidden=s.seat!==0||(!seated&&!free)
  $('tailCam').textContent=cameraState.tailCam?'返回视角 N':'艇尾 N'
  $('limit').hidden=!free
  $('limit').textContent='推力 '+Math.round(s.limit*100)+'% X'
  $('perspective').hidden=!free
  $('perspective').textContent=cameraState.tailCam?'退出艇尾 V':cameraState.cockpit?'跟随视角 V':'驾驶视角 V'
  $('panorama').hidden=!free||cameraState.tailCam
  $('panorama').textContent=cameraState.panorama?'显示座舱 H':'全景 H'
  $('lap').hidden=!free
  const powered=s.power!=='断电',driveOn=!['断电','通电','待命'].includes(s.power)
  $('disembark').hidden=(!seated&&!rider)||powered
  $('supply').hidden=$('drive').hidden=!seated
  $('lamp').hidden=s.seat!==0
  $('supply').textContent=powered?'断电 P':'通电 P'
  $('supply').disabled=driveOn||!!monitor.duty()
  $('drive').textContent=driveOn?'停机 I':'启动推进 I'
  $('drive').disabled=['断电','通电','停机'].includes(s.power)||(!driveOn&&!!outboundBlock())
  $('lamp').textContent='照明 · '+s.light+' L'
  $('board').disabled=seated&&(s.power!=='就绪'||!!outboundBlock())
  $('board').classList.toggle('on',!$('board').disabled)
  $('supply').classList.toggle('on',seated&&(!powered||s.returned&&s.power==='待命'))
  $('drive').classList.toggle('on',seated&&(s.power==='待命'&&!s.returned||s.power==='就绪'&&s.returned))
  $('reverse').hidden=piloting
  for(const [id,walk,fly] of [['up','升','上升 空格'],['down','降','下降 Q'],['forward','前进','前进 W'],['back','后退','后退 S']]){
   const label=free?fly:walk
   if($(id).textContent!==label)$(id).textContent=label
  }
  if(!dockNear())return
  $('ride').hidden=true
  $('stations').hidden=inDock()
  if(!upperBay){
   $('deckName').textContent='LC-01　 /　密封货运与加工'
   $('readout').textContent=person.z<14?'货务区入口':person.z<22?'船务大厅':'货运升降机与观景廊'
   $('info').textContent=person.z>1.2?'沿橙线返回主轴 · 侧翼通往加工区':'沿橙线进入物流区 · 前往信使号请乘机库梯'
   return
  }
  $('deckName').textContent=s.berth.id+'　/　'+hangarLabel(s.berth.d)+'机库　·　'+(s.berth.tier?'上层':'下层')
  $('readout').textContent=piloting?'EX-01  信使　·　'+s.phase:z<14?'机库入口':z<22?'候船厅':z<40?'登艇廊':z<43.5?'装备舱':z<46.7?'乘员舱':'信使号驾驶舱'
  $('info').textContent=z<45.2?'沿橙线直行至驾驶位 · Shift 加速':'按 E 入座 · 转身可步行返回'
  $('board').textContent=free?'辅助回坞 R':seated?'申请离舰 E':door?(s.open?'关闭双门 E':'开启双门 E'):row>=0?seats[row].name+' E':''
  $('lap').textContent=s.phase==='绕舰巡航'?'停止巡航':'绕舰巡航'
  if(!piloting){
   if(inDock()&&direction<-.4)$('info').textContent='沿橙线返回轴向通道'
   if(door)$('info').textContent=z>39.28&&z<40.48?'门槛保护 · 请继续前行':boat.passage()?'双门已开 · 通行后可按 E 关闭':s.open?'正在依次开门':s.link||s.hatch?'正在关闭':'按 E 开启廊门与艇门'
   if(!door&&z>=40.5&&z<43.5)$('info').textContent='舱外服 · 生命保障背包 · 野外设备　/　C 操作 S01'
   else if(z>=43.5&&direction>=-.4)$('info').textContent=row===0?'E 主驾驶 · B 副驾驶':'沿过道前往驾驶舱 · E / B 选择座位'
   return
  }
  $('forward').hidden=$('back').hidden=!free
  $('up').hidden=$('down').hidden=!free
  $('guide').textContent=free?'W/S 前后　A/D 左右　空格/Q 升降　R 回坞':'舱门联锁 · 泊位锁定并复压后可离席'
  $('info').textContent=free?'距中轴 '+Math.round(s.r)+' 米　·　'+(s.phase==='绕舰巡航'?'巡航 '+Math.floor(s.lap*100)+'%':'高度 '+Math.round(s.r*Math.sin(s.a))+' 米'):seated?(hot()?'主机未冷却 · 请在舰尾停机':'泊位锁定 · 按 E 离舰，F 离席'):'自动引导中 · 请保持就座'
  if(free){
    const channels=[['主推',s.output[0]],['反推',s.reverse],[s.side>0?'右移':'左移',Math.abs(s.side)],[s.lift>0?'上升':'下降',Math.abs(s.lift)]]
    if(s.pulse&&(s.reverse||s.side||s.lift))$('info').textContent+='　·　'+s.pulse.mode
    $('info').textContent+='　·　'+(channels.filter(([,v])=>v>.0001).map(([name,v])=>name+' '+Math.max(1,Math.round(v*100))+'%').join('　')||'喷口待机')
   }
  if(rider||seated)$('info').textContent=seats[s.seat].name+(rider?' · 拖动环视 · F 离席':hot()?' · 主机未冷却':' · E 封舱离舰 · F 离席')
  if(seated){
   const hint={断电:s.returned?'F 离席 · 到尾门按 E 返回母舰':'P 接通电源 · F 离席',通电:'驾驶屏依次上线',待命:s.returned?'P 断电后离席 · I 再次启动':'I 启动推进 · 自动关闭双门',自检:'检查舱门、储物柜和泊位锁定',预热:'推进器预热中',就绪:s.returned?'I 停机 → P 断电 → F 离席':'E 申请离舰 · I 停机',停机:'等待推进器停转'}
   $('info').textContent='主驾驶　/　'+s.power+'　·　'+(outboundBlock()||hint[s.power])
   $('guide').textContent='点击驾驶台开关或使用快捷键 · L 切换照明'
  }
  scene.fog.density=.00034
  const sn=Math.sin(s.bank),cs=Math.cos(s.bank)
  if(['收廊','解锁','锁定','接廊'].includes(s.phase)){
   $('info').textContent='泊位监控　·　'+({收廊:'登艇廊收回',解锁:'释放锁爪',锁定:'锁爪闭合',接廊:'登艇廊对接'})[s.phase]
   cam.layers.set(0)
   const b=s.berth
   cam.position.set(b.x+6.65*b.d,b.y+3.1,47.55*b.d)
   cam.lookAt(b.x+.88*b.d,b.y-1.14,54*b.d)
  }else if(cameraState.tailCam&&(seated||free)){
   cam.layers.set(0)
   const craft=berth.craft
   cam.up.set(0,1,0).applyQuaternion(craft.quaternion)
   const az=seated?clamp(cameraState.tailYaw,-.66,.66):cameraState.tailYaw+.28
   const el=seated?clamp(cameraState.tailPitch+.14,-.32,.48):cameraState.tailPitch+.23
   const distance=seated?Math.min(11.2,9*cameraState.tailZoom):16*cameraState.tailZoom
   const target=new T.Vector3(0,-.35,-6.7).applyQuaternion(craft.quaternion).add(craft.position)
   cam.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el))
    .multiplyScalar(distance).applyQuaternion(craft.quaternion).add(target)
   cam.lookAt(target)
   $('guide').textContent='拖动旋转 · 滚轮缩放 · N 返回'
   if(seated)$('readout').textContent='艇尾检视 · 登艇廊已隐藏'
  }else if(!cameraState.cockpit&&(s.r>128||free||s.phase==='返航')){
   cam.layers.set(0)
   cam.position.set(-10,12*cs+30*sn,30*cs-12*sn).add(berth.craft.position)
   cam.up.set(0,cs,-sn)
   cam.lookAt(v(1,6*cs-22*sn,-22*cs-6*sn).add(berth.craft.position))
  }else{
   cam.layers.set(0)
   const seat=seats[s.seat],q=berth.craft.quaternion
   const wide=cameraState.cockpit&&!seated&&!rider
   if(wide){cam.fov=89;cam.updateProjectionMatrix()}
   cam.position.set(wide?.64:seat.x,wide?.19:-.25,seat.z+(wide?.32:0)).applyQuaternion(q).add(berth.craft.position)
   cam.up.set(0,1,0).applyQuaternion(q)
   const a=cameraState.yaw-seat.angle
   cam.lookAt(new T.Vector3(Math.cos(a),Math.tan(cameraState.pitch)-.035,Math.sin(a)).applyQuaternion(q).add(cam.position))
  }
 }
 function flightBlock(stock,rows){
  return outboundBlock()?outboundBlock():!systems.slots.includes('TK-01')?'缺少 TK-01':waterFull(rows)?'净水货位已满':stock.ice>80?'低温仓余量不足':flight.open||flight.hatch||flight.link?'登艇廊双门未闭':flight.phase!=='停泊'||flight.power!=='断电'||!flight.locked?'等待回坞断电':''
 }

 return {updatePort,updateDock,flightBlock}
}
