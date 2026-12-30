import {version} from './release.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {make} from './parts/crew/rooms.js'
import {roster,palette,shifts} from './gaiaSpec.js'
import {batches,clothes,displayTime} from './gaiaCrew.js'
import {tasks} from './gaiaAnts.js'
import {shortLabels} from './gaiaHome.js'
import {crewScenario,rescue} from './escape.js'
import {pathsTo} from './pathfinder.js'
const pages={
 crew:['舰员','三班值守','crew',['甲班 00–08','乙班 08–16','丙班 16–24']],
 work:['交接','原批核签','work',['清洁侧','夹具特写','异常扣留']],
 life:['日常','前环会面','life',['餐厅','近看问候','球轮回稳']],
 alert:['避让','担架优先','alert',['正常退避','走道卡停','回执丢失']],
 fleet:['机务','工蚁协作','fleet',['五种底盘','双足操作','四足越障','舱外推进']],
 station:['补能','驻车与换装','station',['退避座','底盘更换','失电保护']],
 joint:['撤离','双井救援','joint',['两处出口','喉口转弯','断桥待援']],
 home:['试住','分批入住','map',['前环保障']]}
const css=`
body.gaiaOn > :not(#view):not(#gaiaDesk){visibility:hidden!important}
body.gaiaOn #view{display:block!important;opacity:1!important;visibility:visible!important;background:radial-gradient(ellipse at 36% 48%,#213d51 0,#0d2133 44%,#040e18 87%)}
#gaiaDesk{position:fixed;inset:0;z-index:1010;color:#edf5fb;font:14px/1.54 system-ui,sans-serif;--gSide:342px;--gLine:1px solid #375364;text-align:left;pointer-events:auto}
#gaiaDesk *{box-sizing:border-box}
#ggStage{position:absolute;inset:0 var(--gSide) 0 0;touch-action:none;cursor:grab}
#gaiaDesk button{pointer-events:auto;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;font:500 13px/1.33 system-ui;letter-spacing:0;border:1px solid #365366;background:#142a3a;color:#c7dcea;border-radius:6px;padding:8px 11px;min-height:34px;margin:0;width:auto;box-shadow:none}
#gaiaDesk button:hover,#gaiaDesk button.pick{color:#acffe7;background:#114446;border-color:#4eb9a3}
#gaiaDesk button.go{background:#80ecd2;color:#06202a;border-color:#99f4dc;font-weight:700}
#gaiaDesk button.warn{color:#ffbd97;border-color:#795444}
#gaiaDesk button:disabled{opacity:.47;cursor:default}
#ggPanel{position:absolute;right:0;top:0;bottom:0;width:var(--gSide);padding:21px 20px 36px;background:#071523f5;border-left:var(--gLine);overflow:auto;scrollbar-width:thin;scrollbar-color:#416476 transparent}
#ggTop,#ggFoot{position:absolute;left:24px;right:calc(var(--gSide) + 22px);pointer-events:none}
#ggTop{top:20px}#ggFoot{bottom:20px}
#ggTop>div:first-child,#ggPanel>div:first-child,.ggLine{display:flex;align-items:center;justify-content:space-between;gap:6px}
#ggTop h2{font:600 26px/1.2 system-ui;letter-spacing:2px;color:#f0f7fb;margin:7px 0 15px}
#gaiaDesk small{font:600 11px/1.45 ui-monospace,monospace;letter-spacing:1.35px;color:#ffb476}
#ggPanel h3{font-size:19px;margin:15px 0 9px;color:#edf5fb}
#ggPanel h4{margin:17px 0 9px;border-top:var(--gLine);padding-top:13px;color:#e1f5ff;font-size:14px}
#ggPanel p,#ggFoot p{color:#a9becd;font:13px/1.65 system-ui;margin:6px 0 12px}
#ggPanel b,#ggFoot b{color:#86ecd5;font-weight:600}
#ggMsg{color:#ffbc87;font-size:13px;line-height:1.6;margin-top:10px}
#ggNav,#ggModes,.ggButtons{display:flex;flex-wrap:wrap;gap:5px}
#gaiaDesk #ggNav button{padding:7px 12px;background:#0e2030be}
#gaiaDesk #ggNav button.pick{border-color:#fbb078;color:#ffbb80;background:#412f28}
#ggFoot>div:first-child{background:#0b1d2ce0;border:var(--gLine);padding:12px 15px;border-radius:8px;max-width:670px;margin-bottom:9px}
#ggFoot p{margin:3px 0 0}
.ggCrew{border-top:var(--gLine);padding:11px 0 8px}
#ggPanel .ggCrew button{padding:5px 8px;font-size:12px;min-height:28px}
#ggPanel .ggCrew strong{font-size:15px}#ggPanel .ggCrew p{margin:4px 0}
#ggPanel .ggKv{font-size:13px;padding:5px 0;display:flex;justify-content:space-between;gap:8px;color:#b3c8d7}
.ggKv span{text-align:right;color:#effaff;font-variant-numeric:tabular-nums}
#ggPanel progress{width:100%;accent-color:#7be5c9;height:7px}
#ggClock{font:600 15px/1.4 ui-monospace,monospace;color:#97f4de}
#ggStage:active{cursor:grabbing}
#gaiaDesk.clean :is(#ggPanel,#ggTop,#ggFoot){display:none}
#gaiaDesk.clean #ggStage{inset:0}
@media(max-width:1040px){#gaiaDesk{--gSide:308px}#ggTop,#ggFoot{left:13px;right:calc(var(--gSide) + 13px)}#gaiaDesk #ggNav button{padding:6px 8px}}
@media(max-width:780px){#gaiaDesk{--gSide:0px}#ggPanel{top:55%;bottom:0;width:100%;padding:12px 18px;border-top:var(--gLine)}#ggStage{bottom:45%}#ggTop{top:8px}#ggTop h2{font-size:17px;margin:0 0 5px}#ggFoot{bottom:46%}#ggFoot>div:first-child,#ggTop small{display:none}#gaiaDesk #ggNav button,#gaiaDesk #ggModes button{min-height:26px;font-size:12px;padding:5px 7px}#ggNav{gap:3px}}
`
const btn=(action,label,mode='')=>'<button data-gg="'+action+'" class="'+mode+'">'+label+'</button>'
const row=(a,b)=>'<div class="ggKv">'+a+'<span>'+b+'</span></div>'
const group=a=>'<div class="ggButtons">'+a.join('')+'</div>'
const walk=(id,label)=>btn('walk/'+id,label+' ↗')
const $=id=>document.getElementById('gg'+id)
export function gaiaDesk({renderer,watch,home,crew,fleet,escape,guide,chooseRoute,release,wake,dc,position,inside}){
 const style=document.createElement('style');style.textContent=css;document.head.append(style)
 const host=document.createElement('div');host.id='gaiaDesk';host.hidden=true
 host.innerHTML=`<div id="ggStage"></div><div id="ggTop"><div><div><small>OLYMPUS–01　 /　 GAIA　　 V${version}</small><h2 id="ggTitle"></h2></div>
 <div class="ggButtons">${btn('reset','复位')}${btn('close','返回母舰 ×')}</div></div><div id="ggNav"></div></div>
 <div id="ggFoot"><div><div id="ggState"></div><p id="ggTip"></p></div><div id="ggModes"></div></div>
 <div id="ggPanel"><div><small id="ggCode"></small><span id="ggClock"></span></div><div id="ggData"></div><div id="ggMsg" aria-live="polite"></div></div>`
 document.body.append(host)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.05,4500)
 for(const id of [7,8,13,25,27])camera.layers.enable(id)
 const orbit=new OrbitControls(camera,$('Stage'));orbit.minZoom=.25;orbit.maxZoom=20;orbit.rotateSpeed=.72
 scene.add(new T.HemisphereLight(0xe8f4ff,0xadbdde,1.52))
 for(const [color,power,vec] of [[0xfff0d9,2.17,[4,7,3]],[0x87d6ff,1.56,[-5,1,-3]],[0xa7c6f2,.68,[1,-4,2]]]){
  const l=new T.DirectionalLight(color,power);l.position.set(...vec);scene.add(l)
 }
 const cache=new Map(),state=home.s,q=fleet.s,pass=escape.state
 let id='crew',mode=0,focus,part,stamp=-1000,extra=false,edit=false
 const info=t=>{$('Msg').textContent=t;stamp=-1000}
 const kind=()=>id==='fleet'?['','keys','steps','jet'][mode]:id==='station'&&mode===1?'swap':tasks[id]?id:''
 const open=()=>!host.hidden
 const bounds=()=>{
  if(!focus)return
  const rect=$('Stage').getBoundingClientRect(),w=rect.width,h=rect.height
  const v=Math.max(focus.height*h/Math.max(h*.47,h-(w<780?162:267)),focus.width*h/(w*.9))
  camera.top=v/2;camera.bottom=-v/2;camera.right=v*w/(2*h);camera.left=-camera.right;camera.updateProjectionMatrix()
 }
 function reset(){
  orbit.target.set(...focus.target)
  camera.up.set(0,1,0)
  camera.position.copy(orbit.target).addScaledVector(new T.Vector3(...focus.eye).normalize(),Math.max(200,focus.width*2))
  camera.zoom=1;orbit.update();bounds()
 }
 function show(key=id,i=0){
  if(!pages[key])key='crew'
  if(host.hidden){release();guide.stop();host.hidden=false;document.body.classList.add('gaiaOn')}
  if(key==='alert'&&q.job?.kind==='alert'&&!q.job.done)i=q.job.mode
  id=key;mode=i
  const [,name,model,modes]=pages[id]
  $('Title').textContent='盖亚　/　'+name
  $('Panel').scrollTop=0
  $('Nav').innerHTML=Object.entries(pages).map(([k,v])=>btn('page/'+k,v[0],k===id?'pick':'')).join('')
  $('Modes').innerHTML=modes.map((v,j)=>btn('mode/'+j,v,i===j?'pick':'')).join('')+btn('zone',extra?'隐藏边界':'显示边界')
  if(!cache.has(model))cache.set(model,make(scene,model))
  part=cache.get(model)
  cache.forEach(o=>o.root.visible=o===part)
  focus=part.set({mode:id==='home'?2:i,time:0,extra})
  reset();info('');paint()
 }
 function close(){
  host.hidden=true;host.classList.remove('clean');release();document.body.classList.remove('gaiaOn');wake()
 }
 const duty=i=>{
  const r=roster[i],a=crew.list[i]
  return '<div class="ggCrew"><div class="ggLine"><strong><span style="color:#'+palette[r.dept].toString(16)+'">▍</span>'+r.name+'</strong><small>'+r.id+'</small></div><p>'+r.country+' · '+r.sex+' · '+r.age+' 岁　'+r.room+'<br>'+r.main+' / '+r.alt+'</p>'+
    (a?'<b>'+a.status+' · '+a.id+'</b><p>'+clothes[a.suit]+'　体力 '+Math.round(a.stamina??100)+'　气量 '+Math.floor(a.air??900)+' s</p>':'<p>尚未登舰 · 第 '+(i<7?2:3)+' 批</p>')+
    group([walk(r.post,'工作点'),walk('room'+(i+2),'住舱')])+'</div>'
 }
 function paint(){
  let html='',headline='',tip='',label=kind()
  const a=q.job,active=a?.kind===label,trial=state.trial,st=state.stores
  $('Code').textContent='第 '+(state.batch+1)+' 批　/　'+batches[state.batch]+' 人含舰长'
  $('Clock').textContent=displayTime(state.seconds)
  if(id==='crew'){
   headline='第 '+(mode+1)+' 组　·　'+shifts[mode]+'班 / 四人'
   tip='编制图含未登舰成员。个人所在位置与装备见右侧。'
   html='<h3>'+shifts[mode]+'班 · '+['00–08','08–16','16–24'][mode]+' 时</h3>'+group([btn('page/home','分批入住','go'),btn('page/work','人机交接')])+[0,1,2,3].map(j=>duty(j+4*mode)).join('')
  }else if(id==='joint'){
   const route=pathsTo(guide.current(),'dc1',dc)
   const n=crewScenario.filter(([,k])=>route.costs.has(guide.current().nodes.get(k))).length
   headline='可达 '+n+' / 6 岗　·　'+(pass.call?'待援供氧 '+Math.floor(pass.air)+' s':'DC-01 前集结站')
   tip='路线图为故障推演。先走到 M02 或 O2，再封原门、步行撤离。'
   html='<h3>右舷退路</h3><p>本页操作改变全舰通行状态。封原门时同时封闭两舱间的通道。</p>'+group([walk('M02','前往 M02'),walk('O2','前往 O2')])+
   '<h4>隔离与回收</h4>'+group([btn('jam','封原门',pass.jam&&pass.span?'pick':''),btn('break','再断桥','warn'),btn('normal','人工复通'),btn('manual',pass.manual?'切回电动':'手摇短井')])+
   row('原门',escape.sealed()?'锁闭':'正常')+row('双井与跨廊',pass.span?'可用':'中断')+row('短井',pass.manual?'手摇 / 16 s':'电动 / 6 s')+
   row('待援',6-n+' 岗')+row('六人顺序撤离估算',n===6?Math.ceil(rescue(6))+' s':'中止')+
   '<p>包含护送员和来访者，合计最多六人。共用桥井失效时留守供氧等援。主轴喉口 1.36 m。</p>'+group([walk('dc1','撤至 DC-01'),walk('dc2','后集结站')])
  }else if(id==='home'){
   headline='A01　/　A02　·　16 床，余 '+(16-batches[state.batch])+' 床'
   tip='七日试住按当前供电和回收率推演。批准时重算下批九日库存，不含主燃料续航保证。'
   const n=batches[state.batch]
   html='<h3>生活保障　'+n+' / 13 人</h3><p>舰长和甲班 → 加入乙班前三人 → 埃莱娜及丙班。前两批只开有人监护的工作窗口。</p>'+
    row('水务回收',st.air?'有电 · '+Math.round(state.rate*100)+'%':'已停供 · 暂缓入住')+
    (home.check()?'<p>'+home.check()+'</p>':'')+
    group([btn('trial','运行七日试住','go'),...(n<13?[btn('admit',n===5?'接入第二批':'批准 A02 入住')]:[])])+
    (trial?'<h4>'+(trial.pass?'✓ 七日库存及轮值通过':'暂缓扩编')+' · '+trial.n+' 人</h4><p>'+(trial.pass?'每人 56 小时睡眠，'+trial.relays+' 次协作。另核两日储备。':trial.fail.join(' · '))+'</p>'+trial.days.map((v,j)=>row('D0'+(j+1),v.map(x=>x.toFixed(1)).join(' / '))).join(''):'')+
    '<h4>净水 / 氧 / 干粮 / 固废余容　kg</h4>'+row('当前',[st.water,st.oxygen,st.food,st.capacity].map(x=>x.toFixed(2)).join(' / '))+
    (st.blocked?'<p>当前短缺　'+shortLabels(st)+' · 其余物资继续计量</p>':'')+
    (Object.values(st.shortage).some(x=>x>0)?row('累计缺口 kg',[st.shortage.water,st.shortage.oxygen,st.shortage.food,st.shortage.capacity].map(x=>x.toFixed(3)).join(' / ')):'')+
    row('在途回水',st.delay.reduce((a,b)=>a+b,st.due).toFixed(2)+' kg · 24 h')+row('E02 种植批次','01 · 收成未签收')+
    group([btn('rate','回收率 '+Math.round(state.rate*100)+'%　切换'),btn('export','导出记录'),btn('save','保存交班'),btn('load','读取交班')])+
    '<h4>前环实体路线</h4>'+group([walk('room1','舰长室'),walk('room9','A02'),walk('mess','餐厅'),walk('wash','卫浴'),walk('bayB','侧退座')])
  }else{
   const lane=fleet.lane()
   headline=active?fleet.status():pages[id][3][mode]+'　·　'+(q.job&&!q.job.done?'后台有任务':'待命')
   tip=label?['演练与实岗共用舰时和联锁。','切换视图不中止工单。'].join(''):'固定设备保留。底盘、工位、夹具不作为额外上身。'
   html='<h3>'+(tasks[label]?.[3]||pages[id][1])+'</h3>'
   if(label){
    html+='<p>'+({work:'阿琼核签后取货，交接座 8 s 未核签时停机。Q01 待检不计入库存。',life:'佐藤美咲与球轮短暂会面。警报、低电量与通行请求优先。',alert:'清空 3.60 m 通道并锁止，担架及两位护送员才可通过。',keys:'安娜在台外监护。限双键台。',steps:'奥马尔监护固定梯级。无载人许可。',jet:'卢卡斯隔离监护。推进限舱外试架。',swap:'同一本体换装。演练不变更在册底盘。'})[label]+'</p>'
    html+=group([btn('drill','开始联演','go'),btn('assign','实岗派工'),...(id==='life'?[btn('yield','突发避让','warn')]:[])])
    if(active)html+='<h4>'+a.core+'　/　'+(a.drill?'隔离联演':'实岗模拟')+' #'+a.id+'</h4><b>'+fleet.status()+'</b><progress max="'+a.duration+'" value="'+a.t+'"></progress>'+row('动作时长',a.t.toFixed(1)+' / '+a.duration+' s')+group([
     ...(a.kind==='work'&&!a.approved?[btn('sign','核签放行','go')]:[]),...(!a.done?[btn('confirm',a.held?'复查封签':a.kind==='alert'&&a.mode?'现场回收':'复核恢复')]:[])])
    if(lane)html+=row('空道 / 驻车回执',(lane.empty?'是':'否')+' / '+(lane.locked?'有':'无'))+row('担架许可',lane.permit?'放行':'禁止')
   }
   if(!active&&a&&!a.done)html+='<p>正在运行 '+tasks[a.kind]?.[3]+'　'+fleet.status()+'</p>'+btn('current','返回当前任务')
   html+='<h4>工蚁与补能</h4>'+row('联调 / 登记',q.units.filter(v=>v.active).length+' / '+q.units.length+' 台')+row('本批输入 / 充电损热',q.power+' / '+q.loss+' W')+row('充电中 / 排队',q.charging/180+' / '+q.queue.length)+
   group([btn('fire',q.shutdown?'检修后解除':'消防隔离','warn'),walk(id==='work'?'LC-01':'bayB',id==='work'?'核签岗':'前环侧座')])
   if(id==='fleet'||id==='station')html+=q.units.map(v=>row(v.core+'　'+v.type,v.role+' · '+(v.job?'作业':v.charge?'充电':v.active?'可调':'专用'))).join('')
   html+='<h4>近期回执</h4>'+q.records.slice(0,3).map(o=>row(o.core,o.status)).join('')+(q.records.length?'':'<p>尚无已完成工单</p>')
  }
  if(!label&&a&&!a.done)html+='<h4>后台工单</h4>'+row(tasks[a.kind]?.[3]||'退避',fleet.status())+btn('current','返回当前任务')
  $('State').innerHTML='<b>'+headline+'</b>'
  $('Tip').textContent=tip
  if($('Data').innerHTML!==html){
   if(edit)return
   const top=$('Panel').scrollTop
   $('Data').innerHTML=html;$('Panel').scrollTop=top
  }
 }

 function focusJob(){
  const a=q.job
  if(!a)return
  const k=['keys','steps','jet'].indexOf(a.kind)
  if(k>=0)show('fleet',k+1)
  else if(a.kind==='swap')show('station',1)
  else if(a.kind==='return')show('life')
  else show(a.kind,a.mode)
 }
 function draw(now){
  if(host.hidden)return
  const a=q.job
  const t=a&&kind()===a.kind?(a.t===8&&!a.approved&&a.kind==='work'?7.999:a.t):id==='crew'?watch.seconds:id==='joint'?pass.span?(!pass.jam?0:(watch.seconds*3)%100):97:id==='station'&&!mode?7:0
  // Local rigs display the task state. They have no independent timer.
  part.frame({mode,time:t,extra})
  if(now-stamp>205||stamp<0){paint();stamp=now}
  bounds();orbit.update()
  const r=$('Stage').getBoundingClientRect()
  renderer.setViewport(r.left,innerHeight-r.bottom,r.width,r.height)
  try{renderer.render(scene,camera)}finally{renderer.setViewport(0,0,innerWidth,innerHeight)}
 }
 host.addEventListener('pointerdown',e=>{edit=!!e.target.closest('button')})
 window.addEventListener('pointerup',()=>{edit=false})
 window.addEventListener('pointercancel',()=>{edit=false})
 host.onclick=e=>{
  const code=e.target.closest('[data-gg]')?.dataset.gg
  if(!code)return
  const [key,n]=code.split('/')
  info('')
  if(key==='close')return close()
  if(key==='mode')return show(id,+n)
  if(key==='page')return show(n)
  if(key==='reset')reset()
  if(key==='zone'){extra=!extra;show(id,mode)}
  if(key==='walk'){
   if(pass.jam&&!pass.span&&position().z< -20&&position().x>336)return info('退路中断 · 启用待援供氧')
   close();chooseRoute(n);if(!guide.walking&&!guide.view()?.arrived&&!guide.view()?.block)guide.toggle()
   return
  }
  if(key==='trial'){home.trial();info(state.reason||'七日库存及轮值通过 · 扩编时重核九日余量')}
  if(key==='rate'){state.rate=state.rate===.8?.6:.8;state.trial=null}
  if(key==='admit')info(home.admit()?'已登记 · 新舰员从 P01 排队登舰':state.reason)
  if(key==='jam'||key==='break'||key==='normal'||key==='manual'){
   const manual=key==='manual'
   const ok=escape.configure(manual?pass.jam:key!=='normal',manual?pass.span:key!=='break',manual?!pass.manual:pass.manual)
   if(ok&&!manual)show('joint',key==='break'?2:0)
   info(ok?'门禁状态已更新':'请先离开门缝与跨桥')
  }
  if(key==='drill'||key==='assign'){
   const ok=fleet.assign(kind(),mode,key==='drill')
   info(ok?key==='drill'?'使用演练岗位，不签收外部库存':'实岗模拟已启动':q.hold)
  }
  if(key==='sign')info(fleet.sign()?'核签完成 · 送至待检':'等待交接座到位、解扣与合格人员')
  if(key==='confirm'){
   if(fleet.confirm()){if(q.job?.kind==='alert')show('alert');info('复核完成')}
   else info('尚未满足复核条件')
  }
  if(key==='yield'&&fleet.assign('alert',0,true))show('alert')
  if(key==='current')focusJob()
  if(key==='fire')info(fleet.fire(!q.shutdown)?q.shutdown?'停止派工与补能':'隔离解除，停单须另行复核':'先复查供电和压力')
  if(key==='load'||key==='save')info(home.handover(key==='load'))
  if(key==='export'){
   const report={version:'0.51.1',seconds:watch.seconds,simulation:true,home:state,pass,roster:crew.list,robots:q}
   const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
   const a=document.createElement('a');a.href=url;a.download='Olympus-Gaia-048.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),4000)
  }
  paint()
 }
 $('Stage').ondblclick=reset
 window.addEventListener('keydown',e=>{
  if(!open()){
   if(e.shiftKey&&e.code==='KeyJ'&&!e.repeat&&inside()&&!document.body.classList.contains('clinicOn')){
    e.stopImmediatePropagation();e.preventDefault();show()
   }
   return
  }
  e.stopImmediatePropagation()
  if(e.code==='Escape'){if(host.classList.contains('clean'))host.classList.remove('clean');else close()}
  if(e.code==='F2'){e.preventDefault();host.classList.toggle('clean')}
 },true)
 return {open,show,draw}
}
