import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {section05} from './bypassRig.js'
import {drill05,phases05} from './bypassPlant.js'
import {margin} from './bypassLimits.js'
import {displayTime} from './gaiaCrew.js'
const skin=`
body.detourOn > :not(#view):not(#bpDesk){visibility:hidden!important}
body.detourOn #view{visibility:visible!important;opacity:1!important;display:block!important;background:radial-gradient(ellipse at 40% 47%,#203e51,#0b1d2b 59%,#060f16)}
#bpDesk{position:fixed;inset:0;z-index:1030;color:#e0edf5;--side:317px;font:14px/1.5 system-ui,sans-serif;pointer-events:auto;text-align:left}
#bpDesk[hidden],#bpDesk [hidden]{display:none!important}
#bpDesk *{box-sizing:border-box}
#bpDesk button{position:static;cursor:pointer;display:inline-flex;justify-content:center;align-items:center;pointer-events:auto;letter-spacing:0;color:#bfd7e6;background:#102535;border:1px solid #304d60;font:500 13px system-ui;border-radius:6px;box-shadow:none;padding:7px 11px;margin:0;width:auto;min-height:34px}
#bpDesk button:hover,#bpDesk button[aria-pressed=true]{background:#154251;color:#91e8ff;border-color:#69c3de}
#bpDesk button.go{background:#ffb255;color:#171d26;border-color:#ffb255;font-weight:650}
#bpDesk button.stop{color:#ff939e;border-color:#803c4a;background:#311c27}
#bpDesk button:disabled{opacity:.45;cursor:default}
#bpDesk small{font-size:12px;color:#95bacf;letter-spacing:.55px}
#bpDesk strong{font-weight:650;color:white}
#bpDesk b{font-weight:600;color:#8ae6ff;font-variant-numeric:tabular-nums}
#bpDesk .gold{color:#ffc16e}
#bpDesk .bad{color:#ff8293}
#bpDesk .line{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#bpDesk .row05{display:flex;justify-content:space-between;align-items:center;gap:6px}
#bpStage,#bpPins{position:absolute;inset:0 var(--side) 0 0;touch-action:none;cursor:grab;overflow:hidden}
#bpStage:active{cursor:grabbing}
#bpPins{pointer-events:none}
#bpPins span{position:absolute;background:#081c28ed;border:1px solid #387286;padding:4px 8px;border-radius:4px;color:#9be6fc;white-space:nowrap;font-size:12px;box-shadow:0 3px 8px #0004}
#bpPins span.bad{color:#ff91a0;background:#2c1520ef;border-color:#a54959}
#bpPins span.gold{color:#ffce86;border-color:#845b2b;background:#2b1f19f7}
#bpPanel{position:absolute;right:14px;top:15px;bottom:15px;width:calc(var(--side) - 20px);border-radius:13px;border:1px solid #2c4a60;padding:15px;background:#091924f2;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
#bpPanel section{display:block;position:static;padding:14px 0;border-bottom:1px solid #223d50;margin:0}
#bpPanel section:last-child{border:0}
#bpPanel p,#bpBar p{font-size:13px;color:#b1c9d8;margin:6px 0;line-height:1.65}
#bpPanel .line{margin-top:8px}
#bpMetric{font:600 32px ui-monospace,monospace;letter-spacing:-1px}
#bpDesk .led{flex:1;text-align:center;background:#142b39;border-radius:4px;padding:5px 2px;color:#9db9cb;font:12px ui-monospace,monospace}
#bpDesk .lit{background:#16443f;color:#76f7ce}
#bpHead,#bpBar{position:absolute;left:22px;right:calc(var(--side) + 18px);pointer-events:none}
#bpHead{top:20px}
#bpHead h2{font:600 22px system-ui;letter-spacing:1px;margin:4px 0 12px}
#bpBar{bottom:18px;border-radius:10px;border:1px solid #284355;padding:12px 16px;background:#081823e6}
#bpBar strong{font-size:16px}
#bpProgress{height:4px;border-radius:3px;background:#203a48;overflow:hidden;margin:9px 0}
#bpProgress i{display:block;height:100%;background:#54ebca}
#bpShow{position:absolute;top:12px;right:14px}
#bpDesk.clean #bpHead,#bpDesk.clean #bpPanel,#bpDesk.clean #bpBar,#bpDesk.clean #bpPins{display:none}
#bpDesk.clean #bpStage{right:0;bottom:0}
@media(max-width:910px){
 #bpDesk{--side:274px}
 #bpDesk button{font-size:12px;padding:6px 8px}
 #bpHead,#bpBar{left:12px}
 #bpHead h2{font-size:18px}
}
@media(max-width:730px){
 #bpDesk{--side:0px;--bottom:35%}
 #bpStage,#bpPins{bottom:var(--bottom)}
 #bpHead{top:9px;right:9px}
 #bpHead h2{font-size:16px;margin:2px 0 6px}
 #bpHead small{font-size:10px}
 #bpDesk .line{gap:4px}
 #bpDesk button{font-size:12px;padding:5px 7px;min-height:29px}
 #bpBar{bottom:calc(var(--bottom) + 4px);right:9px;padding:6px 9px}
 #bpBar strong{font-size:14px}
 #bpBar p{font-size:11px;margin:3px 0}
 #bpPanel{left:8px;right:8px;bottom:5px;top:auto;height:calc(var(--bottom) - 7px);width:auto;padding:8px 12px}
 #bpPanel section{padding:8px 0}
 #bpMetric{font-size:24px}
 #bpPins span{font-size:10px;padding:3px 4px}
 #bpProgress{margin:5px 0}
}
`
const titles={live:'现役值守',normal:'正常',fault:'绕行',front:'前支',dual:'双断'}
const cameras={all:'绕行段',route:'全程',gate:'入口',aft:'后支',team:'跟人',cart:'跟车',top:'俯视'}
const list=(obj,k)=>Object.entries(obj).map(([v,title])=>'<button data-'+k+'="'+v+'">'+title+'</button>').join('')
const V=(...a)=>new T.Vector3(...a)
export function bypassDesk({renderer,guide,watch,bypass:live,damage,release,wake,position,available}){
 const style=document.createElement('style');style.textContent=skin;document.head.append(style)
 const host=document.createElement('div');host.id='bpDesk';host.hidden=true
 host.innerHTML=`<div id="bpStage"></div><div id="bpPins"></div>
 <div id="bpHead"><div class="row05"><div><small>OLYMPUS　 /　 AX　 ·　 G01</small><h2>05　主轴绕行</h2></div>
 <div class="line"><button id="bpFold">收起</button><button id="bpClose">返回母舰 ×</button></div></div>
 <div class="line" id="bpCameras"></div></div>
 <div id="bpBar">
 <div class="row05"><strong id="bpPhase"></strong><b id="bpDistance"></b></div>
 <div id="bpProgress"><i></i></div>
 <p id="bpNote"></p>
 <div class="line" id="bpRun"><button id="bpPlay"></button><button id="bpRate"></button><button id="bpNext">下一步</button><button id="bpRestart">重演</button></div>
 </div>
 <aside id="bpPanel"><div class="row05"><b id="bpMode"></b><small id="bpClock"></small></div>
 <div id="bpModes" class="line"></div>
 <section><div class="row05"><strong id="bpMetric"></strong><b id="bpBranch" class="gold"></b></div>
 <p id="bpPath"></p><div id="bpLed" class="line"></div><p id="bpLock"></p>
 <div id="bpOrders"><div class="line"><button id="bpAx">隔离 AX</button><button id="bpG"></button><button id="bpFront"></button></div>
 <div class="line"><button class="go" id="bpDispatch">实舰派遣</button><button id="bpService">复通程序</button></div></div>
 </section>
 <section><div class="row05"><strong>通行许可</strong><b id="bpPermit"></b></div>
 <p id="bpCrew"></p><p id="bpVan"></p>
 <div id="bpFaults" class="line"></div><div class="line"><button id="bpStop" class="stop">原位停车</button><button id="bpResume">人工复核</button></div>
 <p id="bpMsg" role="status" class="gold"></p></section>
 <section><div class="row05"><strong>门框净宽 2.13 m</strong><b class="bad">会车差 310 mm</b></div>
 <p>车宽 1.24 m，含灯长 1.655 m。红框内单向轮放，斜纹区禁止派入。</p>
 <div class="row05"><small>停车预算</small><b id="bpBrake"></b></div>
 <div class="row05"><small>转角净余量</small><b id="bpTurn"></b></div>
 <p id="bpHistory"></p><small>拖动旋转，滚轮或双指缩放。F2 收放面板，Esc 返回。</small></section></aside>
 <button id="bpShow" hidden>展开 05</button>`
 document.body.append(host)
 const $=id=>document.getElementById('bp'+id),all=q=>[...host.querySelectorAll(q)]
 const set=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t}
 $('Cameras').innerHTML=list(cameras,'cam')
 $('Modes').innerHTML=list(titles,'mode')
 const faults={signal:'通信',brake:'制动',sight:'净空',latch:'闭锁'}
 $('Faults').innerHTML=list(faults,'fault')
 $('Led').innerHTML=[313,245,387].map(x=>'<span class="led">'+x+'</span>').join('')
 set('Brake',Math.round(margin.brake*1000)+' mm · 余 '+Math.round(margin.residual*1000)+' mm')
 set('Turn',Math.floor(margin.corner*1000)+' mm')
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.05,1800)
 scene.add(new T.HemisphereLight(0xeaf7ff,0x637698,2.19))
 for(const [x,y,z,c,p] of [[-4,9,3,0xfff3dc,2.19],[6,5,-4,0x7adfff,1.99]]){
  const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
 }
 const orbit=new OrbitControls(cam,$('Stage'))
 orbit.minZoom=.42;orbit.maxZoom=28;orbit.maxPolarAngle=1.53;orbit.enabled=false
 let paint,mode='live',lab,view='all',play=true,rate=8,front=false,info='',confirm='',preview,revision='',last=-1
 const open=()=>!host.hidden,get=()=>mode==='live'?live:lab
 const route=()=>{
  const p=get(),token=[mode,p.s.serial,p.dc.s.revision,front,p.s.phase].join('/')
  if(token!==revision){preview=p.active()||p.s.phase==='done'&&mode!=='live'?p.s.route:p.preview(front);revision=token}
  return preview
 }
 const focus=()=>{
  const p=get(),s=p.s
  if(view==='cart')return s.cart
  const a=p.actors()[0]||p.crew.list[3]
  return a?p.crew.location(a):splitDefault
 }
 const splitDefault={x:316,z:0}
 function looking(){
  const r=route(),wide=r?.branch===245
  return ({
   all:wide?[316,-9,175,74]:[350,-9,108,58],
   top:wide?[316,-9,175,74]:[350,-9,108,58],
   gate:[r?.branch||313,-9.2,22,24],aft:[387,-9.2,22,24],
   route:wide?[385,-6,336,136]:[417,-6,254,108],
   team:[focus().x,focus().z,14,12],cart:[focus().x,focus().z,14,12]
  })[view]
 }
 function angle(id){
  view=id;const [x,z]=looking()
  const dir=['team','cart','gate','aft'].includes(id)?[.98,1,.6]:id==='top'?[0,1,.001]:id==='route'?[.1,1,.73]:[.32,1,.84]
  orbit.target.set(x,.55,z);cam.position.copy(orbit.target).addScaledVector(V(...dir).normalize(),370)
  cam.zoom=1;orbit.update()
  for(const b of all('[data-cam]'))b.setAttribute('aria-pressed',b.dataset.cam===view)
 }
 const reset=()=>{
  lab=mode==='live'?null:drill05(guide.current(),mode)
  revision='';info=confirm='';play=true;last=-1
 }
 function show(id='live'){
  if(!Object.hasOwn(titles,id))id='live'
  if(!open()){release();guide.stop();host.hidden=false;document.body.classList.add('detourOn');orbit.enabled=true}
  if(mode!==id||!lab&&id!=='live'){mode=id;reset()}
  paint??=section05(scene)
  $('Run').hidden=mode==='live';$('Orders').hidden=mode!=='live'
  for(const b of all('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===mode)
  $('Panel').scrollTop=0;angle(mode==='normal'?'route':'all')
  update()
 }
 function fold(on){
  host.classList.toggle('clean',on);$('Show').hidden=!on
 }
 function close(){
  fold(false);host.hidden=true;release();orbit.enabled=false;confirm=''
  document.body.classList.remove('detourOn');wake()
 }
 function update(){
  const p=get(),s=p.s,r=route(),drill=mode!=='live',f=p.dc.s.id
  const hold=s.phase==='hold',locked=p.control.locked||f==='G01'
  set('Mode',drill?'独立演练 · 不写航次':'现役 · 共享舰时')
  set('Clock',drill?'T＋'+s.clock.toFixed(1)+' s':displayTime(watch.seconds))
  set('Phase',s.stop?'原位待援 · '+s.stop:phases05[s.phase])
  set('Distance',r?.refuge&&hold?'前站待援':r?Math.min(s.metres,r.length).toFixed(1)+' / '+r.length+' m':'停止派入')
  $('Progress').firstChild.style.width=(r?Math.min(100,s.metres/r.length*100):0)+'%'
  set('Metric',r&&!r.refuge?r.length+' m':'待援')
  set('Branch',r?.refuge?'禁止派入':r?.branch?'X'+r.branch+' → X387':'主轴直行')
  set('Path',r?.refuge?'AX 与 G01 同断。前站清点，远端守位，不计抵达。':r?.branch?'X316 进入右舷 G01，从后支返回主轴，经 X524 转入动力间。':'沿主轴通过 X341–359，在 X524 进入动力间。')
  set('Lock','AX '+(f==='AX'?'隔离':'可用')+'　/　G01 '+(locked?'停用':'可用')+'　/　'+p.watts()+' W')
  const van=s.cart
  set('Crew',p.actors().length?p.actors().map(a=>a.r.id+' '+(a.route05?'X'+a.route05.x.toFixed(1):a.status||a.id)).join('　'):s.arrived?'已交接 · 返回原班表':'损管 G04　工程 G02')
  set('Van','货车 X'+van.x.toFixed(2)+'　'+van.v.toFixed(2)+' m/s　'+(s.delivery?'已卸车':s.released?'反向作业':'驻车优先'))
  set('Permit',hold?'保持待援':s.stop?'禁止放行':s.phase==='done'?'已结束':s.released?'货车获准':p.active()?'损管优先':'待下令')
  set('Note',s.stop?'恢复条件后仍须人工复核。人员、车和门扇保持原位。':hold?'禁止自动复通。确认路径和接应后才能解除待援。':s.phase==='done'?'交接完成，车辆已回泊。':s.note|| (s.arrived?'损管组已到动力间，等待货车完成回泊。':r?.branch?'青色为损管组，橙色为货车。队尾越过后支 3.35 m 再反放。':'同一通行图 · 关闭传送 · 切镜不移动人员'))
  set('Msg',info||s.note)
  set('History',s.log.slice(0,3).map(h=>Math.floor(h.at)+' s '+h.text).join('　'))
  set('Front',front?'优先 X245':'优先 X313')
  set('G',f==='G01'?'损管台复通':locked?'恢复 G01':'停用 G01')
  $('G').disabled=f==='G01'
  set('Service',f==='AX'?(p.dc.state().phase==='ready'?'确认复通':'检修复压'):'复通程序')
  $('Service').disabled=f!=='AX'
  $('Dispatch').disabled=p.active();$('Ax').disabled=!!f
  $('Front').disabled=p.active()
  set('Dispatch',r?.refuge?'前站待援':'实舰派遣')
  set('Resume',hold?'确认接应':'人工复核')
  $('Stop').disabled=!p.active()||!!s.stop
  $('Resume').disabled=!hold&&!s.stop
  set('Play',play?'暂停':'继续');set('Rate',rate+'×')
  for(const b of all('[data-fault]')){
   const k=b.dataset.fault
   b.textContent=faults[k]+(s[k]?' ✓':' ×')
   b.classList.toggle('stop',!s[k])
  }
  all('.led').forEach((el,i)=>{
   const [a,b]=p.way.open.slice(2*i,2*i+2)
   el.classList.toggle('lit',Math.max(a,b)===1)
   el.textContent=[313,245,387][i]+' '+(a?'A':b?'B':'闭')+(a||b?Math.round(100*(a+b))+'%':'')
  })
 }
 function draw(now){
  const p=get(),r=route(),rect=$('Stage').getBoundingClientRect()
  if(rect.width<2||rect.height<2)return
  const gate=view==='gate'?r?.branch||313:view==='aft'?387:null
  paint(p,r,gate)
  const [x,z,w,h]=looking(),a=rect.width/rect.height
  if(view==='team'||view==='cart'){
   const point=V(x,.55,z);cam.position.add(point.clone().sub(orbit.target));orbit.target.copy(point)
  }
  cam.top=Math.max(h,w/a)/2;cam.bottom=-cam.top;cam.right=a*cam.top;cam.left=-cam.right
  cam.updateProjectionMatrix();orbit.update()
  renderer.setViewport(rect.left,innerHeight-rect.bottom,rect.width,rect.height)
  try{renderer.render(scene,cam)}finally{renderer.setViewport(0,0,innerWidth,innerHeight)}
  if(now-last>100||last<0){update();last=now}
  const pins=$('Pins'),labels=[]
  function pin(label,x,z,dy,css=''){
   const p=V(x,1.6,z).project(cam),u=(1+p.x)*rect.width/2,y=(1-p.y)*rect.height/2+dy
   if(u<20||u>rect.width-20||y<90||y>rect.height-86)return
   const left=Math.max(6,Math.min(rect.width-label.length*12-20,u-label.length*5))
   if(labels.some(([a,b])=>Math.abs(a-left)<106&&Math.abs(b-y)<31))return
   const el=pins.children[labels.length]||pins.appendChild(document.createElement('span'))
   el.hidden=false;el.className=css;el.textContent=label;el.style.transform='translate('+left+'px,'+y+'px)'
   labels.push([left,y])
  }
  if(gate){
   pin('X'+gate+'  A 门',gate,-4.6,-62)
   pin('B 门 · G01',gate,-14.2,-62)
   pin('会车差 310 mm',gate,-9,36,'bad')
  }else if(view==='team'||view==='cart'){
   pin(view==='team'?'损管组':'G01 货车',x,z,-62,'gold')
  }else{
   pin(p.dc.s.id==='AX'?'AX  隔离':'AX  主轴',350,0,27,p.dc.s.id==='AX'?'bad':'')
   if(p.control.locked||p.dc.s.id==='G01')pin('G01 停用',350,-18.5,-54,'bad')
   else pin('G01  右舷外廊',350,-18.5,-54)
   if(r?.refuge)pin('DC-01 待援',334,0,34,'gold')
   pin('X'+(r?.branch||313)+'  入口',r?.branch||313,-12,-58)
   pin('X387  后支',387,-14,-57)
   pin('动力间',524,8,37)
   if(!r?.refuge)pin('X316  起点',316,0,29)
   if(r?.branch)pin('货车',p.s.cart.x,p.s.cart.z,32,'gold')
  }
  for(let i=labels.length;i<pins.children.length;i++)pins.children[i].hidden=true
 }
 function action(k,arg){
  const p=get()
  const ok=p.command(k,arg)
  info=ok?'':p.s.note||'本次操作未放行，请复查联锁'
  update()
 }
 host.addEventListener('click',e=>{
  const el=e.target.closest('button')
  if(!el)return
  const k=el.id.slice(2),p=get(),{s}=p,{cam,mode:id,fault}=el.dataset
  if(k!==confirm)confirm=''
  info=''
  if(cam)return angle(cam)
  if(id)return show(id)
  if(k==='Close')return close()
  if(k==='Fold'||k==='Show')return fold(k==='Fold')
  if(fault)return action(fault,!s[fault])
  if(k==='Stop')return action('stop')
  if(k==='Resume'){
   if(s.phase==='hold'&&mode!=='live'&&p.control.locked){action('lock',false);info='演练 · 已核实外廊恢复，请再次确认接应'}
   else action(s.phase==='hold'?'receive':'resume')
  }
  if(k==='Front')front=!front
  if(k==='Dispatch')return action('dispatch',front)
  if(k==='G')return action('lock',!p.control.locked)
  if(k==='Ax'){
   if(confirm!=='Ax'){confirm='Ax';info='将实际隔离 AX，再按一次确认'}
   else{confirm='';info=damage.block('AX')||(damage.start('AX','isolate',false)?'AX 已下令隔离':'隔离被联锁拒绝')}
  }
  if(k==='Service'){
   const dc=p.dc
   info=dc.state()?.phase==='ready'?(dc.unseal(position())?'人工复通中':'尚不允许复通'):
    dc.repairBlock(position())||(dc.repair(position())?'检修复压已启动':'请在损管台复核')
  }
  if(k==='Play')play=!play
  if(k==='Rate')rate=rate===8?24:rate===24?1:8
  if(k==='Restart'){reset();angle(view)}
  if(k==='Next'&&lab){
   play=false
   const step=s.phase
   for(let i=0;i<400&&s.phase===step&&p.active()&&!s.stop&&s.phase!=='hold';i++)lab.tick(1)
   angle(s.phase==='pass'||s.phase==='return'?'cart':s.phase==='hold'?'team':'route')
  }
  update()
 })
 window.addEventListener('keydown',e=>{
  if(!open()){
   if(e.shiftKey&&e.code==='KeyV'&&!e.repeat&&available()){e.preventDefault();e.stopImmediatePropagation();show()}
   return
  }
  e.stopImmediatePropagation()
  if(e.code==='Escape'){e.preventDefault();if(host.classList.contains('clean'))fold(false);else close()}
  if(e.code==='F2'){e.preventDefault();fold(!host.classList.contains('clean'))}
 },true)
 return {open,show,draw,advance(dt){if(open()&&lab&&play&&lab.active()&&lab.s.phase!=='hold')lab.tick(dt*rate)}}
}
