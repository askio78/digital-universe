import {version} from './release.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {T,C,V,group,box,pack,title,pane} from './flowKit.js'
import {maintenance} from './maintenance.js'
import {recipe,holds,at} from './forgeLedger.js'
import {loads,posts} from './forgeSpec.js'
const $=id=>document.getElementById(id)
const views={
 deck:['总布置',[347,0,-30.4],[-.39,1.24,-1],26,20,'M02 · 交班、领件与 O2 监护，共用 G01 原门'],
 scan:['三板巡检',[347.4,-1.05,-36.94],[-.41,.7,-1],12.9,6.3,'原巡检臂 · 01 / 03 对照，02 为首件目标'],
 mill:['制件台',[355.08,-.078,-26.68],[.42,.47,1],2.05,1.63,'M02 · 机床剖视，合格坯料按原批核销'],
 lock:['双闸筒',[355.08,-.09,-27.92],[1.45,1.07,-.4],4.56,2.97,'剖视 · 中间筒检漏，内外门互斥'],
 rail:['工蚁外轨',[354.86,-.58,-33.32],[-1.17,.8,-.32],13.57,6.43,'走行 8.60 m · 绿色净件格，橙色旧件格'],
 swap:['横桥',[351.56,-.45,-37.65],[-.21,.44,-1],11.6,5.42,'外甲板 · 夹紧提离，再高位跨越 03 号板'],
 cover:['02 号板',[348.6,-1.57,-37.78],[.37,.41,-1],1.7,1.13,'可拆压线护盖 · 留用端子，四点紧固']
}
const css=`
body.hfOn > :not(#view):not(#hfDesk){visibility:hidden!important}
body.hfOn #view{display:block!important;opacity:1!important;visibility:visible!important;background:radial-gradient(ellipse at 35% 48%,#213645 0,#081827 49%,#030a12 96%)}
#hfDesk{position:fixed;inset:0;z-index:900;color:#edf7ff;font:14px/1.55 system-ui,sans-serif;--fw:341px;pointer-events:auto;text-align:left}
#hfDesk *{box-sizing:border-box}
#hfStage{position:absolute;inset:0;cursor:grab}
#hfStage:active{cursor:grabbing}
#hfDesk button{font:inherit;font-size:13px;min-height:34px;padding:6px 11px;line-height:1.36;cursor:pointer;background:#14283cdb;border:1px solid #86adcc4a;border-radius:7px;color:#e0edf9;white-space:normal}
#hfDesk button:hover,#hfDesk [aria-pressed=true]{background:#204a63;color:#a8f0ff;border-color:#69c3eb}
#hfDesk button.primary{color:#172130;background:#ffbd65;border-color:#ffb986;font-weight:700}
#hfDesk button:disabled{opacity:.43;cursor:default}
#hfDesk .small{color:#f1c078;font:12px/1.6 ui-monospace,monospace;letter-spacing:1.8px}
#hfHead{position:absolute;top:25px;left:var(--g);max-width:calc(100vw - 410px);pointer-events:none}
#hfHead h2{font-size:clamp(22px,2vw,33px);font-weight:500;letter-spacing:1px;margin:5px 0}
#hfLead{font-size:13px;color:#bad0e3}
#hfState{display:inline-block;border-left:3px solid #61e4c3;padding:4px 11px;margin:12px 0;color:#98f3d7;background:#081724da}
#hfState.warn{border-color:#ff9166;color:#ffb790}
#hfBar{position:absolute;right:24px;top:22px;display:flex;gap:7px;align-items:center}
#hfPanel{position:absolute;right:24px;top:74px;bottom:27px;max-height:max-content;width:var(--fw);background:#081623f2;border:1px solid #95c6e149;box-shadow:0 6px 40px #0004;border-radius:15px;padding:17px;overflow:auto;scrollbar-width:thin}
#hfPanel h3{margin:12px 0 7px;font-size:15px;font-weight:600}
#hfPanel small,#hfTips{display:block;font:12px/1.6 system-ui,sans-serif;color:#a9c0d5;margin:6px 0}
#hfPanel .hfRow{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
#hfPanel .hfRow button{flex:auto}
#hfSource{font-size:15px;font-weight:600;color:#8ae5ec}
#hfMeters,#hfStatus,#hfHistory{white-space:pre-line;font-variant-numeric:tabular-nums}
#hfMeters{padding:11px 0;border-block:1px solid #92bcd52b;color:#cce0ef;line-height:1.88}
#hfStatus{font-size:13px;color:#8ef0cc;min-height:21px}
#hfHistory{color:#ffbf92;font-size:13px;overflow-wrap:anywhere}
#hfPanel progress{width:100%;display:block;accent-color:#6ee7d1;height:8px;margin:12px 0}
#hfFeet{position:absolute;left:var(--g);bottom:27px;max-width:calc(100vw - 422px)}
#hfTabs{display:flex;flex-wrap:wrap;gap:6px}
#hfFeet #hfTips{margin:0 0 9px}
#hfDesk summary{cursor:pointer;color:#c1dcf4;padding:6px 0}
#hfDesk details{margin-top:10px;border-top:1px solid #92bcd52b}
#hfDesk.hfClean>:not(#hfStage){display:none}
@media(max-width:940px){
 #hfDesk{--fw:310px}
 #hfPanel,#hfBar{right:12px}
 #hfHead{left:16px;top:16px;max-width:calc(100% - 340px)}
 #hfFeet{left:16px;max-width:calc(100vw - 350px)}
}
@media(max-width:700px){
 #hfBar{top:12px}#hfBar button{padding:5px 8px;min-height:30px}
 #hfHead{max-width:96%;top:53px;left:12px}
 #hfHead h2{font-size:18px;margin:0}
 #hfHead .small,#hfLead,#hfFeet #hfTips{display:none}
 #hfState{margin-top:5px;font-size:12px}
 #hfPanel{top:54%;width:auto;left:10px;right:10px;bottom:8px;padding:12px;max-height:none}
 #hfFeet{bottom:48%;left:8px;right:8px;max-width:none}
 #hfTabs{flex-wrap:nowrap;overflow:auto}
 #hfTabs button{white-space:nowrap;font-size:12px;padding:4px 7px}
 #hfDesk.collapsed #hfFeet{bottom:12px}
}
`
const btn=(id,t,primary=false)=>`<button id="${id}" class="${primary?'primary':''}">${t}</button>`
const levels=['诊断','领料','加工','送件','更换','复验']
const kilos=v=>(v/10).toFixed(1)
function follow(q){
 const {t,k}=q
 if(!q.j)return 'deck'
 if(k==='survey'||k==='rescan')return 'scan'
 if(t<55||k==='receipt')return 'mill'
 if(k==='done'||k==='reset'||k==='torque')return 'cover'
 if(t<69||t>=118)return 'lock'
 if(t<78||t>=109)return 'rail'
 return t>82.8&&t<84.7||t>101.9&&t<104?'cover':'swap'
}
const hint={
 alert:'从住舱接警，确认后派出原巡检臂。',
 zero:'从交班台核对证据。仅隔离 02 监测支路，确认端子完好。',
 issue:'LC-01 调度厅领封匣，留存原批和领用回执。',
 deliver:'携原匣经主轴与 G01 到制件台，核封后制坯。途中不可传送。',
 form:'原料 1.6 kg，留样 0.1 kg。合格后才可铣削。',
 mill:'按孔距、绝缘与平整度核验。人员离岗后加工继续。',
 release:'核验批号和量规，锁紧新件匣再开启内闸。',
 watch:'确认工蚁锁轨、巡检臂退让和支路已隔离。',
 torque:'核验四处防脱件与扭矩，再封存旧件，托架返程。',
 reset:'先确认夹具已退出、托架归位和内外闸封闭。',
 receipt:'旧盖实称后独立入隔离柜，不能冲销新料。',
 done:'首件已完成。旧件隔离留存，原巡检臂可再次派工。'}
export function forgeDesk({plant,renderer,rig,guide,release,wake,chooseRoute,repair}){
 const style=document.createElement('style')
 style.textContent=css+`
 #hfHead{top:19px}#hfHead h2{margin:3px 0;font-size:clamp(21px,2.05vw,30px)}
 #hfDesk .hfRow button{font-size:12px;padding:6px 8px}#hfPanel{--fw:353px}
 #hfSteps{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin:12px 0 5px;font-size:12px}
 #hfSteps span{border-top:3px solid #34475b;padding:5px 0 0;color:#879db4}
 #hfSteps .past{color:#87ddcd;border-color:#68cebf}#hfSteps .now{color:#ffcc82;border-color:#ffbb61}
 #hfMeter{padding:9px 11px;background:#07131f;border:1px solid #2b475c;border-radius:9px;font-size:13px;font-variant-numeric:tabular-nums}
 #hfMeter b{font-size:17px;color:#9eead4;font-weight:500}#hfMeter div{line-height:1.65;color:#becfe1}
 #hfVolt{display:block;width:100%;height:55px}#hfRecord{white-space:pre-line;overflow-wrap:anywhere}
 #hfDesk #hfRun{width:100%;font-weight:650}#hfDesk progress{width:100%;accent-color:#5fdda9;height:7px}
 #hfNotice{color:#ffd19b;font-size:13px;min-height:20px;overflow-wrap:anywhere}
 #hfDesk .hfSecondary{border:1px solid #60badd85;color:#8adafc}
 #hfPanel h3{margin:9px 0 4px}#hfStatus{font-size:12px;color:#a3bdd5}
 #hfDesk button{touch-action:manipulation}
 @media(max-width:950px){#hfPanel{--fw:300px}#hfHead{max-width:calc(100% - 343px)}}
 @media(max-width:700px){#hfHead{top:50px;max-width:97%}#hfHead h2{font-size:18px}#hfPanel{top:54%}#hfTabs{scrollbar-width:none}#hfDesk #hfState{margin:3px 0}}
 @media(max-height:520px) and (min-width:701px){#hfHead .small,#hfLead,#hfTips{display:none}#hfTabs{flex-wrap:nowrap;overflow:auto}#hfTabs button{white-space:nowrap}#hfFeet{bottom:10px}}
 `
 document.head.append(style)
 const desk=document.createElement('section')
 desk.id='hfDesk';desk.hidden=true;document.body.append(desk)
 const seats=[['room1','住舱'],['LC-01','领料'],...posts.map(p=>[p[0],p[3].split(' · ').at(-1)])]
 desk.innerHTML=`<div id="hfStage"></div>
 <div id="hfHead"><div class="small">OLYMPUS–01　 /　 WO–047–02　 ·　 V${version}</div>
 <h2 id="hfTitle"></h2><div id="hfLead"></div><div id="hfState"></div></div>
 <div id="hfBar">${btn('hfFit','视角复位')}${btn('hfFold','收起控制台')}${btn('hfExit','返回母舰')}</div>
 <aside id="hfPanel">
 <div id="hfSource"></div><small id="hfMode"></small>
 <div class="hfRow">${btn('hfDemo','切换模式')}${btn('hfReset','重置演练')}${btn('hfOne','单步确认')}</div>
 <div id="hfSteps">${levels.map(n=>'<span>'+n+'</span>').join('')}</div>
 <div id="hfMeter"><b id="hfReading"></b><svg id="hfVolt" viewBox="0 0 274 55"></svg><div id="hfEvidence"></div><div id="hfMass"></div></div>
 <h3 id="hfCurrent"></h3>
 <progress id="hfProgress" max="163"></progress><div id="hfStatus"></div>
 <small id="hfGuide"></small>${btn('hfRun','接警',true)}<div id="hfNotice" role="status"></div>
 <div class="hfRow">${btn('hfWalk','步行到岗')}${btn('hfStop','制动')}${btn('hfCheck','复验 8 秒')}${btn('hfGo','复通')}</div>
 <details id="hfTrainer"><summary>故障演练与诊断反例</summary>
 <div class="hfRow">${['局部压降','上游掉压','信号缺测','失电','筒漏','量规差','夹持异常','复测异常','排障'].map((t,i)=>btn('hfFault'+i,t)).join('')}</div>
 <small>诊断条件在接警前选择。保位后先排障、复验，再人工复通。</small></details>
 <details id="hfTrace"><summary>原批、交接记录与隔离柜</summary><small id="hfRecord"></small>${btn('hfExport','导出工单')}</details>
 <details><summary>岗位路线 · 现场按 Shift + G</summary><div class="hfRow">${seats.map(([k,n])=>btn('hfTo'+k,n)).join('')}</div>
 <small>工坊与 O2 同一气密区。只走 339.5 m 原门，后端保留实墙。经 G01 可至主轴 245、313 或 387 m。紧急时停止抽换，保持担架位畅通。</small></details>
 </aside>
 <div id="hfFeet"><div id="hfTips">拖动旋转　·　滚轮缩放　·　双击复位　·　F2 专注</div>
 <div id="hfTabs">${btn('hfAuto','跟随')}${Object.entries(views).map(([k,v])=>btn('hfV'+k,v[0])).join('')}</div></div>`
 let scene,cam,orbit,context,shopSync,mode='deck',auto=true,prior='',confirm='',paint=-200
 const button=(b,yes)=>b.setAttribute('aria-pressed',yes?'true':'false')
 function init(){
  scene=new T.Scene();cam=new T.OrthographicCamera(-1,1,1,-1,.01,400)
  orbit=new OrbitControls(cam,$('hfStage'));orbit.enableDamping=true;orbit.minZoom=.28;orbit.maxZoom=25
  scene.add(new T.HemisphereLight(0xe8f4ff,0xa1b8d1,1.47))
  for(const [x,y,z,i] of [[.5,.74,-1,2.25],[.28,.47,.78,1.89],[-1,.38,.52,1.28]]){
   const light=new T.DirectionalLight(0xfff5e8,i);light.position.set(x,y,z);scene.add(light)
  }
  // Section uses the same frame generator, doors and probe pose. The rig itself
  // is borrowed from the ship only during the draw and returned in finally.
  context=group(scene)
  const fixed=group(context)
  shopSync=maintenance(context,(c,x,y,z,w,h,d)=>{
   if(x>=330&&y<1.4)box(fixed,c,x,y,z,w,h,d)
  },(s,x,y,z,w,a=0)=>{if(x>330)title(fixed,s,[x,y,z],w,w*.125,'#122537','#daefff',[0,a,0])},pane(C.clean,.09),true)
  pack(fixed)
  $('hfStage').ondblclick=fit
 }
 function fit(){
  const [name,target,eye,w,h,desc]=views[mode],small=innerWidth<=700,clean=desk.classList.contains('hfClean')
  const panel=!$('hfPanel').hidden&&!clean
  const right=panel&&!small?innerWidth-$('hfPanel').getBoundingClientRect().left:0
  const bottom=panel&&small?innerHeight*.49:0
  const W=innerWidth-right,H=innerHeight-bottom
  const available=Math.max(120,H-(clean?26:small?140:H<495?115:202))
  const scale=Math.max(w/Math.max(150,W-28),h/available)
  cam.clearViewOffset();cam.top=scale*innerHeight/2;cam.bottom=-cam.top;cam.right=scale*innerWidth/2;cam.left=-cam.right
  cam.setViewOffset(innerWidth,innerHeight,right/2,bottom/2-(clean?0:small?22:11),innerWidth,innerHeight)
  cam.zoom=1;cam.updateProjectionMatrix()
  orbit.target.set(...target);cam.position.copy(orbit.target).addScaledVector(V(...eye).normalize(),130);orbit.update()
  $('hfTitle').textContent=(['scan','cover'].includes(mode)?'雅典娜':'赫菲斯托斯')+'　/　'+name
  $('hfLead').textContent=desc
  context.visible=!['mill','lock'].includes(mode)
  for(const k of Object.keys(views))button($('hfV'+k),k===mode)
  button($('hfAuto'),auto)
  prior=innerWidth+'x'+innerHeight;paint=-200
 }
 function fold(hide){
  $('hfPanel').hidden=hide;desk.classList.toggle('collapsed',hide)
  $('hfFold').textContent=hide?'控制台':'收起控制台';fit()
 }
 function show(on,k){
  release();desk.hidden=!on;guide.stop();document.body.classList.toggle('hfOn',on)
  desk.classList.remove('hfClean');confirm='';auto=!k
  if(on){if(!scene)init();mode=k||follow(plant.snapshot());fold(false);draw(0)}
  wake()
 }
 const close=()=>show(false)
 const action=fn=>{confirm='';fn();paint=-200;wake()}
 const walk=id=>{close();chooseRoute(id);if(!guide.walking&&!guide.view()?.arrived&&!guide.view()?.block)guide.toggle()}
 function run(all){
  const q=plant.snapshot()
  if(q.j?.hold&&q.k==='deliver'&&!q.walked)return action(plant.reclaim)
  if(!q.demo&&confirm!==q.k){confirm=q.k;paint=-200;wake();return}
  action(()=>{if(plant.act(all)){auto=true;fit()}})
 }
 $('hfRun').onclick=()=>run(plant.snapshot().demo&&!plant.snapshot().j)
 $('hfOne').onclick=()=>run(false)
 $('hfDemo').onclick=()=>action(()=>plant.use(!plant.snapshot().demo))
 $('hfReset').onclick=()=>action(()=>{plant.use(true,true);auto=true;fit()})
 $('hfWalk').onclick=()=>walk(plant.snapshot().where)
 for(const [id] of seats)$('hfTo'+id).onclick=()=>walk(id)
 $('hfStop').onclick=()=>action(()=>plant.hold())
 $('hfCheck').onclick=()=>action(plant.verify)
 $('hfGo').onclick=()=>action(plant.resume)
 ;['local','upstream','missing','power','seal','meter','grip','test',''].forEach((id,i)=>$('hfFault'+i).onclick=()=>action(()=>plant.inject(id)))
 $('hfExit').onclick=close;$('hfFit').onclick=fit;$('hfFold').onclick=()=>fold(!$('hfPanel').hidden)
 $('hfAuto').onclick=()=>{auto=true;mode=follow(plant.snapshot());fit()}
 for(const k of Object.keys(views))$('hfV'+k).onclick=()=>{mode=k;auto=false;fit()}
 $('hfExport').onclick=()=>{
  const q=plant.snapshot(),a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify({version:'0.51.1',drill:q.demo,units:'100 g, ms, V, mm',job:q.j,stock:q.stock,limits:loads()},null,2)],{type:'application/json'}))
  a.download=q.ticket+(q.demo?'-drill':'')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)
 }
 $('hfEntry').onclick=$('hfChart').onclick=$('hfLocal').onclick=()=>show(true)
 window.addEventListener('keydown',e=>{
  if(desk.hidden)return
  e.stopImmediatePropagation()
  if(e.code==='F2'){e.preventDefault();desk.classList.toggle('hfClean');fit()}
  if(e.code==='Escape'){
   if(desk.classList.contains('hfClean')){desk.classList.remove('hfClean');fit()}
   else if(!$('hfPanel').hidden)fold(true)
   else close()
  }
 },true)
 function draw(now){
  if(desk.hidden)return
  const q=plant.snapshot(),{j,k,stock:s,pose:p,t}=q
  if(auto&&follow(q)!==mode){mode=follow(q);fit()}
  if(prior!==innerWidth+'x'+innerHeight)fit()
  shopSync([1,1,0],repair.pose)
  orbit.update()
  const home=rig.root.parent,was=rig.root.visible
  scene.add(rig.root);rig.root.visible=true
  rig.hood.visible=mode!=='mill';rig.port.visible=mode!=='lock'
  try{renderer.render(scene,cam)}finally{
   rig.hood.visible=rig.port.visible=true;rig.root.visible=was;home.add(rig.root)
  }
  if(now>=paint&&now-paint<100)return
  paint=now
  const stopped=j?.hold,finished=k==='done',e=q.evidence,site=seats.find(n=>n[0]===q.where)?.[1]||q.where
  const fault=stopped||q.block,urgent=!!fault
  const note=q.needs?'等待 S04 复秤。返回母舰，经得墨忒耳实采完成精矿复秤，再到 LC-01 领匣。':q.k==='zero'&&q.advice!=='隔离后复核'?q.advice+' · 禁止领料，请重置演练。':hint[k]||p.stage
  $('hfSource').textContent=(q.demo?'隔离演练':'实采库存')+'　 /　 '+(q.here||'远程监护')
  $('hfMode').textContent=q.demo?'独立样本 · 不改实采库存，自动模拟人工签认':'首次接警另存 V6 · 现场核物，保留旧代'
  $('hfDemo').textContent=q.demo?'切换实采':'切换演练'
  $('hfDemo').disabled=!!j&&!finished
  $('hfTrainer').hidden=$('hfReset').hidden=!q.demo
  $('hfOne').hidden=!q.demo||!!j
  for(let i=0;i<3;i++){
   $('hfFault'+i).disabled=!!j
   button($('hfFault'+i),q.reason===['local','upstream','missing'][i])
  }
  const step=[0,0,1,1,2,2,2,3,4,4,4,4,5,5,5,6][j?.step||0]
  for(const [i,el] of [...$('hfSteps').children].entries())el.className=i<step?'past':i===step?'now':''
  $('hfReading').textContent=(j?.step>=13?'复扫':'初检')+'　'+(j?q.advice:'02 · 供电异常')
  const volts=e.volts
  $('hfVolt').innerHTML='<path d="M3 10H271 M3 33H271" stroke="#31485b" stroke-dasharray="3 4"/>'+['01','02 a','02 b','02 c','03'].map((label,i)=>{
   const val=volts[i],x=29+54*i,y=val?Math.min(33,10+(24-val)*8):24,c=val==null?'#7496ac':val<23?'#ff965c':'#62dace'
   return '<g text-anchor="middle" fill="'+c+'" font-size="11"><text x="'+x+'" y="52" fill="#a4bdcf">'+label+'</text><rect x="'+(x-18)+'" y="'+y+'" width="36" height="3"/><text x="'+x+'" y="'+(y-3)+'">'+(val==null?'—':val.toFixed(1))+'</text></g>'
  }).join('')
  $('hfEvidence').textContent=j?'供端 '+e.feed.toFixed(1)+' V　2 A　翘起 '+(volts.length>=4?e.lift+' mm':'待测'):'同载对比三块装甲板 · 单件维修'
  $('hfMass').textContent=s.draw?'原批余 '+kilos(s.left)+' kg　成件 '+kilos(s.cover)+' kg':'D–01 可核 '+kilos(s.source)+' kg'
  $('hfCurrent').textContent=q.label
  $('hfProgress').value=t
  $('hfStatus').textContent=t.toFixed(1)+' / 163 s　·　附加载荷 '+(q.feeder*1000).toFixed(0)+' kW'
  $('hfGuide').textContent=stopped?(q.ready?'核对现场后人工复通。':'先排障，复验 8 舰秒，再到岗复通。'):note
  $('hfState').textContent=urgent?holds[fault]+' · 保位':!j?'WO–047–02　/　等待接警':q.run?p.stage+'　·　'+(t>=55&&t<69||t>=118&&t<132?p.pressure.toFixed(1)+' kPa':t.toFixed(1)+' s'):q.label
  $('hfState').classList.toggle('warn',urgent)
  const recover=stopped&&k==='deliver'&&!q.walked
  const remote=!q.demo&&j&&q.here!==q.where
  $('hfRun').disabled=!!(recover?remote||q.block:urgent||q.run||finished||remote||q.needs||q.auto||k==='zero'&&q.advice!=='隔离后复核')
  $('hfRun').textContent=recover?'复核原匣 · 不重新领料':confirm===k?'再次确认 · '+q.label:finished?'已销单':stopped?'制动保持':q.run?'作业中 · 可离岗':q.auto?'演练自动签认':remote?'请前往 '+site:!j?q.demo?'启动首件全程演练':'接警并记录实采工单':q.label
  $('hfNotice').textContent=confirm?'实采操作 · 再次确认后执行':q.notice
  $('hfWalk').textContent='步行 · '+site
  $('hfWalk').disabled=!q.demo&&q.here===q.where
  $('hfStop').disabled=!j||finished||!!stopped
  $('hfCheck').disabled=!stopped||!!q.block||q.ready||!!q.recheck
  $('hfCheck').textContent=q.recheck?Math.ceil(q.recheck/1000)+' s':'复验 8 秒'
  $('hfGo').disabled=!q.ready||!!remote||!!q.block||!!recover
  $('hfRecord').textContent=[q.ticket,q.lot||'待 D–01 复秤',j?.cert?.batch,
   '领用 '+kilos(s.draw)+' kg · 留样 '+kilos(s.slag)+' kg',
   '坯料在制 '+kilos(s.blank)+' kg · 屑 '+kilos(s.chips)+' kg',
   '旧盖实收 '+kilos(s.old)+' kg · '+(j?.returned?'封存':'待签收'),
   '内闸 '+(p.inner?'开启':'闭锁')+' · 外闸 '+(p.outer?'开启':'闭锁')+' · '+p.pressure.toFixed(1)+' kPa',
   j?.torque?'四点紧固已核 · 4 N·m':'紧固待核',j&&'保位次数 '+j.breaks,
   ...(j?.stamps||[]).map((ms,i)=>(ms/1000).toFixed(1)+' s　'+recipe[i][1])].filter(Boolean).join('\n')
 }
 return {show,draw,open:()=>!desk.hidden}
}
