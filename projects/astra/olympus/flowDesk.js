import {version} from './release.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {T,C,V,group,hoop,box,pack} from './flowKit.js'
import {buildFlow,buildRack} from './flowRig.js'
import {holdNames} from './flowLedger.js'
import {names} from './flowJobs.js'
import {workPoints} from './flowSpec.js'
import {canBook} from './recovery.js'

const $=id=>document.getElementById(id)
const views={
 joint:['旋转接口',[436.72,0,0],[.56,.27,1],22,'净水向轴 · 废水回收　/　两道湿腔，中央干式检漏'],
 lab:['M01 分管',[288.1,-3.23,-24.72],[.44,.33,-1],4.55,'合格浓液 → P-01 → LC-01　/　向下抽换 1.20 m'],
 path:['共用下游',[311.9,-5.7,-12.5],[-.14,1,.42],63,'橙色分管 49.822 m　/　粉色为独立 B1 箱轨定位'],
 ring:['后环全景',[437,0,0],[1,.24,.32],240,'两条径向管越过桁架后展开　/　后环沿用舰上转速'],
 cargo:['W05 回送',[.32,1.65,110.25],[-.3,.58,-1],12.8,'空罐与残料分盘、分口、分时　/　下方巡检带留空'],
 end:['密闭待验',[321.55,-8.68,3.68],[.5,.48,1],5.9,'LC-01 分站签收　/　废水待验，不计入净水']
}
const css=`
body.flOn > :not(#view):not(#flDesk){visibility:hidden!important}
body.flOn #view{display:block!important;opacity:1!important;visibility:visible!important;background:radial-gradient(ellipse at 35% 48%,#163047 0,#081827 49%,#030a12 96%)}
#flDesk{position:fixed;inset:0;z-index:900;color:#edf7ff;font:14px/1.55 system-ui,sans-serif;--fw:341px;pointer-events:auto;text-align:left}
#flDesk *{box-sizing:border-box}
#flStage{position:absolute;inset:0;cursor:grab}
#flStage:active{cursor:grabbing}
#flDesk button{font:inherit;font-size:13px;min-height:34px;padding:6px 11px;line-height:1.36;cursor:pointer;background:#14283cdb;border:1px solid #86adcc4a;border-radius:7px;color:#e0edf9;white-space:normal}
#flDesk button:hover,#flDesk [aria-pressed=true]{background:#204a63;color:#a8f0ff;border-color:#69c3eb}
#flDesk button.primary{color:#172130;background:#ffab72;border-color:#ffb986;font-weight:700}
#flDesk button:disabled{opacity:.43;cursor:default}
#flDesk .small{color:#86c4e7;font:12px/1.6 ui-monospace,monospace;letter-spacing:1.8px}
#flHead{position:absolute;top:25px;left:var(--g);max-width:calc(100vw - 410px);pointer-events:none}
#flHead h2{font-size:clamp(22px,2vw,33px);font-weight:500;letter-spacing:1px;margin:5px 0}
#flLead{font-size:13px;color:#bad0e3}
#flState{display:inline-block;border-left:3px solid #61e4c3;padding:4px 11px;margin:12px 0;color:#98f3d7;background:#081724da}
#flState.warn{border-color:#ff9166;color:#ffb790}
#flBar{position:absolute;right:24px;top:22px;display:flex;gap:7px;align-items:center}
#flPanel{position:absolute;right:24px;top:74px;bottom:27px;max-height:max-content;width:var(--fw);background:#081623f2;border:1px solid #95c6e149;box-shadow:0 6px 40px #0004;border-radius:15px;padding:17px;overflow:auto;scrollbar-width:thin}
#flPanel h3{margin:12px 0 7px;font-size:15px;font-weight:600}
#flPanel small,#flTips{display:block;font:12px/1.6 system-ui,sans-serif;color:#a9c0d5;margin:6px 0}
#flPanel .flRow{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
#flPanel .flRow button{flex:auto}
#flSource{font-size:15px;font-weight:600;color:#8ae5ec}
#flMeters,#flStatus,#flHistory{white-space:pre-line;font-variant-numeric:tabular-nums}
#flMeters{padding:11px 0;border-block:1px solid #92bcd52b;color:#cce0ef;line-height:1.88}
#flStatus{font-size:13px;color:#8ef0cc;min-height:21px}
#flHistory{color:#ffbf92;font-size:13px;overflow-wrap:anywhere}
#flPanel progress{width:100%;display:block;accent-color:#6ee7d1;height:8px;margin:12px 0}
#flFeet{position:absolute;left:var(--g);bottom:27px;max-width:calc(100vw - 422px)}
#flTabs{display:flex;flex-wrap:wrap;gap:6px}
#flFeet #flTips{margin:0 0 9px}
#flDesk summary{cursor:pointer;color:#c1dcf4;padding:6px 0}
#flDesk details{margin-top:10px;border-top:1px solid #92bcd52b}
#flDesk.flClean>:not(#flStage){display:none}
@media(max-width:940px){
 #flDesk{--fw:310px}
 #flPanel,#flBar{right:12px}
 #flHead{left:16px;top:16px;max-width:calc(100% - 340px)}
 #flFeet{left:16px;max-width:calc(100vw - 350px)}
}
@media(max-width:700px){
 #flBar{top:12px}#flBar button{padding:5px 8px;min-height:30px}
 #flHead{max-width:96%;top:53px;left:12px}
 #flHead h2{font-size:18px;margin:0}
 #flHead .small,#flLead,#flFeet #flTips{display:none}
 #flState{margin-top:5px;font-size:12px}
 #flPanel{top:54%;width:auto;left:10px;right:10px;bottom:8px;padding:12px;max-height:none}
 #flFeet{bottom:48%;left:8px;right:8px;max-width:none}
 #flTabs{flex-wrap:nowrap;overflow:auto}
 #flTabs button{white-space:nowrap;font-size:12px;padding:4px 7px}
 #flDesk.collapsed #flFeet{bottom:12px}
}
`
const btn=(id,t,primary=false)=>`<button id="${id}" class="${primary?'primary':''}">${t}</button>`
const routeNames=['M01','LC-01','E02','总仓','S04','M02']
export function flowDesk({plant,orders,renderer,position,inside,guide,wake,release,chooseRoute}){
 const style=document.createElement('style');style.textContent=css;document.head.append(style)
 const desk=document.createElement('section')
 desk.id='flDesk';desk.hidden=true;document.body.append(desk)
 desk.innerHTML=`<div id="flStage"></div>
 <div id="flHead"><div class="small">OLYMPUS–01   /   POSEIDON　　 V${version}</div>
 <h2 id="flTitle"></h2><div id="flLead"></div><div id="flState"></div></div>
 <div id="flBar">${btn('flReset','取景复位')}${btn('flFold','收起控制台')}${btn('flExit','返回母舰')}</div>
 <aside id="flPanel"><div id="flSource"></div>
 <small id="flMode"></small><div class="flRow">${btn('flDemo','演练')}${btn('flSeed','重置演练')}</div>
 <div id="flMeters"></div><h3 id="flCurrent">工作台</h3>
 <section id="flWet"><div class="flRow">${btn('flProof','试压 12 s')}${btn('flLab','输送 1 kg',true)}${btn('flService','下抽换装')}</div>
 <small>仅取 W06 已登记的可泵浓液。先试压，与 M02 轮用 P-01，每批留样 50 g、收残 200 g。</small></section>
 <section id="flRotor"><div class="flRow">${btn('flClean','净水 → M01')}${btn('flGrey','E02 回液 3 kg',true)}</div>
 <small>净水每次 1 kg。E02 单步滴灌后可转送回液，原批不再本地净化。两路各用独立容器。</small></section>
 <section id="flBack"><div class="flRow">${btn('flCan','回送空罐',true)}${btn('flResidue','回送残料匣')}</div>
 <small>原批洗净罐先行。两类托盘独占货轨，K01 回程 115 m。签收并洗消后才可复用。</small></section>
 <progress id="flProgress" max="1"></progress><div id="flStatus"></div>
 <div class="flRow">${btn('flStop','关断保位')}${btn('flCheck','复验')}${btn('flGo','人工复通')}</div>
 <div id="flTrainer"><div class="flRow">${btn('flLeak','模拟检漏报警')}${btn('flBlock','断流')}${btn('flClear','排障')}</div></div>
 <div id="flHistory"></div>
 <details><summary>批次与验收记录</summary><small id="flReceipts"></small></details>
 <details><summary>现场路线 · 到岗按 U</summary><div id="flRoutes" class="flRow">${routeNames.map((n,i)=>btn('flWalk'+i,n)).join('')}</div></details>
 </aside>
 <div id="flFeet"><div id="flTips">拖动旋转　·　滚轮缩放　·　双击复位　·　F2 隐藏界面</div>
 <div id="flTabs">${Object.entries(views).map(([k,v])=>btn('flV'+k,v[0])).join('')}</div></div>`
 let scene,rig,rack,cam,orbit,ring,mode='joint',notice='',confirm='',prior='',stamp=-1
 const local=()=>{
  if(!inside())return ''
  const p=position()
  return workPoints.find(k=>{const n=guide.current().nodes.get(k);return n&&n.plane===p.plane&&Math.hypot(n.x-p.x,n.z-p.z)<1.16})||''
 }
 function init(){
  scene=new T.Scene()
  cam=new T.PerspectiveCamera(28,1,.04,1500)
  orbit=new OrbitControls(cam,$('flStage'));orbit.enableDamping=true
  scene.add(new T.HemisphereLight(0xe3efff,0x788bad,1.56))
  for(const [x,y,z,i] of [[.5,.7,-1,2.6],[.25,.39,.78,2.1]]){
   const l=new T.DirectionalLight(0xfff6e9,i);l.position.set(x,y,z);scene.add(l)
  }
  rig=buildFlow(scene,true);rack=buildRack(scene)
  ring=group(scene,431)
  for(const x of [-4,4])hoop(ring,C.steel,x,100,1.2)
  hoop(ring,C.navy,0,100,4)
  for(let i=0;i<8;i++){
   const spoke=group(ring);spoke.rotation.x=i*Math.PI/4
   box(spoke,C.steel,0,53,0,3.4,89,1.5)
   box(spoke,C.edge,0,100,0,8.5,8,12)
   box(spoke,C.orange,0,104,0,8.5,.8,4)
  }
  pack(ring)
  $('flStage').ondblclick=()=>fit()
 }
 function fit(){
  const [title,at,dir,span,lead]=views[mode],small=innerWidth<=700
  const open=!$('flPanel').hidden&&!desk.classList.contains('flClean')
  const right=open&&!small?innerWidth-$('flPanel').getBoundingClientRect().left:0
  const bottom=open&&small?innerHeight*.49:0
  const width=innerWidth-right,height=innerHeight-bottom
  cam.aspect=innerWidth/innerHeight
  cam.setViewOffset(innerWidth,innerHeight,right/2,bottom/2,innerWidth,innerHeight)
  orbit.target.set(...at)
  cam.position.copy(orbit.target).addScaledVector(V(...dir).normalize(),span*innerHeight/Math.min(width,height)*2.2)
  orbit.minDistance=.5;orbit.maxDistance=1200;orbit.update()
  $('flTitle').textContent='波塞冬　/　'+title;$('flLead').textContent=lead
  rack.g.visible=mode==='cargo';ring.visible=mode==='ring';rig.root.visible=mode!=='cargo'
  for(const k of Object.keys(views))$('flV'+k).setAttribute('aria-pressed',k===mode)
  $('flWet').hidden=!['lab','path'].includes(mode)
  $('flBack').hidden=mode!=='cargo'
  $('flRotor').hidden=!['joint','ring','end'].includes(mode)
  prior=innerWidth+'x'+innerHeight;stamp=-1
 }
 function show(on,k='joint'){
  release();desk.hidden=!on;guide.stop();document.body.classList.toggle('flOn',on)
  desk.classList.remove('flClean');notice=confirm=''
  if(on){if(!scene)init();mode=k;fold(false);draw(0)}
  wake()
 }
 function fold(hide){
  $('flPanel').hidden=hide;desk.classList.toggle('collapsed',hide)
  $('flFold').textContent=hide?'控制台':'收起控制台'
  fit()
 }
 const close=()=>show(false)
 const act=(fn)=>{notice=confirm='';fn();stamp=-1;wake()}
 function use(demo,seed=false){
  const fresh=!orders.training.state.flow&&!orders.training.rows().some(r=>r.sent)
  if(!orders.use(demo,demo&&(seed||fresh)?'flow':false))notice='当前工单未结束，不能切换库存'
 }
 const run=(k,fn)=>{
  if(!orders.state.demo&&confirm!==k){confirm=k;notice='将操作实采库存，再按一次确认';return}
  act(fn)
 }
 $('flDemo').onclick=()=>act(()=>use(!orders.state.demo))
 $('flSeed').onclick=()=>{
  if(confirm!=='seed'){confirm='seed';notice='再次点击仅清空本次演练';return}
  act(()=>use(true,true))
 }
 for(const k of ['Proof','Lab','Service','Can','Residue','Grey'])$('fl'+k).onclick=()=>run(k,()=>plant.start(k.toLowerCase()))
 $('flClean').onclick=()=>run('Clean',()=>{if(!orders.bridge())notice='需有 W05 余水、空闲工蚁和已放行的接口'})
 $('flStop').onclick=()=>act(()=>plant.hold())
 $('flCheck').onclick=()=>act(()=>plant.checkAgain())
 $('flGo').onclick=()=>act(()=>plant.resume())
 for(const [id,f] of [['Leak','leak'],['Block','block'],['Clear','']])$('fl'+id).onclick=()=>act(()=>plant.inject(f))
 $('flExit').onclick=close;$('flReset').onclick=()=>fit()
 $('flFold').onclick=()=>fold(!$('flPanel').hidden)
 for(const k of Object.keys(views))$('flV'+k).onclick=()=>{mode=k;notice=confirm='';fit()}
 workPoints.forEach((id,i)=>$('flWalk'+i).onclick=()=>{close();chooseRoute(id);if(!guide.walking&&!guide.view()?.arrived&&!guide.view()?.block)guide.toggle()})
 $('flowFit').onclick=$('flowChart').onclick=()=>show(true)
 window.addEventListener('keydown',e=>{
  if(desk.hidden)return
  e.stopImmediatePropagation()
  if(e.code==='F2'){e.preventDefault();desk.classList.toggle('flClean');fit()}
  if(e.code==='Escape'){
   if(desk.classList.contains('flClean')){desk.classList.remove('flClean');fit()}
   else if(!$('flPanel').hidden)fold(true)
   else close()
  }
 },true)
 function draw(now){
  if(desk.hidden)return
  if(prior!==innerWidth+'x'+innerHeight)fit()
  const q=plant.snapshot(),{f,j,k,m,phase,book:b}=q
  rig.update(q);rack.update(q);ring.rotation.x=q.a
  orbit.update();renderer.render(scene,cam)
  if(stamp>=0&&now-stamp<100)return
  stamp=now
  $('flSource').textContent=q.demo?'演练库存　/　独立':'实采库存　/　本机'
  $('flMode').textContent=q.demo?'仅本页有效，离岗后继续运行':'领用、签收及断点随库存保存'
  $('flDemo').textContent=q.demo?'返回实采':'进入演练'
  $('flTrainer').hidden=$('flSeed').hidden=!q.demo
  const blocked=!!j||q.test!==null
  for(const n of ['Proof','Lab','Service','Can','Residue','Grey'])$('fl'+n).disabled=blocked
  $('flGo').disabled=!q.ready
  $('flCheck').disabled=!!q.alarm||q.test!==null||q.ready||!q.gate&&!j?.hold
  $('flClear').disabled=!q.alarm
  $('flClean').disabled=!!q.link||orders.crossing()
  $('flState').classList.toggle('warn',!!(q.gate||j?.hold))
  $('flState').textContent=(q.gate?holdNames[q.gate]+' · 双路关闭':q.link?holdNames[q.link]:'双环分隔 · 检漏正常')+'　'+((q.a*180/Math.PI%360+360)%360).toFixed(1)+'°'
  const wet=!$('flWet').hidden,back=!$('flBack').hidden
  $('flCurrent').textContent=wet?'M01 分管　/　'+(f.proofs?'试压通过':'待试压'):back?'W05　/　独占回程':'旋转接头　/　独立计量'
  const state=orders.state,r=canBook(q.rows,f)
  $('flMeters').textContent=wet?`M01 可领 ${b.free} kg　·　封存 ${b.stored/1000} kg\n冲洗余量 ${b.rinse/1000} kg　·　余容 ${b.receiver/1000} kg\n留样 ${b.sample} g　·　收残 ${b.tail} g`:
   back?`洗净待送 ${q.cans.length} 罐　·　残料 ${q.bales.length} 匣\n已签收 ${f.moves.length} 盘　·　复用 ${r.used.size} 罐\n待灌装 ${r.ready.length} 罐　·　隔离 ${f.moves.filter(x=>x.kind==='residue').length} kg`:
   `W05 余水 ${q.rows.filter(x=>x.lane===-1).reduce((a,x)=>a+15-(x.sent||[]).reduce((a,b)=>a+b,0),0)} kg　·　M01 ${state.books[1].clean} kg\nE02 回液 ${state.books[0].grey} kg　·　待验 ${f.grey.length*3} / 24 kg\n${orders.crossing()?state.pose.phase:'净水与废水分腔　·　密封半径 7.15 m'}`
  $('flProgress').value=q.progress||state.pose?.progress||0
  $('flStatus').textContent=(names[k]||'分流台')+' · '+phase+(m.pressure?'　'+Math.round(m.pressure)+' kPa':m.distance?'　'+m.distance.toFixed(1)+' m':m.pending!=null?'　'+m.pending+' g':'')
  $('flHistory').textContent=notice||q.events[0]||''
  $('flReceipts').textContent=[...f.lab.map(a=>'M01-'+a.first+'　'+a.kg+' kg'),...f.grey.map(n=>'E02-'+n+'　3 kg 待验'),...f.moves.map((a,i)=>(a.kind==='can'?'C':'R')+'-'+(i+1)+'　'+a.id+' 已签收')].join('　·　')||'暂无新签收'
 }
 return {draw,local,show,use,open:()=>!desk.hidden}
}
