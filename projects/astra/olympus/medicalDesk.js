import {trial06,seek06,controls06} from './liftDesk.js'
import {version} from './release.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {model} from './medicalScenes.js'
import {exercise} from './medicalPlant.js'
import {steps} from './medicalLedger.js'
import {lessons} from './medicalWatch.js'
import {displayTime} from './gaiaCrew.js'
const pages={intake:'接收',transfer:'06 转运',ward:'全段',lift0:'主梯',lift1:'备梯',lift2:'短井',lock:'07 窄闸',iso:'隔离',duty:'轮值'}
const sources=[['左舷 · 主梯','HL28.5shop','main'],['左舷 · 备梯','HL28.5shop','backup'],['右舷 · 备梯','HR41.5shop','backup'],['O2 · 窄闸','O2','main'],['M02 · 窄闸','M02','main']]
const css=`
body.clinicOn > :not(#view):not(#medicalDesk){visibility:hidden!important}
body.clinicOn #view{display:block!important;opacity:1!important;visibility:visible!important;background:radial-gradient(ellipse at 36% 48%,#213d51 0,#0d2133 44%,#040e18 87%)}
#medicalDesk{position:fixed;inset:0;z-index:1010;color:#edf5fb;font:14px/1.54 system-ui,sans-serif;--gSide:342px;--gLine:1px solid #375364;text-align:left;pointer-events:auto}
#medicalDesk *{box-sizing:border-box}
#mdStage{position:absolute;inset:0 var(--gSide) 0 0;touch-action:none;cursor:grab}
#medicalDesk button{pointer-events:auto;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;font:500 13px/1.33 system-ui;letter-spacing:0;border:1px solid #365366;background:#142a3a;color:#c7dcea;border-radius:6px;padding:8px 11px;min-height:34px;margin:0;width:auto;box-shadow:none}
#medicalDesk button:hover,#medicalDesk button.pick{color:#acffe7;background:#114446;border-color:#4eb9a3}
#medicalDesk button.go{background:#80ecd2;color:#06202a;border-color:#99f4dc;font-weight:700}
#medicalDesk button.warn{color:#ffbd97;border-color:#795444}
#medicalDesk button:disabled{opacity:.47;cursor:default}
#mdPanel{position:absolute;right:0;top:0;bottom:0;width:var(--gSide);padding:21px 20px 36px;background:#071523f5;border-left:var(--gLine);overflow:auto;scrollbar-width:thin;scrollbar-color:#416476 transparent}
#mdTop,#mdFoot{position:absolute;left:24px;right:calc(var(--gSide) + 22px);pointer-events:none}
#mdTop{top:20px}#mdFoot{bottom:20px}
#mdTop>div:first-child,#mdPanel>div:first-child,.mdLine{display:flex;align-items:center;justify-content:space-between;gap:6px}
#mdTop h2{font:600 26px/1.2 system-ui;letter-spacing:2px;color:#f0f7fb;margin:7px 0 15px}
#medicalDesk small{font:600 11px/1.45 ui-monospace,monospace;letter-spacing:1.35px;color:#ffb476}
#mdPanel h3{font-size:19px;margin:15px 0 9px;color:#edf5fb}
#mdPanel h4{margin:17px 0 9px;border-top:var(--gLine);padding-top:13px;color:#e1f5ff;font-size:14px}
#mdPanel p,#mdFoot p{color:#a9becd;font:13px/1.65 system-ui;margin:6px 0 12px}
#mdPanel b,#mdFoot b{color:#86ecd5;font-weight:600}
#mdMsg{color:#ffbc87;font-size:13px;line-height:1.6;margin-top:10px}
#mdNav,#mdModes,.mdButtons{display:flex;flex-wrap:wrap;gap:5px}
#medicalDesk #mdNav button{padding:7px 12px;background:#0e2030be}
#medicalDesk #mdNav button.pick{border-color:#fbb078;color:#ffbb80;background:#412f28}
#mdFoot>div:first-child{background:#0b1d2ce0;border:var(--gLine);padding:12px 15px;border-radius:8px;max-width:670px;margin-bottom:9px}
#mdFoot p{margin:3px 0 0}
.mdCrew{border-top:var(--gLine);padding:11px 0 8px}
#mdPanel .mdCrew button{padding:5px 8px;font-size:12px;min-height:28px}
#mdPanel .mdCrew strong{font-size:15px}#mdPanel .mdCrew p{margin:4px 0}
#mdPanel .mdKv{font-size:13px;padding:5px 0;display:flex;justify-content:space-between;gap:8px;color:#b3c8d7}
.mdKv span{text-align:right;color:#effaff;font-variant-numeric:tabular-nums}
#mdPanel progress{width:100%;accent-color:#7be5c9;height:7px}
#mdClock{font:600 15px/1.4 ui-monospace,monospace;color:#97f4de}
#mdStage:active{cursor:grabbing}
#medicalDesk.clean :is(#mdPanel,#mdTop,#mdFoot){display:none}
#medicalDesk.clean #mdStage{inset:0}
@media(max-width:1040px){#medicalDesk{--gSide:308px}#mdTop,#mdFoot{left:13px;right:calc(var(--gSide) + 13px)}#medicalDesk #mdNav button{padding:6px 8px}}
@media(max-width:780px){#medicalDesk{--gSide:0px}#mdPanel{top:55%;bottom:0;width:100%;padding:12px 18px;border-top:var(--gLine)}#mdStage{bottom:45%}#mdTop{top:8px}#mdTop h2{font-size:17px;margin:0 0 5px}#mdFoot{bottom:46%}#mdFoot>div:first-child,#mdTop small{display:none}#medicalDesk #mdNav button,#medicalDesk #mdModes button{min-height:26px;font-size:12px;padding:5px 7px}#mdNav{gap:3px}}
`
const btn=(action,label,mode='')=>'<button data-md="'+action+'" class="'+mode+'">'+label+'</button>'
const row=(a,b)=>'<div class="mdKv">'+a+'<span>'+b+'</span></div>'
const group=a=>'<div class="mdButtons">'+a.join('')+'</div>'
const walk=(id,label)=>btn('walk/'+id,label+' ↗')
const $=id=>document.getElementById('md'+id)
export function medicalDesk({renderer,watch,home,medical,guide,chooseRoute,release,wake,inside}){
 const style=document.createElement('style');style.textContent=css;document.head.append(style)
 const host=document.createElement('div');host.id='medicalDesk';host.hidden=true
 host.innerHTML=`<div id="mdStage"></div><div id="mdTop"><div><div><small>OLYMPUS–01　 /　 ASCLĒPIOS　　 V${version}</small><h2 id="mdTitle"></h2></div>
 <div class="mdButtons">${btn('reset','复位')}${btn('close','返回母舰 ×')}</div></div><div id="mdNav"></div></div>
 <div id="mdFoot"><div><div id="mdState"></div><p id="mdTip"></p></div><div id="mdModes"></div></div>
 <div id="mdPanel"><div><small id="mdCode"></small><span id="mdClock"></span></div><div id="mdData"></div><div id="mdMsg" aria-live="polite"></div></div>`
 document.body.append(host)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.05,4500)
 for(const id of [7,8,13,25,27])camera.layers.enable(id)
 const orbit=new OrbitControls(camera,$('Stage'));orbit.minZoom=.25;orbit.maxZoom=20;orbit.rotateSpeed=.72
 scene.add(new T.HemisphereLight(0xe8f4ff,0xadbdde,1.52))
 for(const [color,power,vec] of [[0xfff0d9,2.17,[4,7,3]],[0x87d6ff,1.56,[-5,1,-3]],[0xa7c6f2,.68,[1,-4,2]]]){
  const l=new T.DirectionalLight(color,power);l.position.set(...vec);scene.add(l)
 }
 const cache=new Map()
 let id='intake',focus,part,stamp=-1000,extra=false,edit=false,live=false,lab,route=0,rate=1
 let site06='HL28.5shop',car06='main'
 let panelText='',modeText='',camera07='auto',lastView='',pause07=false
 const angles={
  all:[[2.5,.64,-4.6],[-1,1.22,-.38],21,12],
  turn:[[.38,.74,-8.38],[-1,1.08,-.58],7.9,4.12],
  gate:[[0,.96,-3.69],[-1,.81,-.23],12.9,5.35],
  bay:[[0,.58,-.6],[-.27,1.22,1],10.9,5.8],
  top:[[1,.55,-4.8],[-1,33,0],17,9.7],
  landing:[[10.75,.75,-9.25],[-.25,1.14,1],12,5.7]
 }
 function aim(){
  if(id!=='lock')return
  const m=current(),q=m.run?.pose(),traffic=m.traffic.s
  const key=camera07!=='auto'?camera07:traffic.active&&!traffic.admitted?'bay':m.run?.folded&&q?.plane==='axis'?
    q.z< -7.6?q.x>326?'landing':'turn':q.z< -1.9?'gate':'bay':'all'
  if(key===lastView)return
  lastView=key
  const [target,eye,width,height]=angles[key]
  focus={target,eye,width,height};reset()
 }
 orbit.addEventListener('start',()=>{if(id==='lock'&&camera07==='auto')camera07=lastView||'all'})
 function local07(rev=false,mm=0,action=''){
  route=rev?6:5;rate=1;live=false;pause07=false;extra=true;camera07='auto';lastView=''
  lab=exercise(guide.current(),rev?'ax316':'cDown')
  if(action==='dual')lab.dc.escape.configure(true,false)
  lab.command('offset07',mm/1000);lab.command('dispatch07',rev)
  if(mm>50)camera07='turn'
  if(action==='fault'||action==='turn'||action==='gate'){
   const found=seek07(action==='fault'?'lock':action)
   if(found&&action==='fault'){lab.s.signal=false;lab.tick(.125)}
  }
 }
 function seek07(where){
  if(live||!lab.run)return false
  for(let k=0;k<1300&&lab.run&&!lab.run.s.stopped;k++){
   const e=lab.run.step(),t=lab.run.s.t
   if(where==='turn'&&e.kind==='turn'&&t>=2.5||
    where==='gate'&&e.j===1&&e.z0!==e.z1&&t>=3.6||
    where==='lock'&&e.j===1&&e.check&&t>=1||
    where===String(e.j)&&e.kind==='cycle'&&e.z0!==e.z1&&t>=2.5)return true
   lab.tick(.125)
  }
  return false
 }
 const current=()=>live?medical:lab
 const info=t=>{$('Msg').textContent=t;stamp=-1000}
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
 function practice(n=0){
  if(n>=5)return local07(n===6)
  route=n;rate=1;pause07=false
  lab=exercise(guide.current(),sources[n][1],sources[n][2])
 }
 function demo06(key){
  route=0;rate=key==='power'?8:1;live=false;extra=true
  lab=trial06(guide.current(),key,site06,car06)
  pause07=['fit','door','link'].includes(lab.s.demo06)
 }
 function show(k=id,ship=live){
  if(k.startsWith('06')){
   if(!ship)demo06(k.slice(2)||'normal')
   k='transfer'
  }
  if(!ship&&k.startsWith('07')){
   const action=k.slice(2)
   local07(action==='back',action==='stop'?60:0,action)
   k='lock'
  }
  if(!lab)practice()
  if(host.hidden){release();guide.stop();host.hidden=false;document.body.classList.add('clinicOn')}
  live=ship;id=pages[k]?k:'intake';lastView=''
  $('Title').textContent='医疗与轮值　/　'+pages[id]
  $('Nav').innerHTML=Object.entries(pages).map(([i,v])=>btn('page/'+i,v,id===i?'pick':'')).join('')
  if(!cache.has(id))cache.set(id,model(scene,id))
  part=cache.get(id);cache.forEach(j=>j.root.visible=j===part);focus=part.view
  reset();aim();$('Panel').scrollTop=0;info('');paint()
 }
 function close(){
  host.hidden=true;host.classList.remove('clean');release();document.body.classList.remove('clinicOn');wake()
 }
 function paint(){
  const m=current(),{q,w,s,run,board}=m,p=q.phase,d=board.s,h=board.h(),r=run?.s,e=run?.step()
  const go=(k,t)=>btn(k,t,'go'),kv=(k,t)=>row(k,'<b>'+t+'</b>'),tog=(k,v,t)=>btn('switch/'+k,t+(v?' ✓':' ×'),v?'':'warn')
  $('Code').textContent=live?'现役  /  '+(m.crew.list.length+1)+' 人含舰长':'独立演练　/　13 人'
  $('Clock').textContent=displayTime(m.clock())
  const modes=btn('practice','满编演练',live?'':'pick')+btn('live','现役值守',live?'pick':'')+btn('zone',extra?'隐藏净空':'查看净空')+btn('export','导出记录')
  if(modes!==modeText){modeText=modes;$('Modes').innerHTML=modes}
  const pass=m.dc.escape.state,tr=m.traffic.s,job=s.order07,local=id==='lock'
  const state07=local&&(pass.call?'原门与共桥中断 · 六岗待援':r?.hold||tr.hold||
   (job?.phase==='muster'?'两端复核 · 正在集结':job?e?.label:!m.clearance07().ok?'对中超限 · 禁止放行':s.last07?'三轮完成 · 已点名':''))
  const tab=id==='transfer'?controls06(m,{btn,kv,group,go,live,paused:pause07,site:site06,shaft:car06,rate}):null
  const label=tab?.label||state07|| (s.waiting?'原位防护 · 呼援':s.alarm?'接收缺岗 · 升级呼援':w.alarm?'隔离闭锁 · 等待复核':r?.hold||e?.label||steps[p])
  $('State').textContent=(q.id||'AS–01')+'　/　'+label
  const hint=id==='lock'?'1.36 m 喉口　·　前员 → 导向车 → 后员　·　双闸相距 2.86 m':id.startsWith('lift')?'端握长 3.60 m　·　制动换侧握 2.16 × 2.20 m　·　先锁车后升降':id==='duty'?'甲班 G04　·　乙班 G08　·　丙班 G11 备岗　·　G10 留舰桥':id==='iso'?'A / B 不同开　·　单床共用　·　专排和压差必须同时有效':'前环 R01 负弧 40–60 m　·　3.60 m 人员旁路　·　独立洁污通道'
  $('Tip').textContent=tab?'06　/　独占桥面　·　停车换握　·　分人过门　·　独立供电':hint
  let html=tab?.html||'<h4 style="margin-top:6px">'+label+'</h4>'
  if(local){
   const l=m.clearance07(),fmt=n=>(n*1000).toFixed(2)+' mm'
   const leaf=n=>n===1?'已开':n===0?'闭锁':'动作中'
   const dir=job?.reverse??(s.last07?.reverse||route===6)
   html+='<p>07　/　X321.45　·　'+(dir?'主轴 → 短井':'短井 → 主轴')+'</p>'
   html+=group(Object.keys(angles).slice(0,5).map((k,i)=>btn('aim/'+k,['全段','回转','闸心','待位','俯视'][i],camera07===k?'pick':'' )).concat(btn('aim/auto','跟随',camera07==='auto'?'pick':'')))
   html+=kv('A 短井侧　/　B 主轴侧',pass.doors.map(leaf).join('　'))+kv('三轮复闭',(r?.cycles??s.last07?.cycles??0)+' / 3')
   if(job?.phase==='muster')html+=kv('护送组集结',s.escort.length+' / 3')+btn('cancel07','撤销未出发的调度')
   if(tr.returning)html+=kv('球轮归位',tr.unit)
   if(tr.active)html+=kv('接收区',tr.frozen?'制动 · 占用保留':tr.admitted?'医疗专用':'等待清场')+kv('人员 / 球轮',tr.slots.length+' 人　'+(tr.unit||'现场无车'))
   if(pass.call)html+='<p style="color:#ffad80">监护、制件、交班、水站、观察与维修岗原位待援。未计到达。</p>'+kv('已呼援',Math.floor(pass.elapsed)+' s')
   if(live){
    if(!run&&!q.bed&&!job)html+=group([btn('dispatch07/0','短井 → 主轴'),btn('dispatch07/1','主轴 → 短井')])
    html+='<p>现役调度需 13 人含舰长。G04、G06、G07 实走集合。局部转运独立点名，不签收入床。</p>'+walk('ax316','到主轴 316 m 实走')
   }else{
    html+='<h4>独立演练 · 选方向重新开始</h4>'+group([btn('run07/go','短井 → 主轴'),btn('run07/back','主轴 → 短井'),btn('run07/fault','失联待援','warn'),btn('run07/dual','原门与桥同断','warn')])
    if(job&&run){
     html+=group([btn('pause07',pause07?'继续演练':'暂停演练'),btn('speed',rate+'× 演练速度'),btn('switch/signal',s.signal?'中断通信':'恢复通信','warn')])
     if(!r.stopped)html+=group(['回转','前护送','导向车','后护送'].map((name,i)=>btn('seek07/'+['turn','0','1','2'][i],name)))
    }
    if(route>=5)html+='<p>偏心试算会重开独立演练</p>'+group([0,50,60].map(n=>btn('mm07/'+n,n?n+' mm':'归中',Math.round(s.offset07*1000)===n?'pick':'')))
   }
   if(run?.s.stopped)html+=go('resume','人工核准 · 复通')
   html+='<h4>净空与制动　/　实装仿真</h4>'+row('回转单侧余量','<strong style="color:'+(l.ok?'#80ecd2':'#ff7373')+'">'+fmt(l.swing)+'</strong>')+
    kv('最坏停车距离',fmt(l.stop))+kv('扣除公差后制动余量',fmt(l.reserve))+
    '<p style="color:#ff9595">并行保护带差 40 mm。红条内收把分三轮通行。偏心放行上限 50 mm。</p>'
  }
  if(!q.bed&&!s.waiting&&!job&&!s.order06&&!tab){
   if(live&&m.crew.list.length<12)html+='<p>当前仅能原位保护。可依次通过盖亚试住并从 P01 入舰，或切换满编演练。</p>'+btn('admit','试住并接入下一批')
   if(!live)html+='<p>预演布置 · 选起点后召回两人。可逐段推演，腕带和签名须手动确认。</p>'+group(sources.map(([name],i)=>btn('source/'+i,name,i===route?'pick':'')))
   if(live)html+='<p>G06 左舷机务，G04 与 G07 护送，G08 接收。先暂停非必要工单。</p>'+btn('shaft',s.shaft==='main'?'主梯 · 改走备用梯':'备用梯 · 改走主梯')
   html+='<p>'+go('reserve','确认召回 · 预约单床')+'</p>'
  }
  if(tab&&live&&m.crew.list.length<12)html+=btn('admit','试住并接入下一批')
  if(tab&&s.order06&&s.note)info(s.note)
  if(s.waiting)html+=kv('待援供氧',Math.ceil(s.limit)+' s')+btn('cancelWait','安全后解除呼援')
  if(p==='reserved')html+=kv('伤员与两人到场',s.escort.length+' / 3')+kv('接收岗',m.crew.list[7].id)
  if(run){
   html+=kv('护送段',run.plan.src+' → '+run.plan.dest)+kv('剩余气量',Math.ceil(r.air)+' s')+kv('窄闸点名',r.cycles+' / '+(run.plan.legs.some(e=>e.a.id==='cb1')?3:'—'))+'<progress value="'+(r.i+1)+'" max="'+r.steps+'"></progress>'
   if(r.stopped&&!local&&!m.lift06.s.phase)html+=group([go('resume','确认复通'),s.spares?btn('refill','核换备用瓶 × 1'):''])
  }
  if(p==='bed')html+=group([go('match/G06','核腕带 G06'),btn('match/G05','试错带 G05','warn')])
  if(p==='matched')html+=go('send','G04 护送组复诵签出')
  if(p==='readback')html+=go('accept','G08 床锁确认 · 签收')
  if(p==='accepted'&&!run){
   if(!d.cert&&h<16)html+='<p>建议 14 时后由 G08 带教并签发 G11 资格。未获证须延值至 G04 醒班。</p>'
   if(!d.extension)html+=btn('extend','G08 适岗复核 · 同意延值至 18:15')
   if(m.proposed)html+='<p>'+go('offer','复诵五项 · 交给 G'+String(m.proposed+1).padStart(2,'0'))+'</p>'
  }
  if(p==='relief')html+='<p>复诵身份、监护、物资、异常与下次复查。未签妥仍由 '+q.owner+' 负责。</p>'+go('take',q.next+' 接班签收')
  if(p==='handed')html+='<p>等待 G04 睡醒、补休完成及两人到台。确认解除隔离、患者适行与护送授权。</p>'+go('release','三项核准 · 随护返舱')
  if(p==='home')html+=go('confirm','G06 确认抵达 A01–07')
  if(p==='clean')html+=go('clean','脱卸 · 封存 · 清洁后释放床位')
  if(!live&&!job){
   const a=[]
   if(!job&&(run||p==='reserved'))a.push(go('next','推至下一处置点'),btn('speed',rate+'× 演练速度'))
   if(!run&&['accepted','handed','closed'].includes(p)){
    if(h<14.5)a.push(go('until/14.5','推演至 14:30 跟岗'))
    else if(h<16.1)a.push(btn('until/16.1','推演至 16:06 换班'))
    if(h<18.1)a.push(btn('until/18.1','推演至 18:06'))
    if(h<18.5)a.push(btn('until/18.5','推演至 18:30'))
    if(p==='closed'&&h<21.5)a.push(btn('until/21.5','核对补休'))
   }
   a.push(btn('restart','重置演练'))
   html+=group(a)
  }
  html+='<div id="mdNotice" style="color:#ffc08e;margin:8px 0">'+s.note+'</div>'
  if(id==='duty'||p==='accepted'||s.training){
   html+='<h4>丙班备岗　/　索菲娅·罗哈斯</h4>'+kv('G08 带教',d.cert?'已授权 · 仓储错时':d.progress+' / 3')
   if(!d.cert){
    if(!s.training)html+=btn('train','G11 赴接收台跟岗')
    else if(m.crew.list[10].id!=='asRx'||m.crew.list[7].id!=='asRx')html+=live?'<p>等候带教双方到场</p>':go('meet','演练至双方抵达')
    else if(d.progress<3){
     const [t,a,b]=lessons[d.progress]
     html+='<p>'+t+'</p>'+group([btn('answer/0',a),btn('answer/1',b)])
    }else html+=go('certify','G08 复核并授权 G11')
    if(s.training)html+=btn('pauseTraining','暂停跟岗')
   }
   html+='<p>加班 / 已补 / 待补，单位分钟。睡眠及步行不抵扣。</p>'
   for(const i of [3,6,7,10])html+=row('G'+String(i+1).padStart(2,'0'),[d.extra,d.rest,d.debt].map(l=>(l[i]/60).toFixed(1)).join('　/　'))
  }
  html+='<h4>AS–I　/　唯一床位</h4>'+kv('责任人',q.owner)+row('患者','G06 · 格蕾丝·卡马乌')+row('护送','G04 奥马尔　G07 阿琼')+row('医材 / 封存',q.kits+' 组　/　'+q.sealed+' 组')
  if(q.order)html+=btn('resupply','第 '+q.order+' 单 · 签收清洁补给')
  if(q.sealed&&!q.bed)html+=btn('remove','核对封存转出')
  html+='<h4>隔离监护　/　独立保安电源</h4>'+kv('A 门 / B 门',[w.A,w.B].map(v=>v?'开启':'关闭').join('　/　'))+row('压差 / 专排',(w.sensor?w.pa.toFixed(1)+' Pa':'信号丢失')+'　/　'+(w.fan&&w.powered?'正常':'故障'))+row('电池 / 监护',w.wh.toFixed(1)+' Wh　/　'+Math.floor(w.monitor)+' s')+row('净水 / 废水',w.water+' L　/　'+w.waste+' L')
  html+=group([tog('fan',w.fan,'专排'),tog('proof',w.proof,'锁证'),tog('trip',!w.trip,'母线'),tog('signal',s.signal,'通信'),tog('fold',s.fold,'折把'),btn('ack','复核复位'),btn('rescue','人工撤出')])
  if(w.manual)html+='<p>AS–E 已解锁。走到弧距 58.5 米，向公共廊逐门退出。不可逆行。</p>'
  html+='<h4>实体通路　/　返回母舰步行</h4>'+group([walk('asRx','接收台'),walk('asSupply','清洁补给'),walk('asSafe','保护等待'),walk('asBed','隔离床')])
  html+='<p>'+(live?'服从盖亚入驻和母舰时钟。医疗记录随盖亚静稳交班保存。':'各视图为装备分解与站位示范。实时读数仅属本次独立演练，切换页面不会重置。')+'</p>'
  if(!edit&&panelText!==html){
   const top=$('Panel').scrollTop,focusKey=document.activeElement?.dataset?.md
   panelText=html;$('Data').innerHTML=html;$('Panel').scrollTop=top
   if(focusKey)$('Data').querySelector('[data-md="'+focusKey+'"]')?.focus({preventScroll:true})
  }
 }
 function draw(now){
  if(!open())return
  aim();part.frame(current(),watch.seconds,extra)
  if(now-stamp>210||stamp<0){paint();stamp=now}
  bounds();orbit.update()
  const r=$('Stage').getBoundingClientRect()
  renderer.setViewport(r.left,innerHeight-r.bottom,r.width,r.height)
  try{renderer.render(scene,camera)}finally{renderer.setViewport(0,0,innerWidth,innerHeight)}
 }
 host.addEventListener('pointerdown',e=>{edit=!!e.target.closest('button')})
 for(const t of ['pointerup','pointercancel'])window.addEventListener(t,()=>{edit=false})
 host.onclick=e=>{
  const code=e.target.closest('[data-md]')?.dataset.md
  if(!code)return
  const [k,v]=code.split('/'),m=current(),{s,w,q}=m
  info('')
  if(k==='view06'){
   focus={target:[0,.78,0],eye:v==='top'?[0,1,.0005]:v==='door'?[.61,.8,-1.21]:[1.21,.95,-.87],width:v==='door'?6:8.7,height:v==='top'?10:v==='door'?4.3:5.7};reset();return
  }
  if(k==='site06'||k==='car06'){
   if(k==='site06')site06=v+'shop';else car06=v
   if(!live)demo06(['reverse','normal'].includes(s.demo06)?s.demo06:'normal')
   return show('transfer',live)
  }
  if(!live&&k==='demo06'){demo06(v);return show('transfer',false)}
  if(!live&&k==='step06'){
   if(!seek06(m,v,.5)){
    demo06(s.demo06==='reverse'?'reverse':s.demo06==='backup'?'backup':'normal')
    seek06(lab,v,.5)
   }
   lab.s.fit06=false;pause07=true;paint();return
  }
  if(!live&&k==='pause06'){pause07=!pause07;if(!pause07)s.fit06=false;paint();return}
  if(!live&&k==='fix06'){
   const tag=site06.slice(0,2)
   if(m.dc.fixLift(tag+'B')){
    m.tick(5);m.command('cancelWait')
    m.command('dispatch06',{site:s.source,shaft:'backup',reverse:false});pause07=false;rate=8
   }
   paint();return
  }
  if(!live&&k==='release06'){m.tick(2);s.note='';pause07=false;rate=8;paint();return}
  if(k==='order06'&&live){m.command('dispatch06',{site:site06,shaft:car06,reverse:v==='in'});paint();return}
  if(k==='rescue06'||k==='level06'){
   if(!live&&k==='level06')m.lift06.s.blackout=false
   if(m.command(k)&&!live){pause07=false;rate=k==='rescue06'?8:1}
   paint();return
  }
  if(k==='aim'&&angles[v]||k==='aim'&&v==='auto'){camera07=v;lastView='';aim();paint();return}
  if(k==='dispatch07'){m.command(k,v==='1');paint();return}
  if(!live&&['run07','mm07'].includes(k)){
   local07(k==='mm07'?route===6:v==='back',k==='mm07'?+v:0,k==='run07'?v:'')
   return show('lock',false)
  }
  if(!live&&k==='pause07'){pause07=!pause07;paint();return}
  if(!live&&k==='seek07'){
   const reverse=route===6
   if(!seek07(v)){local07(reverse);seek07(v)}
   camera07='auto';lastView='';pause07=true;paint();return
  }
  if(k==='resume'&&!live)pause07=false
  if(k==='close')return close()
  if(k==='page')return show(v)
  if(k==='practice'&&id==='transfer'&&!lab?.s.demo06)demo06('normal')
  if(k==='practice'||k==='live')return show(id,k==='live')
  if(k==='source'||k==='restart'){practice(k==='source'?+v:route);return show(route>2?'lock':'intake',false)}
  if(k==='walk'){
   if(v==='asBed'&&medical.q.bed)return info('隔离使用中，改在接收台观察')
   close();chooseRoute(v);if(!guide.walking&&!guide.view()?.arrived&&!guide.view()?.block)guide.toggle()
   return
  }
  if(k==='reset')reset()
  else if(k==='zone')extra=!extra
  else if(k==='shaft')s.shaft=s.shaft==='main'?'backup':'main'
  else if(k==='speed')rate=rate===1?8:rate===8?24:1
  else if(k==='switch'){const o=v in w?w:s;o[v]=!o[v]}
  else if(k==='admit')info(home.trial()&&home.admit()?'已从 P01 登舰，等待抵达':home.s.reason)
  else if(k==='export'){
   const blob=new Blob([JSON.stringify({version,exercise:!live,transfer06:s.last06,lift06:m.lift06.s,transfer07:s.last07,doors07:m.dc.escape.state.doors,clock:m.clock(),episode:q,ward:w,watch:m.board.s,legs:s.totals,journey:m.run?.s},null,2)],{type:'application/json'})
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Olympus-AS-049-'+(live?'watch':'practice')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }else if(k==='until'&&!live){m.until(+v);return show(+v<18?'duty':'iso')}
  else if(k==='meet'&&!live)m.tick(115)
  else if(k==='next'&&!live){
   const origin=m.run?.s.i
   for(let i=0;i<2000;i++){
    m.tick(.5)
    const step=m.run?.step()
    if(m.run?.s.stopped||m.q.phase!=='reserved'&&!step)break
    if(step?.action==='swap'&&m.run.s.i!==origin)return show('transfer')
    if(step?.kind==='side'&&m.run.s.i!==origin)return show('lift'+step.index)
    if(step?.kind==='cycle'&&step.j===0&&step.label.endsWith('开入闸')&&m.run.s.i!==origin)return show('lock')
    if(step?.door==='A'&&m.run.s.i!==origin)return show('iso')
   }
   if(!m.run&&m.q.bed)m.tick(3)
   if(m.q.phase==='bed')return show('iso')
  }else{
   const ok=m.command(k,k==='answer'?+v:k==='match'?v:true)
   if(!ok&&!s.note)s.note='尚不具备条件 · 复核在岗、床锁和供电'
  }
  paint()
 }
 $('Stage').ondblclick=reset
 window.addEventListener('keydown',e=>{
  if(!open()){
   if(e.shiftKey&&e.code==='KeyM'&&!e.repeat&&inside()&&!document.body.classList.contains('gaiaOn')){
    e.stopImmediatePropagation();e.preventDefault();show('intake',true)
   }
   return
  }
  e.stopImmediatePropagation()
  if(e.code==='Escape'){if(host.classList.contains('clean'))host.classList.remove('clean');else close()}
  if(e.code==='F2'){e.preventDefault();host.classList.toggle('clean')}
 },true)
 return {open,show,draw,advance(dt){if(lab&&!pause07&&(lab.dc.escape.state.call||lab.s.order06||lab.s.waiting||lab.s.order07||lab.traffic.s.slots.length||lab.traffic.s.returning||lab.run||lab.q.bed||lab.s.training||lab.w.alarm||!lab.w.fan||lab.w.trip||!lab.w.proof))lab.tick(dt*rate)}}
}
