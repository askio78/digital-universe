import {feeder,keelFrame,fillCamera} from './feeder.js'
import {guide} from './receiving.js'
import {cacheDepot,readDepot as readTraining} from './stockWalk.js'
import {stocked,storageKey,receive as record,balance} from './warehouse.js'
import {outerStop,acceptedAt} from './ringFreight.js'
import {ease} from './terrain.js'
import {DOCK} from './sortie.js'
import {delivered} from './dispatch.js'
import {berth,unloaded,origin,length} from './keel.js'
import {complete} from './refining.js'
import {slots,duration,processState,yieldKg} from './isolation.js'
import {samples,review,check,sorted} from './quarantine.js'
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {cargoCell,gate,finish} from './cargoCell.js'

const $=id=>document.getElementById(id)
export function cargoView(scene){
 const screen=$('cargoView'),slider=$('loadTime')
 let link=null,feed,packing=0
 let cell,active=false,playing=false,accepted=false,time=0,zoom=1,yaw=.24,pitch=.31,drag,detail=false
 let overview=false,watch=0,back=null
 const views=$('returnViews')
 for(const [i,b] of [...views.children].entries())b.onclick=()=>{
  watch=i;overview=detail=false;controls()
 }
 const locator=new T.Mesh(new T.RingGeometry(3.5,4.6,48),new T.MeshBasicMaterial({color:0xff9c41,depthTest:false}))
 locator.layers.set(8);locator.visible=false;locator.renderOrder=120
 scene.add(locator)
 const diagram=new T.Group()
 scene.add(diagram)
 diagram.position.set(0,.36,origin-length-2.93)
 diagram.visible=false
 const mapLine=new T.MeshBasicMaterial({color:0x43728c})
 const mapActive=new T.MeshBasicMaterial({color:0x65e8ff})
 const lines=Array.from({length:8},(_,i)=>{
  const group=new T.Group()
  group.rotation.z=i*Math.PI/4;diagram.add(group)
  const track=new T.Mesh(new T.BoxGeometry(92,.69,.14),mapLine)
  track.position.set(53.5,0,1.18)
  const point=new T.Mesh(new T.CircleGeometry(1.82,20),mapLine)
  point.position.set(100,0,1.23);group.add(track,point)
  return [track,point]
 })
 for(const r of [7.5,100]){
  const rim=new T.Mesh(new T.RingGeometry(r-.48,r+.48,192),mapLine)
  rim.position.z=1.15;diagram.add(rim)
 }
 diagram.traverse(m=>m.layers.set(8))
 $('orbitCargo').onclick=()=>{overview=!overview;controls()}
 let qc=false,elapsed=0,decision='',sample=samples[0]
 const enterRing=()=>decision==='unload'&&elapsed===unloaded
 const atRing=()=>decision==='sync'&&elapsed===outerStop
 const inbound=()=>decision==='store'&&elapsed===acceptedAt
 const shelving=()=>decision==='shelve'
 const radial=()=>decision==='sync'||decision==='store'||shelving()
 let rows=[],snapshot=[],receipt=null,book=false,warning='',saved=true
 let auto=false,live=null,paused=false,speed=2,arrivalDelay=0
 const readRows=()=>JSON.parse(localStorage.getItem(storageKey)||'[]').reduce(record,[])
 try{rows=readRows()}catch{saved=false}
 let trainingSaved=saved
 const showBook=()=>{
  const [water,ore,residue]=balance(rows)
  $('warehouseTotals').textContent=['R02　'+(live?'实采库存':'总仓演练')+' · '+rows.length+' 批 · '+(saved?'本机保存':'仅本次'),
   '净水 '+water+' kg　精矿 '+ore+' kg　残料 '+residue+' kg',
   '仓区批次　'+Array.from({length:8},(_,i)=>rows.filter(r=>r.sector===i+1).length).join(' / ')].join('\n')
  $('warehouseTotals').hidden=!book
  $('warehouseBook').textContent=book?'收起台账':'总仓台账'
 }
 $('warehouseBook').onclick=()=>{book=!book;showBook()}
 function commit(){
  if(receipt||elapsed!==stocked||!shelving())return
  const {lift,mill}=cell.pose(time,elapsed,sample,decision,queue,mode,cycle,last,snapshot).qc
  if(lift.stock?.locked!==1||lift.plan.full)return
  const row={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),sector:lift.spoke,lane:mill.lane,product:mill.product}
  if(live){
   try{saved=live.commit(row);rows=live.rows()}
   catch(e){warning=e.message;paused=true;controls();return}
  }else{
   if(saved)try{
    const latest=readRows()
    if(latest.filter(r=>r.sector===row.sector).length!==snapshot.filter(r=>r.sector===row.sector).length){
     rows=snapshot=latest;paused=true;elapsed=acceptedAt;decision='store';warning='仓位已变更，请重新分仓';controls();return
    }
    rows=latest
   }catch{saved=false}
   rows=record(rows,row)
   if(saved)try{localStorage.setItem(storageKey,JSON.stringify(rows))}catch{saved=false}
   trainingSaved=saved
   if(!saved)cacheDepot(rows)
  }
  if(auto&&['#inbound','#inboundOre','#depot','#training','#voyage'].includes(location.hash)){
   try{history.replaceState(null,'',live?'#depot':'#training')}catch{}
  }
  receipt=row;book=true;arrivalDelay=auto?2.5:0;controls()
 }
 const hauling=()=>radial()||decision==='trunk'||decision==='unload'
 const launch=()=>decision==='dispatch'&&elapsed===delivered
 const receive=()=>decision==='trunk'&&elapsed===berth
 const outgoing=()=>elapsed===complete&&decision==='refine'
 const ready=()=>elapsed===sorted&&decision==='release'
 let last='',queue=[],mode='',cycle=0,totals=[0,0],focus=0
 const status=()=>check(elapsed,sample,decision,queue.length)
 const arrived=()=>decision==='hold'&&elapsed===status().limit
 const count=()=>queue.length+Number(arrived())
 function process(action){
  if(mode||!count()||playing)return
  if(arrived())startQC(sample)
  mode=action;cycle=0;detail=false;controls()
 }
 $('qcReuse').onclick=()=>process('reuse')
 $('qcWaste').onclick=()=>process('waste')
 function startQC(item){
  if(mode)return
  snapshot=rows;receipt=null;book=false;warning=''
  cycle=0
  if(arrived())queue.push(sample)
  sample=item;decision='';elapsed=0;time=finish;qc=true;playing=false;detail=false
  zoom=1;yaw=-.83;pitch=.31
  $('cargoLabel').textContent='LC-01　/　Q01 检疫与分类试验'
  controls()
 }
 samples.forEach((item,i)=>{
  const b=document.createElement('button')
  b.textContent='样本 '+(i+1)+' · '+item.name
  b.onclick=()=>startQC(item)
  $('qcSamples').append(b)
 })
 $('qcNext').onclick=()=>{
  if(time!==finish&&time!==0)return
  const route=$('qcNext').dataset.route
  delete $('qcNext').dataset.route
  startQC(samples[route==='#backhaulOre'||route==='#ore'||route==='#oreRun'||route==='#keelOre'||route==='#syncOre'||route==='#warehouseOre'?1:route==='#isolate'?2:0])
  if(route==='#warehouse'||route==='#warehouseOre'){elapsed=acceptedAt;decision='store';controls()}
  if(['#backhaul','#backhaulOre','#returnCar'].includes(route)){
   elapsed=unloaded;decision='unload';watch=route==='#returnCar'?2:1;advance();return
  }
  if(route==='#sync'||route==='#syncOre'){elapsed=unloaded;decision='unload';controls()}
  if(route==='#keel'||route==='#keelOre'){elapsed=delivered;decision='dispatch';controls()}
  if(route==='#waterRun'||route==='#oreRun'){elapsed=complete;decision='refine';controls()}
  if(route==='#ore'||route==='#ice'){
   elapsed=sorted;decision='release';controls()
  }
 }
 $('qcBack').onclick=()=>reset(true)
 function decide(action){
  if(mode||action==='hold'&&count()>=slots.length||!qc||decision||elapsed!==review||(!status().result.lane&&action==='release'))return
  decision=action;playing=true;controls()
 }
 $('qcRelease').onclick=()=>decide('release')
 $('qcHold').onclick=()=>decide('hold')
 function run(i,source=null,rate=2){
  if(mode||!active||auto||queue.length||arrived())return
  reset(true)
  live=source;packing=live?8:0;speed=rate;auto=true;sample=samples[i];paused=false
  snapshot=rows=live?live.rows():rows
  playing=true;controls()
 }
 $('iceChain').onclick=()=>run(0)
 $('oreChain').onclick=()=>run(1)
 $('runSpeed').onclick=()=>{speed=speed===1?2:speed===2?4:1;controls()}
 $('runPause').onclick=()=>{paused=!paused;controls()}
 $('runEnd').onclick=()=>$('endSupply').click()
 function visit(){
  if(!receipt)return
  arrivalDelay=0
  screen.dispatchEvent(new CustomEvent('stored',{detail:{row:receipt,live}}))
 }
 $('visitReceipt').onclick=visit
 function controls(){
  $('runChoice').hidden=auto||qc||playing||!!time
  $('runBar').hidden=!auto
  $('runSpeed').textContent=speed+'×'
  $('runPause').textContent=paused?'继续':'暂停'
  $('runPause').disabled=!!receipt||!!warning
  $('runSpeed').disabled=!!receipt
  $('visitReceipt').hidden=!receipt
  $('loadPlay').parentElement.hidden=slider.hidden=$('qcBack').hidden=$('qcSamples').hidden=auto
  $('supplyNav').hidden=auto
  $('endSupply').hidden=auto
  if(auto)$('runName').textContent=(live?'实采':'演练')+' · '+sample.name+'　 /　'+(!qc?'01 卸货':receipt?'07 入库完成':shelving()?'07 分仓':radial()?'06 同步入环':hauling()?'05 龙骨干线':decision==='dispatch'?'04 工蚁转运':decision==='refine'?'03 加工':'02 检疫')

  views.hidden=!qc||!(enterRing()||decision==='sync')
  $('replayReturn').hidden=auto||!atRing()
  if(views.hidden)watch=0
  for(const [i,b] of [...views.children].entries())b.classList.toggle('on',watch===i)
  if(!qc||!radial())overview=false
  $('orbitCargo').hidden=!!watch||!qc||!radial()||auto&&elapsed>=92
  $('orbitCargo').textContent=overview?'返回接驳舱':'全环俯瞰'
  $('warehouseBook').hidden=!qc||!(inbound()||shelving())
  if($('warehouseBook').hidden)book=false
  showBook()
  slider.min=qc&&receipt?acceptedAt:0
  $('qcControls').hidden=!qc
  $('qcNext').hidden=auto||qc||playing||(time!==0&&time!==finish)
  $('qcNext').textContent=time?'进入 Q01 检疫舱':'直接试验检疫'
  slider.disabled=$('loadView').disabled=$('loadReset').disabled=$('loadPlay').disabled=!!mode
  slider.setAttribute('aria-label',qc?'检疫进度':'货箱交接进度')
  $('loadView').textContent=detail?'全景':'跟随货箱'
  $('loadView').disabled=!!mode||overview||!!watch
  $('loadView').classList.toggle('on',detail)
  if(qc){
   $('cargoLabel').textContent=inbound()||shelving()?'R02　/　后环总仓':radial()?'R02　/　货运接驳':hauling()?'K01　/　龙骨物流干线':'LC-01　/　Q01 检疫与分类试验'
   const q=status(),pending=elapsed===review&&!decision
   $('qcDecide').hidden=!pending||!!mode
   $('qcHold').disabled=count()>=slots.length
   $('railMap').hidden=!hauling()||shelving()||inbound()
   $('railMap').firstElementChild.firstElementChild.textContent=radial()?'轴心':'LC-01 · 316 m'
   $('railMap').firstElementChild.lastElementChild.textContent=radial()?'后环 · 100 m':'R02 · 431 m'
   if(radial())$('loadView').textContent=detail?'全景':shelving()?'跟随成品':'跟随接驳舱'
   if(hauling())slider.setAttribute('aria-label',shelving()?'总仓分仓进度':radial()?'后环接驳演练进度':'龙骨干线演练进度')
   $('qcProcess').hidden=hauling()||!count()||!!mode||playing||(elapsed!==0&&!pending&&elapsed!==q.limit)
   $('qcRelease').disabled=!q.result.lane
   $('loadPlay').disabled=pending||!!mode
   $('loadPlay').textContent=mode?'处理中':pending?'等待处置':playing?'暂停':inbound()?'自动分仓':shelving()&&elapsed===stocked&&!receipt?'确认入库':enterRing()?'同步入环':atRing()?'外环接收':launch()?'干线发车':receive()?'确认接收':outgoing()?'派遣工蚁':ready()?(q.result.lane<0?'融冰净化':'选矿压制'):elapsed===q.limit?'下一箱':elapsed?'继续':'开始检疫'
   slider.max=q.limit;slider.value=elapsed
   for(const [i,b] of [...$('qcSamples').children].entries()){
    b.classList.toggle('on',samples[i]===sample)
    b.disabled=!!mode||elapsed>0&&elapsed<q.limit||playing||pending
   }
   return
  }
  slider.max=accepted?finish:gate
  slider.value=time
  $('loadPlay').textContent=time===finish?'重新演练':playing?'暂停':time===gate&&!accepted?'确认接货':time?'继续':'启动卸货'
 }
 // Keep one set of mechanisms for tracking and in-person observation.
 function install(){
  if(cell)return
  cell=cargoCell();feed=feeder(cell.root);scene.add(cell.root)
  scene.children.filter(c=>c.isLight).forEach(c=>c.layers.enable(8))
  cell.payload(0);cell.root.visible=false
 }
 function observe(draw){
  install()
  const root=cell.root,visible=root.visible,prior=root.matrix.clone(),automatic=root.matrixAutoUpdate
  const pipe=root.getObjectByName('TK-01 / 冰料封闭输送管'),open=pipe.visible
  root.matrixAutoUpdate=false;root.matrix.copy(keelFrame);root.matrixWorldNeedsUpdate=true
  root.visible=pipe.visible=true
  try{draw()}finally{
   pipe.visible=open;root.visible=visible;root.matrixAutoUpdate=automatic
   root.matrix.copy(prior);root.matrixWorldNeedsUpdate=true
  }
 }
 function reset(on){
  $('visitReceipt').onclick=visit
  $('visitReceipt').textContent='查看入库货架'
  if(feed)feed(0,false)
  packing=0;link=null;back=null
  auto=paused=false;live=receipt=null;arrivalDelay=0;elapsed=0;warning=''
  saved=trainingSaved
  if(on&&saved)try{rows=readRows()}catch{trainingSaved=saved=false}
  if(on&&!saved)rows=readTraining()
  last='';queue=[];mode='';cycle=focus=0;totals=[0,0];decision=''
  qc=false;active=on;time=0;accepted=playing=detail=false;drag=null
  $('loadPanel').hidden=!on
  screen.classList.toggle('loadingCell',on)
  if(on)install()
  if(!on&&cell){cell.pose(0);cell.payload(0);feed(0,true)}
  diagram.visible=locator.visible=false;overview=false
  if(cell)cell.root.visible=on
  if(on){
   $('cargoLabel').textContent='LC-01　/　标准货箱交接试验'
   zoom=1;yaw=.24;pitch=.31;controls()
  }
 }
 function advance(){
  if(qc){
   if(shelving()&&elapsed===stocked&&!receipt){commit();return}
   if(inbound()){
    if(cell.pose(time,elapsed,sample,decision,queue,mode,cycle,last,snapshot).qc.lift.plan.full)return
    decision='shelve';detail=false;overview=false;warning=''
   }
   else if(enterRing()){decision='sync';detail=false}
   else if(atRing()){decision='store'}
   else if(launch()){decision='trunk';detail=false}
   else if(receive()){decision='unload'}
   else if(outgoing()){decision='dispatch';detail=false;cycle=0}
   else if(ready()){decision='refine';detail=false;cycle=0}
   else if(elapsed===status().limit)startQC(sample)
   cycle=0;playing=!playing;controls();return
  }
  if(time===finish){time=0;accepted=false}
  if(time===gate)accepted=true
  playing=!playing;controls()
 }
 $('replayReturn').onclick=()=>{
  if(auto||!atRing())return
  elapsed=unloaded;playing=true;controls()
 }
 $('loadPlay').onclick=advance
 $('loadReset').onclick=()=>qc?startQC(sample):reset(true)
 $('loadView').onclick=()=>{detail=!detail;controls()}
 slider.oninput=()=>{
  if(qc){
   elapsed=+slider.value
   if(elapsed<=acceptedAt&&shelving()&&!receipt)decision='store'
   if(elapsed<=outerStop&&decision==='store')decision='sync'
   if(elapsed<=unloaded&&decision==='sync')decision='unload'
   if(elapsed<=berth&&decision==='unload')decision='trunk'
   if(elapsed<=delivered&&decision==='trunk')decision='dispatch'
   if(elapsed<=complete&&decision==='dispatch')decision='refine'
   if(elapsed<=sorted&&decision==='refine')decision='release'
   if(elapsed<=review)decision=''
  }else time=+slider.value
  playing=false;controls()
 }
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
  if(e.target!==screen)return
  if(!active)return
  e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.53,1.7)
 },{passive:false})
 $('loadFile').onclick=async()=>{
  const button=$('loadFile');button.disabled=true
  playing=false;controls()
  try{
   cell.pose(time,qc?elapsed:0,sample,qc?decision:'',queue,mode,cycle,last,snapshot)
   const bytes=await new GLTFExporter().parseAsync(cell.root.clone(),{binary:true})
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}))
   link.download=shelving()?'R02-Warehouse.glb':radial()?'R02-Cargo.glb':hauling()?'LC-01-K01.glb':'LC-01-Q01.glb';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  }catch{button.textContent='重试导出'}finally{button.disabled=false}
 }
 function nextStage(){
  if(!qc&&time===finish){startQC(sample);playing=true;controls();return}
  if(qc&&elapsed===review&&!decision){
   if(status().result.lane)decide('release')
   else {paused=true;controls()}
   return
  }
  if(inbound()&&cell.pose(time,elapsed,sample,decision,queue,mode,cycle,last,snapshot).qc.lift.plan.full){
   warning='仓位已满，未扣减库存';paused=true;controls();return
  }
  advance()
 }
 function draw(cam,dt){
  if(auto){
   if(arrivalDelay>0){
    arrivalDelay-=dt
    if(arrivalDelay<=0)queueMicrotask(visit)
   }
   dt=paused?0:dt*(elapsed>=110.65?1:speed)
   if(packing>0){
    packing=Math.max(0,packing-dt);dt=0
    if(!packing)controls()
   }
   feed(8-packing,!!live)
   $('runFill').style.width=100*(time+(qc?elapsed:0))/(finish+stocked)+'%'
  }
  if(mode){
   cycle=Math.min(duration,cycle+dt)
   if(cycle===duration){
    const result=yieldKg(queue.shift(),mode)
    totals=totals.map((n,i)=>n+result[i])
    last=mode;mode='';controls()
   }
  }
  focus=T.MathUtils.damp(focus,mode||cycle===duration&&!playing&&!elapsed?1:0,5,dt)
  if(qc&&playing){
   const end=status().limit
   elapsed=Math.min(end,elapsed+dt);slider.value=elapsed
   if(elapsed===end){playing=false;if(auto)nextStage();else controls()}
  }else if(playing){
   const end=accepted?finish:gate
   time=Math.min(end,time+dt);slider.value=time
   if(time===end){playing=false;if(auto)nextStage();else controls()}
  }
  link=null
  if(auto&&elapsed>=92){
   const lock=ease((elapsed-92)/8)
   if(!watch){yaw+=(-.83-yaw)*lock;pitch+=(.31-pitch)*lock;zoom+=(1-zoom)*lock}
   if(overview){overview=false;controls()}
   $('orbitCargo').hidden=true
  }
  cell.tick(dt)
  const q=cell.pose(time,qc?elapsed:0,sample,qc?decision:'',queue,mode,cycle,last,snapshot,auto)
  if(packing)cell.payload(ease((4.9-packing)/3.8))
  back=elapsed<outerStop?q.qc?.back:null
  const target=detail?q.crate.clone():qc?new T.Vector3(0,.47,-2.5):new T.Vector3(-.31,.49,-.54)
  const side=qc?Math.max(q.qc.cPan,focus):0
  const mill=qc?q.qc.mill:null,track=(mill?.camera||0)*(1-focus)
  const d=mill?.delivery,follow=(d?.view||0)*(1-focus)
  const rail=d?.rail,ride=(rail?.view||0)*(1-focus)
  const distance=zoom*(detail?1.7:qc?2.69+ride*(.65+rail.dock*.46)+follow*(.08+.64*(d?.overview||0))+.46*(qc?q.qc.pan-track:0)+side*1.08-focus*.69:3.24)*Math.max(1,.87*innerHeight/innerWidth)
  const pan=qc?q.qc.pan*(1-focus):0
  const a=yaw-2.30*pan-(2.23+.49*(d?.overview||0))*follow*(mill?.lane||0)+.9*side+ride*(.34-.54*(rail?.dock||0))*(mill?.lane||0),b=Math.min(1.49,pitch-.33*ride+(.34+.11*(d?.overview||0))*follow+.56*pan-.65*track+.21*track*(1-(mill?.travel||0))+.04*side)
  if(qc&&!detail){
   target.x-=1.28*side+focus*.91
   target.z-=1.04*pan+1.08*track
   target.x+=mill.lane*1.044*track
   target.y+=.26*track
   target.addScaledVector(new T.Vector3(Math.cos(a),0,-Math.sin(a)),.21)
  }
  if(follow){
   const job=d.jobs[d.index]
   const aim=new T.Vector3(detail?d.robot:d.cameraX,.49,detail?job.z:-6.07)
   if(!detail)aim.addScaledVector(new T.Vector3(Math.cos(a),0,-Math.sin(a)),.39)
   target.lerp(aim,follow)
  }
  if(ride){
   const center=new T.Vector3(mill.lane*(3.05+rail.shift),.46,origin-rail.distance)
   if(!detail)center.addScaledVector(new T.Vector3(Math.cos(a),0,-Math.sin(a)),.47)
   target.lerp(center,ride)
  }
  cam.layers.set(8)
  cam.position.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)).multiplyScalar(distance).add(target)
  cam.up.set(0,1,0)
  if(qc&&radial()){
   const h=q.qc.lift,blend=ease((elapsed-79)/2.1),axis=new T.Vector3(0,0,1)
   const swing=1-ease((elapsed-89)/3)
   const far=detail?2.64:4.2+7*ease((elapsed-83)/2)*swing+1.9*Math.sin(Math.PI*h.run)
   const center=h.world(h.cargo,.19,0).add(new T.Vector3(0,.36,origin-length))
   const approach=ease((elapsed-104)/2)
   const angle=yaw+.83+.24*h.k*(1-approach)
   const tilt=pitch-.285*approach
   const offset=new T.Vector3(Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt))
   offset.multiplyScalar(far*zoom*Math.max(1,.85*innerHeight/innerWidth))
   center.add(new T.Vector3(detail?0:far*.114,0,0).applyAxisAngle(axis,h.angle))
   target.lerp(center,blend)
   cam.position.lerp(center.add(offset.applyAxisAngle(axis,h.angle)),blend)
   cam.up.applyAxisAngle(axis,h.angle)
   if(shelving()&&!auto){
    const p=h.stock,blend=ease((elapsed-106)/4.55)
    const twist=h.angle+p.turn
    const focusPoint=detail?p.positions[0].clone().applyAxisAngle(axis,h.k*Math.PI/2):new T.Vector3(0,0,2.0*p.extension)
    const dist=(detail?3.1:8.7)*zoom*Math.max(1,1.07*innerHeight/innerWidth)
    if(!detail)focusPoint.add(new T.Vector3(1.36*blend,0,0).applyAxisAngle(axis,p.turn))
    const aim=focusPoint.applyAxisAngle(axis,h.angle).add(h.world(100,0,0)).add(new T.Vector3(0,.36,origin-length))
    const offset=new T.Vector3(Math.sin(yaw+.83)*Math.cos(pitch-.24),Math.sin(pitch-.24),Math.cos(yaw+.83)*Math.cos(pitch-.24))
    target.lerp(aim,blend)
    cam.position.lerp(aim.add(offset.multiplyScalar(dist).applyAxisAngle(axis,twist)),blend)
    cam.up.set(0,1,0).applyAxisAngle(axis,twist)
   }
  }
  diagram.visible=locator.visible=overview
  if(overview){
   const h=q.qc.lift
   cam.up.set(0,1,0)
   diagram.rotation.z=h.rotor
   lines.forEach((line,i)=>line.forEach(m=>m.material=i+1===h.spoke?mapActive:mapLine))
   const margin=innerWidth/innerHeight>1.4?42:0
   target.set(margin,-6,origin-length-2.93)
   cam.position.copy(target).add(new T.Vector3(0,0,277*Math.max(1,innerHeight/innerWidth)))
   locator.position.copy(h.world(h.cargo,0,0)).add(new T.Vector3(0,.36,origin-length+1))
  }
  if(watch&&q.qc?.back){
   const p=q.qc.back,k=mill.lane
   const car=watch===2
   const a=yaw+.83+k*1.05
   const b=pitch+(car?.06:.02-.36*ease((p.boxY-.57)/1.41))
   const dist=zoom*(car?3.28:2.42)*Math.max(1,.86*innerHeight/innerWidth)
   if(car)target.set(k*3.05,.19,origin-p.car.distance)
   else target.set(p.boxX,p.boxY+.18,p.boxZ)
   cam.up.set(0,1,0)
   cam.position.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)).multiplyScalar(dist).add(target)
  }
  cam.lookAt(target)
  if(auto&&qc)cell.root.userData.destination=q.qc.lift.spoke
  if((auto&&elapsed<102)||watch===1){
   if(watch===1){
    cam.layers.enable(1)
    cam.position.x=T.MathUtils.clamp(cam.position.x,-3.91,3.91)
    cam.position.y=T.MathUtils.clamp(cam.position.y,.08,3.22)
    cam.lookAt(target)
   }
   cam.applyMatrix4(keelFrame)
   if(live&&elapsed<54)cam.layers.enable(6)
   if(packing)fillCamera(cam,8-packing)
   link={frame:keelFrame,root:cell.root,keel:true}
  }
  if(auto&&elapsed>=102&&!watch){
   if(elapsed>=110.65){
    $('runSpeed').textContent='靠架 1×';$('runSpeed').disabled=true
   }
   const h=q.qc.lift
   const frame=guide(cam,h,elapsed)
   link={frame,h,t:elapsed,live,receipt,warning,root:cell.root}
  }
  if(qc){
   const s=q.qc,r=s.result
   const seal=elapsed<5.8?'待检':sample.seal?'完整':'异常'
   const scan=elapsed<7.8?'等待扫描':'冰 '+sample.ice+'%　金属 '+sample.metal+'%'
   const port=elapsed<review?'待判定':decision==='hold'?'C · 隔离处理':r.port
   $('loadStatus').textContent='Q01　/　'+s.phase+'　·　'+elapsed.toFixed(1)+' s'
   if(!mode&&cycle===duration&&!elapsed)$('loadStatus').textContent='C　/　处理完成 · Q01 就绪'
   if(mode)$('loadStatus').textContent='C　/　'+processState(cycle,mode).phase
   const next=queue[0]||(arrived()?sample:null)
   const occupancy='隔离位 '+count()+'/'+slots.length+(next?'　首箱 '+next.name:'')+(count()===slots.length?' · 请先处理':'')
   const balance='C 线回收 '+totals[0]+' kg　废料 '+totals[1]+' kg'
   const report=['箱体密封　'+seal,'模拟读数　'+scan,'建议去向　'+port,occupancy,balance]
   if(!mode&&(ready()||decision==='refine')){
    const ice=mill.lane<0,done=elapsed===complete
    report.splice(0,3,(ice?'A 线 · 融冰净化':'B 线 · 选矿压制')+'　净载 16 kg',
     (done?'产出':'预计')+(ice?'净水 ':'精矿 ')+(mill.product/10)+' kg　残料 '+mill.residue/10+' kg',
     done?'空箱 4 kg · 产物待转运':ready()?'点击上方加工按钮启动设备':'加工进度　'+Math.round((elapsed-sorted)*10)+'%')
   }
   if(!mode&&decision==='dispatch'){
    const names=[mill.lane<0?'净水罐':'精矿锭','残料匣','空箱']
    const mass=[mill.product/10,mill.residue/10,4]
    report.splice(0,5,'W02 工蚁　·　'+s.phase,...names.map((name,i)=>
     name+'　'+mass[i]+' kg　'+(d.jobs[i].received?'已签收':i===d.index?'交接中':'等候')),
     'LC-01 交接区　·　尚未入库')
   }
   if(!mode&&hauling()){
    const done=elapsed===unloaded
    $('railMark').textContent='舰轴 '+(DOCK+rail.distance).toFixed(1)+' m'
    $('railTrace').style.width=100*rail.distance/length+'%'
    $('loadStatus').textContent='K01　/　'+rail.phase
    report.splice(0,5,'LC-01　→　R02 后环接驳站',
     rail.distance.toFixed(1)+' / '+length+' m　·　'+rail.velocity.toFixed(1)+' m/s',
     (mill.lane<0?'净水 ':'精矿 ')+mill.product/10+' kg　残料 '+mill.residue/10+' kg',
     done?'两盘已签收 · 等待入环':receive()?'请确认接收 · 后环持续旋转':rail.phase,
     '空箱 4 kg　留在 LC-01')
   }
   if(watch&&s.back){
    const p=s.back,car=p.car
    const title=watch===1?'C01  /  '+p.phase:'K01  /  '+car.phase
    const pos='舰轴 '+(DOCK+car.distance).toFixed(1)+' m'
    $('cargoLabel').textContent='LC-01　/　返程监视'
    $('railMark').textContent=pos
    $('railMap').firstElementChild.firstElementChild.textContent='LC-01'
    $('railMap').firstElementChild.lastElementChild.textContent='R02'
    $('railTrace').style.width=100*car.distance/length+'%'
    $('loadStatus').textContent=title
    $('qcReport').textContent=['空箱 4 kg · '+p.phase,'箱底高度 '+(p.boxY-.16).toFixed(2)+' m','空车 · '+car.phase+'  '+car.velocity.toFixed(1)+' m/s','成品 · '+s.lift.phase].join('\n')
    return [title,watch===1?'空箱 4 kg　·　'+(mill.lane<0?'A':'B')+' 线 → 装载位':pos+'　·　'+car.velocity.toFixed(1)+' m/s']
   }
   if(radial()){
    const h=s.lift
    $('railMark').textContent='半径 '+h.cargo.toFixed(1)+' m'
    $('railTrace').style.width=h.cargo+'%'
    if(inbound()||shelving()){
     const p=h.stock,zone='S0'+h.spoke,slots=h.plan.targets
     if(inbound())$('loadPlay').disabled=h.plan.full
     const state=inbound()?'后环已收货 · 等待分仓':receipt&&elapsed===stocked?'已入库':auto&&elapsed>=110.65&&elapsed<116.9?(elapsed<112.5?'分向双轨':elapsed<114.35?'升降对位':'从背面推入货架'):p.phase
     $('loadStatus').textContent=zone+'　/　'+state
     $('qcReport').textContent=['后环总仓　·　'+zone+' 仓区',
      (mill.lane<0?'净水 ':'精矿 ')+mill.product/10+' kg　→　'+(h.plan.full?'待分配':slots[0].name),
      '残料 '+mill.residue/10+' kg　→　'+(h.plan.full?'待分配':slots[1].name),
      warning||(h.plan.full?'暂无空位 · 货盘留在接收台':receipt?'已记账 · 回放不重复入库':elapsed===stocked?'请核对货位并确认入库':state)].join('\n')
     return ['R02　/　'+state,live?'实采库存 · TK-01 → R02':'总仓演练　·　独立台账']
    }
    $('loadStatus').textContent='R02　/　'+h.phase
    report.splice(0,5,'R02　·　'+h.phase,
     '后环反转　0.16 rad/s　'+(h.spoke?'辐条 0'+h.spoke:'固定台'),
     h.sync===1?'已同步　·　'+(h.lock===1?'导轨锁定':'接合中'):h.spoke?'同步进度　'+Math.round(100*h.sync)+'%':'双盘转接',
     (mill.lane<0?'净水 ':'精矿 ')+mill.product/10+' kg　残料 '+mill.residue/10+' kg',
     elapsed===acceptedAt?'后环已收货 · 等待分仓':live?'实采联运 · 等待货架锁定':atRing()?'点击「外环接收」卸货':'演练中 · 不计入库存')
    report.push('回箱 · '+s.back.phase+'　/　'+s.back.car.phase)
    $('qcReport').textContent=report.join('\n')
    return ['R02　/　'+h.phase,live?'后环接驳':'后重力环　·　货运接驳演练']
   }
   $('qcReport').textContent=report.join('\n')
   $('qcReport').style.borderColor=elapsed>=5.8&&!sample.seal||decision==='hold'?'#ff804b':'#57cbe8'
   if(!mode&&hauling())return ['K01　/　'+rail.phase,'龙骨物流干线　·　演练不计入库存']
   if(!mode&&decision==='dispatch')return ['W02　/　'+s.phase,'LC-01 交接区　·　演练不计入库存']
   return ['C01　/　'+s.phase,(mill.fill===1?'空箱 4 kg':'净载 16 kg')+'　·　演练不计入库存']
  }
  const waiting=time===gate&&!accepted
  $('loadStatus').textContent=waiting?'吊具已撤离　·　请确认接货':time===finish?'待检位已接收　·　演练不入账':'承托　/　'+q.owner+'　·　'+time.toFixed(1)+' s'
  return ['C01　/　'+(waiting?'等待确认':q.phase),'总重 20 kg　·　演练不计入库存']
 }
 function render(cam,dt){
  const result=draw(cam,dt)
  if(packing){
   $('runName').textContent='实采 · 水冰　 /　TK-01 → C01'
   $('loadStatus').textContent='标准箱装料　'+(16*ease((4.9-packing)/3.8)).toFixed(1)+' / 16 kg'
   return [packing>4.9?'低温仓接管':packing>1.1?'密闭定量装箱':'封口撤管','箱体 4 kg　·　净载 16 kg　·　锁定后记账']
  }
  if(watch)return result
  if(auto&&warning)result[1]=warning
  else if(auto)result[1]=receipt?'已入库 S0'+receipt.sector+' · '+(saved?'本机已保存':'仅本次有效'):live?'实采联运 · 货架锁定后从低温仓转出 16 kg':'全程演练 · 仅写入演练台账'
  return result
 }
 return {observe,reset,draw:render,run,link:()=>link,status:()=>({
  running:!!live&&auto&&!receipt&&!warning,
  progress:(8-packing+time+(qc?elapsed:0))/(8+finish+stocked),
  backhaul:back,
  sector:qc&&elapsed>84?cell.root.userData.destination:null,
  paused,speed:elapsed>=110.65?1:speed,receipt,warning
 })}
}
