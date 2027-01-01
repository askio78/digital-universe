import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {trafficStyle} from './trafficStyle.js'
import {phases08} from './refugePlant.js'
import {reserve08} from './refugeSupply.js'
import {refugeRig,gaps08} from './refugeRig.js'
import {phaseNames} from './pressure.js'
import {displayTime} from './gaiaCrew.js'

const modes={live:'现役值守',normal:'正常',single:'单井',dual:'双断',full:'满员',rescue:'复通',blackout:'困人',link:'05 联锁'}
const views={all:'总览',plan:'俯视',lift:'双井',seat:'避难位',follow:'跟随'}
const presets={
 all:[[315,-5.5,-31],[-.4,.94,-1],60,66],plan:[[315,-6,-33],[0,1,.0001],56,68],
 lift:[[311,-4.5,-23],[-.42,.53,-1],29,29],seat:[[329.65,-9.37,-46.1],[.18,1.03,-1],10,9.7],
 follow:[[315,-6,-32],[-.46,.85,-1],16,14],lane:[[320,-9,-49.18],[-.21,1,-.4],15,12],
 door:[[313,0,-15],[-.38,.6,-1],16,13]
}
const time=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
const buttons=(set,name)=>Object.entries(set).map(([key,label])=>'<button data-rf'+name+'="'+key+'">'+label+'</button>').join('')
const tint=`
#rfPanel{scrollbar-color:#3e5969 #081923}
#rfPanel>section:first-of-type{padding-top:10px}
#rfDesk #rfModes{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
#rfDesk #rfModes button{padding:7px 1px;font-size:12px}
#rfSlots{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}
#rfSlots div{padding:6px 8px;background:#112837;border:1px solid #244153;border-radius:6px;font-size:12px}
#rfSlots div.taken{background:#322719;border-color:#715535;color:#ffcf84}
#rfSlots div.seated{background:#113333;border-color:#266c60;color:#7ff0c5}
#rfDesk #rfSeats,#rfDesk #rfFlow{color:#77efcf}
#rfDesk #rfGaps button{color:#ff95a3;border-color:#813e4a;font-size:11px;padding:4px 6px}
#rfDesk #rfMsg{color:#ffd092}
#rfDesk #rfMetric{font-size:27px}
#rfDesk .rfText{font-size:12px;line-height:1.6}
#rfBar .line{margin-top:8px}
#rfDesk #rfRing{display:flex;gap:10px;flex-wrap:wrap}
#rfDesk #rfRing i{font:12px system-ui;color:#bed3e0}
@media(max-width:730px){#rfDesk{--bottom:39%}#rfHead button,#rfBar button{padding:4px 6px;min-height:27px}#rfHead h2{font-size:15px}#rfDesk #rfRing{display:none}#rfDesk #rfPanel{padding:12px}}
`
export function refugeDesk({renderer,guide,watch,live,damage,release,wake,position,available}){
 const css=document.createElement('style')
 css.textContent=trafficStyle('rf','refugeOn')+tint;document.head.append(css)
 const host=document.createElement('div')
 host.hidden=true;host.id='rfDesk'
 host.innerHTML=`<div id="rfStage"></div><div id="rfPins"></div>
 <div id="rfHead"><div class="row05"><div><small>OLYMPUS　 /　 HADES　 ·　 X02</small><h2>08　下层避难</h2></div>
 <div class="line"><button id="rfFold">收起</button><button id="rfClose">返回母舰 ×</button></div></div>
 <div class="line" id="rfCameras"></div></div>
 <div id="rfBar"><div class="row05"><strong id="rfPhase"></strong><b id="rfClock"></b></div>
 <p id="rfNote"></p><div id="rfRing"><i>橙线　下行 / 接回</i><i>绿线　就地避难</i><i>红斜纹　并行不足</i></div>
 <div id="rfRun" class="line"><button id="rfPlay">暂停</button><button id="rfRate">2×</button><button id="rfNext">下一步</button><button id="rfRestart">重演</button></div></div>
 <aside id="rfPanel"><div class="row05"><b id="rfMode"></b><small id="rfLink"></small></div>
 <div id="rfModes" class="line"></div>
 <section><div class="row05"><strong id="rfMetric"></strong><span id="rfSeats"></span></div>
 <div id="rfSlots"></div><p id="rfFlow"></p>
 <div id="rfOrders" class="line"><button id="rfNumber"></button><button id="rfDispatch" class="go">实舰派遣</button><button id="rfFail">主井故障</button><button id="rfSeal">隔离 G01</button></div>
 <div class="line"><button id="rfService" class="go">检修复压</button><button id="rfRecall" class="go">逐人接回</button><button id="rfLimit">申请第 5 席</button><button id="rfRestore">05 解锁</button></div>
 <p role="status" id="rfMsg"></p></section>
 <section><div class="row05"><strong>独立保障</strong><b id="rfBeacon"></b></div>
 <div id="rfProgress"><i></i></div><div class="row05"><b id="rfAir"></b><b id="rfPower"></b></div>
 <p class="rfText" id="rfSupply"></p>
 <div class="row05"><strong>人员井</strong><b id="rfBus"></b></div>
 <p id="rfWells"></p><div class="line"><button id="rfMotor"></button><button id="rfHand">人工盘车</button><button id="rfResume">复核续行</button></div>
 <p class="rfText" id="rfHistory"></p></section>
 <section><div class="row05"><strong>并行受限</strong><button id="rfCut">透视</button></div><div class="line" id="rfGaps"></div>
 <p class="rfText">入口单列，主廊与支闸分时放行。点红框查看。拖转、滚轮或双指缩放，F2 收放，Esc 返回。</p></section></aside>
 <button id="rfShow" hidden>展开 08</button>`
 document.body.append(host)
 const $=k=>document.getElementById('rf'+k)
 const set=(k,t)=>{if($(k).textContent!==t)$(k).textContent=t}
 $('Modes').innerHTML=buttons(modes,'mode');$('Cameras').innerHTML=buttons(views,'view')
 $('Gaps').innerHTML=buttons(Object.fromEntries(gaps08.map((q,i)=>[['seat','lane','door'][i],q.name+' '+q.mm+' mm'])),'gap')
 $('Slots').innerHTML='<div></div>'.repeat(4)
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,800)
 scene.add(new T.HemisphereLight(0xe3f6ff,0x729dbb,1.92))
 for(const [x,y,z,c,w]of [[-6,9,-4,0xffeed9,2.25],[7,6,5,0x7deaff,1.88]]){
  const l=new T.DirectionalLight(c,w);l.position.set(x,y,z);scene.add(l)
 }
 const orbit=new OrbitControls(cam,$('Stage'))
 orbit.minZoom=.38;orbit.maxZoom=32;orbit.maxPolarAngle=1.54;orbit.zoomToCursor=true;orbit.enabled=false
 let rig,mode='live',lab,view='all',play=true,rate=2,armed='',info='',n=4,cut=false,last=-1
 const open=()=>!host.hidden,get=()=>lab||live
 function angle(name){
  view=name
  const [at,dir]=presets[view]
  orbit.target.fromArray(at);cam.position.copy(orbit.target).addScaledVector(new T.Vector3(...dir).normalize(),120)
  cam.zoom=1;orbit.update()
  for(const b of host.querySelectorAll('[data-rfview]'))b.setAttribute('aria-pressed',b.dataset.rfview===name)
 }
 function fold(on){host.classList.toggle('clean',on);$('Show').hidden=!on}
 function show(id='live'){
  if(!Object.hasOwn(modes,id))id='live'
  if(!open()){release();guide.stop();host.hidden=false;document.body.classList.add('refugeOn');orbit.enabled=true}
  mode=id;lab=id==='live'?null:live.training(id);info=armed='';play=true;last=-1
  rate=mode==='rescue'?5:mode==='blackout'?1:2
  rig??=refugeRig(scene)
  for(const b of host.querySelectorAll('[data-rfmode]'))b.setAttribute('aria-pressed',b.dataset.rfmode===mode)
  $('Orders').hidden=!!lab;$('Run').hidden=!lab
  angle(mode==='full'?'seat':mode==='blackout'||mode==='link'?'lift':'all')
  update();wake()
 }
 function close(){
  fold(false);host.hidden=true;release();orbit.enabled=false;armed='';lab=null
  document.body.classList.remove('refugeOn');wake()
 }
 function update(){
  const q=get(),{s,xport,dc}=q,kit=dc.s.shelter,why=reserve08(kit)
  const lock=dc.bypass.locked,gas=dc.s.id==='G01',state=dc.state('G01'),jam=xport.jam()
  const manual=xport.cars.some(c=>c.trip?.manual)
  const wait=q.actors().find(r=>!r.received&&r.wait)?.wait
  const blocked=s.failed||kit.expired
  set('Mode',lab?'独立演练 · '+modes[mode]:'现役值守 · 共享舰时')
  set('Clock',lab?'T＋'+s.clock.toFixed(1)+' s':displayTime(watch.seconds))
  set('Link',gas?'G01 隔离':lock?'05 已停派':q.bypass.active()?'05 在途':'G01 可用')
  set('Phase',jam?'井中制动 · 待援':manual?'手动盘车 · 保持闭门':blocked?'保障已耗尽 · 未通过':gas&&s.phase==='hold'?(state.phase==='leak'?q.seats()+' 人待援':phaseNames[state.phase]):phases08[s.phase])
  set('Metric',q.count()+' / 4 席')
  set('Seats','入座 '+q.seats()+'　接收 '+s.returned)
  for(const [i,box]of [...$('Slots').children].entries()){
   const r=q.actors()[i],a=r?.actor
   const status=r?({pending:'集结',down:'下行',post:'在岗',flee:'撤离',seat:'待援',up:'接回',out:'交接'})[r.state]:i<q.count()?'舰长':'空闲'
   box.className=r?.state==='seat'?'seated':r&&!r.received||!r&&i<q.count()?'taken':''
   const txt=(a?.r.id||'0'+(i+1))+'　'+status
   if(box.textContent!==txt)box.textContent=txt
  }
  const flow=lock?'05 停派 · 双向锁止':gas?'G01 '+state.p.toFixed(1)+' kPa · '+phaseNames[state.phase]:dc.failed('HAD')?'HX-A 停用 · 改乘 HX-B':'HX-A 主井　/　HX-B 备用井'
  set('Flow',flow)
  const prompt=jam?'核实井道后人工盘车，或恢复供电再复核续行。':manual?'手轮接管，不消耗避难电池。平层后才能开门。':
   lock?'外廊交通停用，两井锁止。气密完好时不触发避难。':
   gas?(state.phase==='ready'?'检漏通过，请人工确认开闸。':s.phase==='evac'?'沿清洁廊单列撤离，先内后外。':s.phase==='hold'?'清点已完成，接收前持续监测保障。':'两座上口封闭，信标与独立气源按实况启用。'):
   ({idle:'预留名额后从原岗实走集结。演练与当前航次隔离。',gather:'从原岗连续步行或乘梯到上口，依次下行。',down:'原井下降 9 米，沿双闸气密廊进入清洁区。',watch:'下层在岗，名额保留至上层交接。',hold:'通道已恢复。核实 05 放行后逐人接回。',return:'每隔至少 20 秒接回一人，等待平层和门槛清空。',done:'上层已清点，名额已核销。'})[s.phase]||flow
  set('Note',lab&&mode==='full'?'四席已占，拒绝第五人下行。保留原班组及井位。':prompt)
  set('Number',n+' 人');set('Msg',info||s.note||wait||(s.phase==='idle'&&q.check())||'')
  set('Beacon',blocked?'超时':kit.beacon?'信标已发出':why.low?'储备不足':'信标待机')
  set('Air','满载气源 '+time(kit.air));set('Power',kit.battery.toFixed(3)+' MJ')
  set('Supply','可保 '+time(why.seconds)+'　·　2 kW 独立负载　·　余 '+Math.floor(why.personSeconds)+' 人秒')
  $('Progress').firstChild.style.width=why.seconds/18+'%'
  $('Progress').firstChild.style.background=why.low?'#ff6a78':'#54ebca'
  set('Wells',xport.cars.map(c=>c.id+' '+c.y.toFixed(1)+' m').join('　'))
  set('Bus',manual?'手轮':!xport.powered()?'失电':jam?'待复核':'供电正常')
  set('History',s.log.slice(0,2).map(e=>time(e.t)+' '+e.msg).join('　'))
  set('Fail',dc.failed('HAD')?'检修主井':'主井故障')
  set('Motor',xport.cut?'恢复井电':'切断井电')
  $('Hand').hidden=$('Resume').hidden=!jam
  $('Resume').disabled=!xport.powered()
  $('Dispatch').disabled=!!q.check();$('Number').disabled=q.active()
  $('Fail').disabled=q.boarding();$('Seal').disabled=!!dc.s.id||s.phase!=='watch'
  $('Service').hidden=!gas;set('Service',state.phase==='ready'?'确认开闸':'检修复压')
  $('Service').disabled=state.phase!=='ready'&&!['leak','fire','isolate'].includes(state.phase)
  $('Recall').hidden=gas||!['watch','hold'].includes(s.phase)
  $('Recall').disabled=lock||!xport.powered()
  $('Limit').hidden=q.count()<4
  $('Restore').hidden=!lock
  set('Rate',rate+'×');set('Play',play?'暂停':'继续')
 }
 const v=(x,y,z)=>new T.Vector3(x,y,z)
 function draw(now){
  const q=get(),r=$('Stage').getBoundingClientRect(),[,,w,h]=presets[view]
  if(r.width<2||r.height<2)return
  if(view==='follow'){
   const actor=q.actors().find(a=>!a.received&&a.actor.route08&&(a.actor.route08.moving||a.riding))||q.actors().find(a=>!a.received)
   if(actor){
    const p=q.place(actor),point=v(p.x,p.y??0,p.z)
    if(p.x>=294&&p.x<=337&&p.z<=-14){cam.position.add(point.clone().sub(orbit.target));orbit.target.copy(point)}
   }
  }
  const ratio=r.width/r.height
  cam.top=Math.max(h,w/ratio)/2;cam.bottom=-cam.top;cam.right=cam.top*ratio;cam.left=-cam.right
  if(!host.classList.contains('clean')&&r.width>730){
   const scroll=-cam.top*.094
   cam.top+=scroll;cam.bottom+=scroll
  }
  cam.updateProjectionMatrix();orbit.update()
  rig.render(q,true)
  const clip=renderer.localClippingEnabled
  renderer.setViewport(r.left,innerHeight-r.bottom,r.width,r.height)
  try{renderer.localClippingEnabled=true;renderer.render(scene,cam)}
  finally{renderer.setViewport(0,0,innerWidth,innerHeight);renderer.localClippingEnabled=clip}
  if(last<0||now-last>90){update();last=now}
  const keys=[],pins=$('Pins')
  function pin(name,x,y,z,bad=false){
   const a=v(x,y,z).project(cam),u=(a.x+1)*r.width/2-42,b=(1-a.y)*r.height/2-35
   if(u<0||u>r.width-88||b<90||b>r.height-135||keys.some(([i,j])=>Math.abs(i-u)<97&&Math.abs(j-b)<34))return
   const el=pins.children[keys.length]||pins.appendChild(document.createElement('span'))
   el.textContent=name;el.className=bad?'bad':'';el.hidden=false;el.style.transform='translate('+u+'px,'+b+'px)';keys.push([u,b])
  }
  for(const c of q.xport.cars){
   const off=q.dc.bypass.locked||q.dc.s.id==='G01'||!c.i&&q.dc.failed('HAD')
   pin(c.id+(off?' 停用':c.trip?.held?' 制动':c.trip?' 运行':' 就绪'),c.x,1,-22,off||c.trip?.held)
  }
  if(view!=='seat')pin('HX-S　'+q.seats()+'/4',329.85,-7.5,-45.76)
  if(view==='plan'||view==='all')pin('05 · G01',317,0,-14.2)
  for(let i=keys.length;i<pins.children.length;i++)pins.children[i].hidden=true
 }
 function advance(dt){
  if(!open()||!lab||!play)return
  lab.tick(dt*rate)
  if(lab.xport.jam()||lab.dc.state()?.phase==='ready'&&lab.s.phase==='hold'||lab.s.phase==='done')play=false
 }
 function act(k,q){
  const {dc,xport}=q,p=lab?lab.position():position()
  if(k==='Dispatch')return q.dispatch(n)
  if(k==='Limit')return q.dispatch(1)
  if(k==='Seal')return damage.start('G01','leak',false)
  if(k==='Fail')return dc.failed('HAD')?dc.fixLift('HAD'):dc.fail('HAD')
  if(k==='Motor'){xport.isolate(!xport.cut);return true}
  if(k==='Hand'||k==='Resume')return xport.recover(k==='Hand')
  if(k==='Recall')return q.recall()
  if(k==='Restore')return q.bypass.command('lock',false)
  if(k==='Service')return dc.state()?.phase==='ready'?dc.unseal(p):dc.repair(p)
 }
 host.addEventListener('click',e=>{
  const el=e.target.closest('button')
  if(!el||el.disabled)return
  const k=el.id.slice(2),q=get(),{rfmode,rfview,rfgap}=el.dataset
  if(k!==armed)armed=''
  if(rfview||rfgap)return angle(rfview||rfgap)
  if(rfmode)return show(rfmode)
  if(k==='Close')return close()
  if(k==='Fold'||k==='Show')return fold(k==='Fold')
  info=''
  if(k==='Cut'){cut=!cut;rig.section(cut);el.setAttribute('aria-pressed',cut)}
  else if(k==='Play')play=!play
  else if(k==='Rate')rate=rate===1?2:rate===2?5:rate===5?10:1
  else if(k==='Number')n=n%4+1
  else if(k==='Restart')return show(mode)
  else if(k==='Next'&&lab){
   play=false
   const key=()=>[lab.s.phase,lab.dc.state()?.phase,lab.s.returned,lab.seats(),!!lab.xport.jam(),lab.xport.moving()].join('/')
   const prior=key()
   for(let i=0;i<650&&key()===prior&&!lab.xport.jam();i++)lab.tick(.1)
  }else{
   if(!lab&&['Seal','Fail','Motor','Hand','Resume','Service','Restore'].includes(k)&&armed!==k){
    armed=k;info='将执行实舰操作 · 再按一次确认';update();return
   }
   armed='';q.s.note=''
   if(!act(k,q))info=q.s.note||(k==='Service'&&q.dc.repairBlock(lab?lab.position():position()))||'联锁拒绝 · 请复核供电、井门与占用'
   else if(lab){play=true;if(k==='Hand'||k==='Recall')rate=5}
  }
  update();wake()
 })
 window.addEventListener('keydown',e=>{
  if(!open()){
   if(e.shiftKey&&e.code==='KeyH'&&!e.repeat&&available()){e.preventDefault();e.stopImmediatePropagation();show()}
   return
  }
  e.stopImmediatePropagation()
  if(e.code==='Escape'){e.preventDefault();if(host.classList.contains('clean'))fold(false);else close()}
  if(e.code==='F2'){e.preventDefault();fold(!host.classList.contains('clean'))}
 },true)
 return {show,open,advance,draw}
}
