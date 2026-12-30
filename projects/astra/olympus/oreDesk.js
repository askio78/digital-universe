import {version} from './release.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {T,C,V,group,box,pack,title} from './flowKit.js'
import {buildRack} from './flowRig.js'
import {buildOre,buildOreTray} from './oreRig.js'
import {terminals} from './oreSpec.js'
import {kg,sample} from './oreLedger.js'
import {labels,transit} from './oreCycle.js'
import {cargoCell,finish} from './cargoCell.js'
import {origin} from './keel.js'
const $=id=>document.getElementById(id)
const views={
 cell:['下接双腔',[323.28,-10.64,3.1],[.32,.205,1],6.1,'回送座向下交接　/　左腔复秤 · 右腔隔离 · 正面留出 850 mm 抽换带'],
 load:['来料',[-.26,.66,-.72],[.21,.51,1],4.6,'EX-01 → 密封转接匣 → C01　/　先落座，再松锁'],
 qc:['检疫',[0,.74,-2.5],[.67,.74,1],4.4,'Q01　/　先核封签与成分 · 水冰走 A 线，矿料走 B 线，异常隔离'],
 mill:['压制',[1.72,.65,-5.28],[-.37,.59,-1],5.9,'B 线　/　破碎压制 · 精矿与矿尾分盘 · 空箱单独返回'],
 keel:['K01',[3.05,.39,0],[1,.55,.32],6.1,'龙骨干线　/　115 m · 3 秒加速 · 12 秒巡航 · 3 秒制动'],
 rack:['S04 后抽',[2.18,.53,111.05],[-.52,.5,-1],8.7,'R02 展开视图　/　矿架与残料架分趟后抽，巡检侧保持畅通'],
 weigh:['复秤',[322.6,-11.41,3.15],[.11,.1,1],3.72,'D–01　/　核对原批 · 精矿留样，尾料封存'],
 filter:['拆芯',[324.18,-11.41,3.15],[-.11,.1,1],3.72,'D–02　/　W06 首枚 E02 样件 · 滤壳待验，芯体封存，截留物单列']
}
const css=`
body.dmOn > :not(#view):not(#dmDesk){visibility:hidden!important}
body.dmOn #view{display:block!important;opacity:1!important;visibility:visible!important;background:radial-gradient(ellipse at 35% 48%,#213645 0,#081827 49%,#030a12 96%)}
#dmDesk{position:fixed;inset:0;z-index:900;color:#edf7ff;font:14px/1.55 system-ui,sans-serif;--fw:341px;pointer-events:auto;text-align:left}
#dmDesk *{box-sizing:border-box}
#dmStage{position:absolute;inset:0;cursor:grab}
#dmStage:active{cursor:grabbing}
#dmDesk button{font:inherit;font-size:13px;min-height:34px;padding:6px 11px;line-height:1.36;cursor:pointer;background:#14283cdb;border:1px solid #86adcc4a;border-radius:7px;color:#e0edf9;white-space:normal}
#dmDesk button:hover,#dmDesk [aria-pressed=true]{background:#204a63;color:#a8f0ff;border-color:#69c3eb}
#dmDesk button.primary{color:#172130;background:#ffbd65;border-color:#ffb986;font-weight:700}
#dmDesk button:disabled{opacity:.43;cursor:default}
#dmDesk .small{color:#f1c078;font:12px/1.6 ui-monospace,monospace;letter-spacing:1.8px}
#dmHead{position:absolute;top:25px;left:var(--g);max-width:calc(100vw - 410px);pointer-events:none}
#dmHead h2{font-size:clamp(22px,2vw,33px);font-weight:500;letter-spacing:1px;margin:5px 0}
#dmLead{font-size:13px;color:#bad0e3}
#dmState{display:inline-block;border-left:3px solid #61e4c3;padding:4px 11px;margin:12px 0;color:#98f3d7;background:#081724da}
#dmState.warn{border-color:#ff9166;color:#ffb790}
#dmBar{position:absolute;right:24px;top:22px;display:flex;gap:7px;align-items:center}
#dmPanel{position:absolute;right:24px;top:74px;bottom:27px;max-height:max-content;width:var(--fw);background:#081623f2;border:1px solid #95c6e149;box-shadow:0 6px 40px #0004;border-radius:15px;padding:17px;overflow:auto;scrollbar-width:thin}
#dmPanel h3{margin:12px 0 7px;font-size:15px;font-weight:600}
#dmPanel small,#dmTips{display:block;font:12px/1.6 system-ui,sans-serif;color:#a9c0d5;margin:6px 0}
#dmPanel .dmRow{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
#dmPanel .dmRow button{flex:auto}
#dmSource{font-size:15px;font-weight:600;color:#8ae5ec}
#dmMeters,#dmStatus,#dmHistory{white-space:pre-line;font-variant-numeric:tabular-nums}
#dmMeters{padding:11px 0;border-block:1px solid #92bcd52b;color:#cce0ef;line-height:1.88}
#dmStatus{font-size:13px;color:#8ef0cc;min-height:21px}
#dmHistory{color:#ffbf92;font-size:13px;overflow-wrap:anywhere}
#dmPanel progress{width:100%;display:block;accent-color:#6ee7d1;height:8px;margin:12px 0}
#dmFeet{position:absolute;left:var(--g);bottom:27px;max-width:calc(100vw - 422px)}
#dmTabs{display:flex;flex-wrap:wrap;gap:6px}
#dmFeet #dmTips{margin:0 0 9px}
#dmDesk summary{cursor:pointer;color:#c1dcf4;padding:6px 0}
#dmDesk details{margin-top:10px;border-top:1px solid #92bcd52b}
#dmDesk.dmClean>:not(#dmStage){display:none}
@media(max-width:940px){
 #dmDesk{--fw:310px}
 #dmPanel,#dmBar{right:12px}
 #dmHead{left:16px;top:16px;max-width:calc(100% - 340px)}
 #dmFeet{left:16px;max-width:calc(100vw - 350px)}
}
@media(max-width:700px){
 #dmBar{top:12px}#dmBar button{padding:5px 8px;min-height:30px}
 #dmHead{max-width:96%;top:53px;left:12px}
 #dmHead h2{font-size:18px;margin:0}
 #dmHead .small,#dmLead,#dmFeet #dmTips{display:none}
 #dmState{margin-top:5px;font-size:12px}
 #dmPanel{top:54%;width:auto;left:10px;right:10px;bottom:8px;padding:12px;max-height:none}
 #dmFeet{bottom:48%;left:8px;right:8px;max-width:none}
 #dmTabs{flex-wrap:nowrap;overflow:auto}
 #dmTabs button{white-space:nowrap;font-size:12px;padding:4px 7px}
 #dmDesk.collapsed #dmFeet{bottom:12px}
}
`
const btn=(id,t,primary=false)=>`<button id="${id}" class="${primary?'primary':''}">${t}</button>`
export function oreDesk({plant,renderer,position,inside,guide,wake,release,chooseRoute}){
 const style=document.createElement('style');style.textContent=css;document.head.append(style)
 const desk=document.createElement('section')
 desk.id='dmDesk';desk.hidden=true;document.body.append(desk)
 desk.innerHTML=`<div id="dmStage"></div>
 <div id="dmHead"><div class="small">OLYMPUS–01　 /　 DEMETER　　 V${version}</div>
 <h2 id="dmTitle"></h2><div id="dmLead"></div><div id="dmState"></div></div>
 <div id="dmBar">${btn('dmFit','取景复位')}${btn('dmFold','收起控制台')}${btn('dmExit','返回母舰')}</div>
 <aside id="dmPanel">
 <div id="dmSource"></div><small id="dmMode"></small>
 <div class="dmRow">${btn('dmDemo','切换演练')}${btn('dmReset','重置演练')}${btn('dmSeed','从双位演练')}</div>
 <div id="dmMeters"></div>
 <h3 id="dmCurrent"></h3>
 <div class="dmRow">${btn('dmRun','启动单批',true)}${btn('dmSingle','仅接箱')}${btn('dmFilter','拆解滤芯')}</div>
 <small id="dmGuide"></small>
 <progress id="dmProgress" max="1"></progress><div id="dmStatus"></div>
 <div class="dmRow">${btn('dmStop','关断保位')}${btn('dmCheck','复验 8 s')}${btn('dmGo','人工复通')}</div>
 <div id="dmHistory" role="status"></div>
 <details id="dmTrainer"><summary>故障演练</summary><div class="dmRow">
 ${['密封异常','称量差','末端满','断电','失步','排障'].map((v,i)=>btn('dmFault'+i,v)).join('')}</div></details>
 <details><summary>称量与回执</summary><small id="dmRecord" style="white-space:pre-line;overflow-wrap:anywhere"></small></details>
 <details><summary>现场路线 · 到岗按 Shift + U</summary>
 <div class="dmRow">${terminals.map((v,i)=>btn('dmWalk'+i,v)).join('')}</div></details></aside>
 <div id="dmFeet"><div id="dmTips">拖动旋转　·　滚轮缩放　·　双击复位　·　F2 隐藏界面</div>
 <div id="dmTabs">${btn('dmAuto','跟随')}${Object.entries(views).map(([k,v])=>btn('dmV'+k,v[0])).join('')}</div></div>`
 let scene,rig,rack,stock,stage,model,cam,orbit,mode='cell',notice='',confirm='',prior='',stamp=-1,auto=false
 const local=()=>{
  if(!inside())return ''
  const p=position(),nodes=guide.current().nodes
  return terminals.find(k=>{const n=nodes.get(k);return n&&n.plane===p.plane&&Math.hypot(n.x-p.x,n.z-p.z)<1.16})||''
 }
 function init(){
  scene=new T.Scene();cam=new T.PerspectiveCamera(28,1,.04,1500);cam.layers.enable(8)
  orbit=new OrbitControls(cam,$('dmStage'));orbit.enableDamping=true
  scene.add(new T.HemisphereLight(0xe3efff,0x7891a9,1.64))
  for(const [x,y,z,i] of [[.5,.7,-1,2.62],[.25,.39,.78,2.12],[-1,.3,.52,1.17]]){
   const l=new T.DirectionalLight(0xfff6ed,i);l.position.set(x,y,z);scene.add(l)
  }
  rig=buildOre(scene,true)
  stage=group(scene);rack=buildRack(stage);stock=buildOreTray(stage,true)
  const frame=group(stage)
  for(const x of [.15,1.875,3.6]){
   for(const z of [109.59,110.38])box(frame,C.steel,x,-.19,z,.08,3.02,.078)
   for(let i=0;i<5;i++)box(frame,C.navy,x,.88-i*.616,109.985,.09,.056,.82)
  }
  for(let i=0;i<5;i++){
   const y=.88-i*.616
   box(frame,C.edge,1.875,y,109.985,3.45,.047,.82)
   for(const x of [1.02,2.73])box(frame,i<2&&x<1.8?C.drain:x>2&&i>1?C.lab:C.clean,x,y,109.56,1.49,.028,.018,true)
  }
  title(frame,'S04    /    R02     •     DEMETER',[1.875,1.12,109.53],3.14,.29,'#152736','#f8cc83',[0,Math.PI,0])
  pack(frame)
  $('dmStage').ondblclick=()=>fit()
 }
 function fit(){
  const [title,at,dir,span,lead]=views[mode],small=innerWidth<=700
  const open=!$('dmPanel').hidden&&!desk.classList.contains('dmClean')
  const right=open&&!small?innerWidth-$('dmPanel').getBoundingClientRect().left:0
  const bottom=open&&small?innerHeight*.49:0
  const width=innerWidth-right,height=innerHeight-bottom
  cam.aspect=innerWidth/innerHeight
  cam.setViewOffset(innerWidth,innerHeight,right/2,bottom/2,innerWidth,innerHeight)
  orbit.target.set(...at)
  cam.position.copy(orbit.target).addScaledVector(V(...dir).normalize(),span*innerHeight/Math.min(width,height)*2.28)
  orbit.minDistance=.48;orbit.maxDistance=170;orbit.update()
  $('dmTitle').textContent='得墨忒耳　/　'+title;$('dmLead').textContent=lead
  stage.visible=mode==='rack';rig.root.visible=['cell','weigh','filter'].includes(mode)
  if(!stage.visible&&!rig.root.visible&&!model){model=cargoCell();scene.add(model.root)}
  if(model){
   model.root.visible=!stage.visible&&!rig.root.visible
   if(model.root.visible&&!cam.layers.test(model.root.layers))throw Error('物流相机缺少实装图层')
  }
  for(const k of Object.keys(views))$('dmV'+k).setAttribute('aria-pressed',k===mode)
  $('dmAuto').setAttribute('aria-pressed',auto)
  prior=innerWidth+'x'+innerHeight;stamp=-1
 }
 function show(on,k='cell'){
  release();desk.hidden=!on;guide.stop();document.body.classList.toggle('dmOn',on)
  desk.classList.remove('dmClean');notice=confirm='';auto=false
  if(on){if(!scene)init();mode=k;fold(false);draw(0)}
  wake()
 }
 function fold(hide){
  $('dmPanel').hidden=hide;desk.classList.toggle('collapsed',hide)
  $('dmFold').textContent=hide?'控制台':'收起控制台';fit()
 }
 const close=()=>show(false)
 const act=fn=>{notice=confirm='';fn();stamp=-1;wake()}
 const run=(k,fn)=>{
  if(!plant.snapshot().demo&&confirm!==k){confirm=k;notice='将操作实采库存，再按一次确认';return}
  act(fn)
 }
 $('dmDemo').onclick=()=>act(()=>plant.use(!plant.snapshot().demo))
 $('dmReset').onclick=()=>act(()=>{plant.use(true,true);auto=false;mode='cell';fit()})
 $('dmSeed').onclick=()=>act(()=>{if(plant.prime()){auto=false;mode='rack';fit()}})
 for(const [id,all] of [['Run',true],['Single',false],['Filter',false]]){
  $('dm'+id).onclick=()=>run(id,()=>{
   if(plant.start(id==='Filter'?'filter':plant.snapshot().next,all)){auto=true;fit()}
  })
 }
 $('dmStop').onclick=()=>act(()=>plant.hold())
 $('dmCheck').onclick=()=>act(()=>plant.verify())
 $('dmGo').onclick=()=>act(()=>plant.resume())
 ;['seal','weigh','block','power','spin',''].forEach((id,i)=>$('dmFault'+i).onclick=()=>act(()=>plant.inject(id)))
 $('dmExit').onclick=close;$('dmFit').onclick=fit
 $('dmFold').onclick=()=>fold(!$('dmPanel').hidden)
 $('dmAuto').onclick=()=>{auto=!auto;fit()}
 for(const k of Object.keys(views))$('dmV'+k).onclick=()=>{mode=k;auto=false;notice=confirm='';fit()}
 terminals.forEach((id,i)=>$('dmWalk'+i).onclick=()=>{close();chooseRoute(id);if(!guide.walking&&!guide.view()?.arrived&&!guide.view()?.block)guide.toggle()})
 $('oreFit').onclick=$('oreChart').onclick=()=>show(true)
 window.addEventListener('keydown',e=>{
  if(desk.hidden)return
  e.stopImmediatePropagation()
  if(e.code==='F2'){e.preventDefault();desk.classList.toggle('dmClean');fit()}
  if(e.code==='Escape'){
   if(desk.classList.contains('dmClean')){desk.classList.remove('dmClean');fit()}
   else if(!$('dmPanel').hidden)fold(true)
   else close()
  }
 },true)
 function follow(q){
  if(q.k==='filter')return 'filter'
  if(transit(q.k))return q.t<19?'rack':q.t<69?'cell':'weigh'
  if(q.k==='accept')return q.m.v<finish?'load':q.m.q<14?'qc':q.m.q<55?'mill':q.m.q<79?'keel':'rack'
  return q.flight?'load':q.o?.tail?'cell':q.o?.stock?'rack':mode
 }
 function draw(now){
  if(desk.hidden)return
  const q=plant.snapshot(),{m,o,j,k,phase,slot,weight:w}=q
  if(auto&&follow(q)!==mode){mode=follow(q);fit()}
  if(prior!==innerWidth+'x'+innerHeight)fit()
  if(rig.root.visible)rig.update(q)
  if(stage.visible){stock.update(q);rack.update(null,q)}
  if(model?.root.visible){
   const active=k==='accept',v=active?Math.max(0,Math.min(finish,m.v)):0
   model.pose(v,active?Math.max(0,m.q):0,q.box||sample('ORE-EMPTY'),'shelve',[],'',0,'',q.rows)
   model.root.position.z=mode==='keel'?(active?m.car.distance:0)-origin:0
   const list={load:['标准货箱','交接区甲板','固定卸货臂','MYR'],qc:['标准货箱','Q01','MYR','隔离处理'],mill:['双线加工','出料交接','标准货箱'],keel:['K01','双线加工','出料交接']}[mode]
   for(const child of model.root.children)child.visible=list.some(n=>child.name.includes(n))&&(!child.name.includes('标准货箱')||active&&m.v>=0&&m.q<15)
  }
  orbit.update();renderer.render(scene,cam)
  if(stamp>=0&&now-stamp<100)return
  stamp=now
  const stop=!!j?.hold,busy=!!j||q.flight,far=slot&&slot.sector!==4
  $('dmSource').textContent=(q.demo?'隔离演练':'实采库存')+'　/　'+(local()||'远程观察')
  $('dmMode').textContent=q.demo?'演练仅驻留内存，重置不影响实采。':'单批上限 1 箱。实采操作须再按一次确认。'
  $('dmDemo').textContent=q.demo?'返回实采':'切换演练'
  $('dmDemo').disabled=busy
  for(const id of ['Trainer','Reset','Seed'])$('dm'+id).hidden=!q.demo
  $('dmSeed').disabled=busy
  $('dmState').classList.toggle('warn',stop)
  $('dmState').textContent=(q.demo?'演练':'实采')+'　·　'+phase
  const adr=slot?'S0'+slot.sector+'　M'+String(slot.m+1).padStart(2,'0')+'　R'+String(slot.r+1).padStart(2,'0'):'等待成对预约'
  $('dmMeters').textContent=`${adr}　·　${o?.stock?'已签收':'未入库'}
净载 ${q.box?'16.0':'—'} kg　·　损耗 ${w?kg(w.loss):'—'} kg
精矿 ${w?kg(w.product):'—'} kg　${o?.metal?'已复秤':''}　矿尾 ${w?kg(w.tail):'—'} kg ${o?.tail?'封存':''}
${(q.load*1000).toFixed(0)} kW　·　${q.temperature.toFixed(1)} K　·　${(j?.mj||0).toFixed(1)} MJ`
  $('dmCurrent').textContent=busy?(q.chain?'顺序单批　/　':'单步　/　')+(labels[k]||'EX-01 取样'):o?.tail?'单批验证完成':'单批　/　'+(labels[q.next]||'已结清')
  $('dmRun').disabled=$('dmSingle').disabled=busy||!q.next||!!far&&!!o?.stock
  $('dmRun').textContent=o?.stock?'继续至封存':'启动单批'
  $('dmSingle').textContent=q.next?'仅'+labels[q.next]:'已签收'
  $('dmFilter').disabled=busy||!!o?.filter||!q.filters||!!q.box&&!o?.stock
  $('dmGuide').textContent=stop?'先排障，再复验并人工复通。保留原单，后续工序需另行启动。':far?'该区只入库，暂不开放领用。':o?.tail?'精矿留样，尾料隔离。未计入制造库存。':q.flight?'EX-01 自主采样，返航后接箱。可返回母舰。':'接箱入库 → 精矿复秤 → 矿尾封存。可离岗。'
  $('dmStatus').textContent=(j?q.t.toFixed(1)+' s　·　':'')+(o?.filter?'D–02 壳芯分存':q.filters?'E02 专匣可领':'D–02 等待 W06 的 E02 样件')
  $('dmProgress').value=q.progress
  $('dmStop').disabled=!j||stop
  $('dmCheck').disabled=!stop||q.test!==null||q.ready
  $('dmGo').disabled=!q.ready
  $('dmHistory').textContent=notice||q.notes[0]||''
  $('dmRecord').textContent=[q.box?.id,q.box&&'毛重 20.0 kg · 皮重 4.0 kg · B 线',o?.stock,o?.metal?.id,o?.tail?.id,o?.filter?.id,o?.filter?.witness,...q.notes].filter(Boolean).join('\n')||'无在途工单'
 }
 return {draw,show,local,open:()=>!desk.hidden}
}
