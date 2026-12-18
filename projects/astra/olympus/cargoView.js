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
 let cell,active=false,playing=false,accepted=false,time=0,zoom=1,yaw=.24,pitch=.31,drag,detail=false
 let qc=false,elapsed=0,decision='',sample=samples[0]
 const hauling=()=>decision==='trunk'||decision==='unload'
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
  cycle=0
  if(arrived())queue.push(sample)
  sample=item;decision='';elapsed=0;time=finish;qc=true;playing=false;detail=false
  zoom=1;yaw=-.83;pitch=.31
  $('cargoLabel').textContent='D01　/　Q01 检疫与分类试验'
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
  startQC(samples[route==='#ore'||route==='#oreRun'||route==='#keelOre'?1:route==='#isolate'?2:0])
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
 function controls(){
  $('qcControls').hidden=!qc
  $('qcNext').hidden=qc||playing||(time!==0&&time!==finish)
  $('qcNext').textContent=time?'进入 Q01 检疫舱':'直接试验检疫'
  slider.disabled=$('loadView').disabled=$('loadReset').disabled=$('loadPlay').disabled=!!mode
  slider.setAttribute('aria-label',qc?'检疫进度':'货箱交接进度')
  $('loadView').textContent=detail?'全景':'跟随货箱'
  $('loadView').classList.toggle('on',detail)
  if(qc){
   const q=status(),pending=elapsed===review&&!decision
   $('qcDecide').hidden=!pending||!!mode
   $('qcHold').disabled=count()>=slots.length
   $('railMap').hidden=!hauling()
   if(hauling())slider.setAttribute('aria-label','龙骨干线演练进度')
   $('qcProcess').hidden=hauling()||!count()||!!mode||playing||(elapsed!==0&&!pending&&elapsed!==q.limit)
   $('qcRelease').disabled=!q.result.lane
   $('loadPlay').disabled=pending||!!mode
   $('loadPlay').textContent=mode?'处理中':pending?'等待处置':playing?'暂停':launch()?'干线发车':receive()?'确认接收':outgoing()?'派遣工蚁':ready()?(q.result.lane<0?'融冰净化':'选矿压制'):elapsed===q.limit?'下一箱':elapsed?'继续':'开始检疫'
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
 function reset(on){
  last='';queue=[];mode='';cycle=focus=0;totals=[0,0];decision=''
  qc=false;active=on;time=0;accepted=playing=detail=false;drag=null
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
  if(qc){
   if(launch()){decision='trunk';detail=false}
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
 $('loadReset').onclick=()=>qc?startQC(sample):reset(true)
 $('loadView').onclick=()=>{detail=!detail;controls()}
 slider.oninput=()=>{
  if(qc){
   elapsed=+slider.value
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
  if(!active)return
  e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.53,1.7)
 },{passive:false})
 $('loadFile').onclick=async()=>{
  const button=$('loadFile');button.disabled=true
  playing=false;controls()
  try{
   cell.pose(time,qc?elapsed:0,sample,qc?decision:'',queue,mode,cycle,last)
   const bytes=await new GLTFExporter().parseAsync(cell.root.clone(),{binary:true})
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}))
   link.download=hauling()?'D01-K01.glb':'D01-Q01.glb';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  }catch{button.textContent='重试导出'}finally{button.disabled=false}
 }
 function draw(cam,dt){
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
   if(elapsed===end){playing=false;controls()}
  }else if(playing){
   const end=accepted?finish:gate
   time=Math.min(end,time+dt);slider.value=time
   if(time===end){playing=false;controls()}
  }
  cell.tick(dt)
  const q=cell.pose(time,qc?elapsed:0,sample,qc?decision:'',queue,mode,cycle,last)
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
  cam.lookAt(target)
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
     'D01 交接区　·　尚未入库')
   }
   if(!mode&&hauling()){
    const done=elapsed===unloaded
    $('railMark').textContent='舰轴 '+(DOCK+rail.distance).toFixed(1)+' m'
    $('railTrace').style.width=100*rail.distance/length+'%'
    $('loadStatus').textContent='K01　/　'+rail.phase
    report.splice(0,5,'D01　→　R02 后环接驳站',
     rail.distance.toFixed(1)+' / '+length+' m　·　'+rail.velocity.toFixed(1)+' m/s',
     (mill.lane<0?'净水 ':'精矿 ')+mill.product/10+' kg　残料 '+mill.residue/10+' kg',
     done?'两盘已签收 · 等待入环':receive()?'请确认接收 · 后环持续旋转':rail.phase,
     '空箱 4 kg　留在 D01')
   }
   $('qcReport').textContent=report.join('\n')
   $('qcReport').style.borderColor=elapsed>=5.8&&!sample.seal||decision==='hold'?'#ff804b':'#57cbe8'
   if(!mode&&hauling())return ['K01　/　'+rail.phase,'龙骨物流干线　·　演练不计入库存']
   if(!mode&&decision==='dispatch')return ['W02　/　'+s.phase,'D01 交接区　·　演练不计入库存']
   return ['C01　/　'+s.phase,(mill.fill===1?'空箱 4 kg':'净载 16 kg')+'　·　演练不计入库存']
  }
  const waiting=time===gate&&!accepted
  $('loadStatus').textContent=waiting?'吊具已撤离　·　请确认接货':time===finish?'待检位已接收　·　演练不入账':'承托　/　'+q.owner+'　·　'+time.toFixed(1)+' s'
  return ['C01　/　'+(waiting?'等待确认':q.phase),'总重 20 kg　·　演练不计入库存']
 }
 return {reset,draw}
}
