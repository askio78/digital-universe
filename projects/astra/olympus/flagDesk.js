import {centre,drills} from './holoControl.js'
import {colours,severity} from './holoSignals.js'
import * as T from 'three'
import {windowStatus} from './flagWindows.js'
import {remaining} from './flagRescue.js'
const views={capt:'舰长席',holo:'全息台',hall:'全景',stairs:'阶梯',flight:'航行席',reverse:'回望',gate:'短闸',hold:'待援室',outside:'舰首'}
const presets={capt:[-1.01,1.18,13.62,-.143,-.106,64],hall:[0,2.86,15.31,-.218,0,59],stairs:[-4.5,1.65,14.1,-.795,0,75],flight:[-1.53,-.32,4.72,.036,-.12,72],
 reverse:[0,.21,2.67,.17,Math.PI,61],gate:[0,1.58,20.89,-.14,0,69],hold:[-5.18,1.67,16.28,-.19,-1.81,76],
 outside:[-10,3.1,-12,-.10,Math.PI+.64,57]}
const style=`
#flagUI .holoData{position:absolute;left:3%;top:95px;max-width:94%;padding:12px 16px 13px;color:#d6ecf5;background:linear-gradient(100deg,#04121df5,#061621de);border-left:2px solid var(--signal);border-radius:0 5px 5px 0;pointer-events:none;font-size:13px;line-height:1.75;font-variant-numeric:tabular-nums}
#flagUI .holoData b{display:block;color:var(--signal);font-size:16px;letter-spacing:.5px}
#flagUI .holoData .nums{font:12px/1.8 ui-monospace,monospace;color:#b6cfdf;white-space:pre-line}
#flagUI .holoData small{font-size:11px;color:#85c5da}
#flagUI .simBar{display:flex;pointer-events:auto;gap:4px;margin-top:7px}
#flagUI .simBar[hidden]{display:none}
#flagUI .simBar button{padding:0 10px;min-width:41px}
#flagUI .simBar button[aria-pressed=true]{color:#ffbcac;border-color:#ff8069;background:#3e1e22}
#flagUI .holoControls{margin-bottom:9px;display:flex;gap:6px;overflow:auto;touch-action:pan-x;scrollbar-width:none}
#flagUI .holoControls button{color:#a5f7ec;border-color:#53d8ce77}
#flagUI .holoControls [hidden],#flagUI .holoControls[hidden],#flagUI .holoData[hidden]{display:none}
#flagUI .fpanel{z-index:3}
@media(max-width:760px),(max-height:600px){
 #flagUI .holoData{top:69px;padding:6px 10px;font-size:12px}
 #flagUI .holoData b{font-size:14px}
 #flagUI .holoData .nums{font-size:11px;line-height:1.55}
 #flagUI .holoControls button{padding:0 8px;font-size:12px}
 #flagUI .holoControls{margin-bottom:4px}
 #flagUI:has(.fpanel:not([hidden])) .holoData{display:none}
}
@media(min-width:531px) and (max-width:800px) and (min-height:600px){
 #flagUI .holoControls{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}
}
@media(max-width:530px) and (min-height:600px){
 #flagUI .holoControls{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}
 #flagUI .holoControls button{padding:0 4px}
 #flagUI .holoControls:has([data-f=next][hidden]) [data-f=walkHolo]{grid-column:span 2}
}
@media(max-height:590px){#flagUI .holoData:has(.simBar:not([hidden])) b::before{content:"演练 · "}#flagUI .holoData .nums,#flagUI .holoData small,#flagUI .fread{display:none}#flagUI .holoData{top:58px}#flagUI .ftop{top:5px!important}#flagUI .fbase{bottom:6px!important}}

body.dpp> :not(#flagUI):not(#view):not(#sky){display:none!important}
body.dpp #view{display:block!important;visibility:visible!important;opacity:1!important;pointer-events:none}
#flagUI{position:fixed;inset:0;color:#e7f1f5;z-index:80;font:14px/1.5 system-ui,sans-serif;touch-action:none;--a:#f6af70;--c:#80e6da;background:linear-gradient(#03101cd9,transparent 16%,transparent 78%,#04111ef7);user-select:none}
#flagUI button{height:35px;line-height:1.2;color:#d6e5ec;font-size:13px;letter-spacing:.02em;background:#0c1a26ed;padding:0 13px;border:1px solid #9dc6da4a;border-radius:5px;cursor:pointer;white-space:nowrap;flex-shrink:0}
#flagUI button:hover,#flagUI button[aria-pressed=true]{background:#20394a;color:#a9ffef;border-color:#73e6cc}
#flagUI button.primary{color:#091623;background:var(--a);border:1px solid var(--a);font-weight:680}
#flagUI .ftop,#flagUI .fnav,#flagUI .fb{display:flex;align-items:center;gap:7px}
#flagUI .ftop{position:absolute;inset:23px 3% auto}
#flagUI strong{font-size:19px;letter-spacing:2px;font-weight:600}
#flagUI small{color:var(--c);font:12px/1.55 ui-monospace,monospace;letter-spacing:1.5px}
#flagUI .fb{flex-wrap:wrap}
#flagUI .fnav{overflow:auto;touch-action:pan-x;scrollbar-width:none;padding-top:10px}
#flagUI .fbase{position:absolute;inset:auto 3% 22px;pointer-events:none}
#flagUI .fbase>*{pointer-events:auto}
#flagUI .fr{margin-left:auto}
#flagUI .fread{font:13px/1.65 ui-monospace,monospace;color:#c7e4ef;text-shadow:0 1px 3px #000}
#flagUI .fu{color:var(--a);letter-spacing:1px}
#flagUI .fpanel{position:absolute;right:3%;top:90px;bottom:137px;background:#071522f5;border:1px solid #66879b72;border-radius:10px;width:min(380px,94%);overflow:auto;padding:18px 20px;touch-action:pan-y;box-shadow:0 10px 36px #020a128c}
#flagUI .fpanel hr{border:0;border-top:1px solid #87bad433;margin:15px 0}
#flagUI .fpanel h3{font-size:15px;margin:0 0 10px}
#flagUI .fpanel p{font:13px/1.7 system-ui;color:#b5d2e4;white-space:pre-line;margin:8px 0}
#flagUI .fpanel button{height:31px;padding:0 8px}
#flagUI .fpanel .fb{margin-top:7px}
#flagUI .fmsg{color:#ffe0a1;background:#0c1a26e3;padding:6px 12px;border-left:3px solid var(--a);margin-bottom:9px;max-width:520px}
@media(max-width:700px){#flagUI .wide{display:none}#flagUI .ftop{top:12px}#flagUI .fbase{bottom:10px}#flagUI .fpanel{top:68px;bottom:125px}#flagUI strong{font-size:15px}#flagUI .fnav button{padding:0 10px}#flagUI .fread{font-size:12px}}
`
const btn=(k,label,cls='')=>'<button data-f="'+k+'" class="'+cls+'">'+label+'</button>'
const row=(items)=>'<div class="fb">'+items.map(([k,v])=>btn(k,v)).join('')+'</div>'
export function flagshipDesk({projection,command,flag,windows,scene,renderer,dc,grid,watch,lift,guide,route,position,wake,available,release,inside,seated}){
 const cam=new T.PerspectiveCamera(63,1,.025,5200),ui=document.createElement('section')
 const css=document.createElement('style');css.textContent=style;document.head.appendChild(css)
 ui.id='flagUI';ui.hidden=true
 const q=s=>ui.querySelector(s)
 const pairs=Object.entries(views)
 ui.innerHTML='<div class="ftop"><div><small>OLYMPUS–01　/　D++</small><br><strong>全景式旗舰指挥中心</strong></div><div class="fr fb">'+btn('panel','安全台')+btn('return','返回')+'</div></div>'+
 '<div class="holoData" hidden><small>OLYMPUS　/　LIVE</small><b role="status"></b><div class="detail"></div><div class="nums"></div><div class="simBar" hidden>'+btn('p3','01')+btn('p3-02','02')+btn('p3-03','03')+btn('plate','装甲板')+'</div></div>'+
 '<div class="fpanel" hidden><small>01　 /　PRESSURE</small><h3>三段双层承压窗</h3>'+row([['w0','左窗 P'],['w1','中窗 C'],['w2','右窗 S']])+
 '<p id="fglass"></p>'+row([['close','合拢'],['open','收起'],['all','全闭'],['none','全开'],['service','封堵检漏']])+
 '<p>装甲只防碎片。故障注入影响当前航次，连续点两次确认。</p>'+row([['outer','外层'],['inner','内层'],['probe','测压'],['both','双层贯穿']])+
 '<hr><small>02　 /　RESCUE</small><h3>气密短闸与独立接应</h3>'+row([['left','左列 → X154'],['right','右列 → X158']])+
 '<p id="flane"></p>'+row([['walk','步行待援'],['call','派接收员'],['permit','核准本侧'],['send','发出接应舱']])+
 row([['resume','复核续行'],['ack','到站接收'],['count','现场清点'],['dismiss','召回接收员']])+
 row([['cut','切换供电'],['manual','手轮模式'],['block','隔离 X100'],['refill','换装补给']])+
 '<p>失压后先穿压力服，服从现场压差联锁。在待援室到位后发舱。到站核对身份，人工清点。故障修复与复通使用 O 损管台。</p><hr>'+
 '<small>03　 /　LOCAL ACCESS</small>'+row([['pm','步行 PM-E'],['nav','步行航行席'],['watch','步行综合席'],['walkHolo','步行至圆台']])+'</div>'+
 '<div class="fbase"><div class="fmsg" role="status" hidden></div><div class="holoControls" hidden>'+btn('stern','舰尾')+btn('spin','自动旋转')+btn('xray','透视 X')+btn('home','横向复位')+btn('fold','收起 H')+btn('next','下一项')+btn('exercise','故障演练')+btn('walkHolo','实走至圆台')+'</div><div class="fread"></div><div class="fnav">'+pairs.map(([k,v])=>btn(k,v)).join('')+btn('nav','实走至航行区')+btn('board','实走至舰长席','primary')+'</div></div>'
 document.body.appendChild(ui)
 let view='capt',selected=1,d=1,pending='',until=0,drag=null,pan=0,tilt=0,zoom=1,last=0,oldStage
 let lastFrame='',lastRevision=-1,stern=false,inDrill=false
 const open=()=>!ui.hidden
 function msg(s){q('.fmsg').hidden=false;q('.fmsg').textContent=s;until=performance.now()+4500}
 function resetCamera(){stern=false;pan=tilt=0;zoom=1;last=0;wake()}
 function look(k){
  if(k!=='holo')projection.endDrill()
  view=Object.hasOwn(views,k)?k:'capt';resetCamera()
 }
 function exercise(key){
  if(!projection.drill(key)){msg('本航次有告警或投影失电，演练暂停');return}
  resetCamera();inDrill=true;stern=!!drills[key].engine
  if(!stern){zoom=.615;tilt=-.045}
 }
 function show(k){
  lastFrame=''
  if(!available())return
  oldStage=command.room.visible
  document.body.classList.add('dpp');ui.hidden=false;command.room.visible=true;release();guide.stop()
  if(Object.hasOwn(drills,k)){look('holo');exercise(k)}
  else look(k)
  q('.fpanel').hidden=!['gate','hold'].includes(k)
 }
 function close(){
  projection.endDrill();inDrill=false
  ui.hidden=true;document.body.classList.remove('dpp');pending='';drag=null
  command.room.visible=oldStage;wake()
 }
 function action(k){
  if(Object.hasOwn(drills,k)){exercise(k);return}
  if(k==='exercise'){
   if(projection.s.drill){projection.endDrill();resetCamera()}
   else exercise('p3')
   return
  }
  if(k==='stern'){
   const next=!stern;resetCamera();stern=next
   projection.action(stern?'stern':'home');return
  }
  if(k in views){look(k);if(k==='holo')q('.fpanel').hidden=true;return}
  if(['spin','xray','home','fold','next'].includes(k)){
   projection.action(k);if(k==='home'||k==='fold')resetCamera()
   wake();return
  }
  if(k==='return'){close();return}
  if(k==='panel'){const a=q('.fpanel');a.hidden=!a.hidden;return}
  if(/^w[012]$/.test(k)){selected=Number(k[1]);return}
  if(k==='left'||k==='right'){d=k==='left'?1:-1;return}
  const l=flag.by(d),tag=d>0?'brP':'brS'
  const stop=({board:'bridge',walkHolo:'brHolo',pm:'emergency',nav:'bow',watch:tag+'systems',walk:tag+'hold'})[k]
  if(stop){
   if(seated()||flag.riding()){msg('先离席，或等候接应交接');return}
   if(dc.s.id==='BR'&&k!=='walk'){msg('舰桥隔离中 · 请从短闸撤离或前往待援室');return}
   if(k==='walk')flag.lineUp(d)
   close();route(stop);if(!guide.walking)guide.toggle();return
  }
  if(['outer','inner','probe','both','cut','block','refill'].includes(k)){
   const key=k+selected+d
   if(pending!==key||performance.now()>until){pending=key;msg('再次点击确认操作 · 将改变本航次设备状态');return}
   pending=''
  }
  let done=false
  if(k==='service')done=windows.service(selected)
  if(['open','close','all','none'].includes(k))done=windows.shield(k==='all'||k==='none'?-1:selected,k==='all'||k==='close')
  if(k in windowStatus)done=windows.fault(selected,k,position())
  if(k==='call')done=flag.custody.reserve(d)
  if(k==='dismiss')done=flag.custody.dismiss(d)
  if(k==='permit')done=flag.custody.grant(d,l.ticket?.id||flag.occupants(d)[0])
  if(k==='resume')done=flag.custody.resume(d)
  if(k==='count')done=flag.count(d)
  if(k==='send')done=flag.dispatch(d,flag.occupants(d)[0])
  if(k==='ack')done=flag.receive(d)
  if(k==='refill')done=flag.replenish(d)
  if(k==='cut'){l.cut=!l.cut;done=true}
  if(k==='manual'){l.manual=!l.manual;done=true}
  if(k==='block')done=flag.block(!flag.isolated())
  msg(done?'指令已执行 · 以现场反馈为准':k==='send'?'核对待援位置、闭锁状态、接收端与保障余量':k==='ack'?'接应舱尚未到站或清点条件不满足':k==='service'?'需先撤出人员、闭合对应装甲并恢复供电':'安全联锁拒绝 · 复核气密、人员与供电')
 }
 ui.addEventListener('click',e=>{if(e.target.dataset.f){action(e.target.dataset.f);last=0}})
 ui.addEventListener('pointerdown',e=>{if(e.target!==ui)return;drag=[e.clientX,e.clientY,pan,tilt];ui.setPointerCapture(e.pointerId)})
 ui.addEventListener('pointermove',e=>{if(!drag)return
  if(view==='holo'){
   projection.action((e.clientX-drag[0])*.009);drag[0]=e.clientX
   tilt=Math.min(.74,Math.max(-.48,drag[3]+(e.clientY-drag[1])*.004));wake();return
  }
  pan=drag[2]-(e.clientX-drag[0])*.003;tilt=Math.min(1,Math.max(-1,drag[3]-(e.clientY-drag[1])*.003));wake()})
 ui.onpointercancel=ui.onpointerup=()=>{drag=null}
 ui.onwheel=e=>{if(e.target===ui)zoom=Math.min(1.4,Math.max(.55,zoom+e.deltaY*.0006))}
 window.addEventListener('keydown',e=>{
  if(ui.dataset.survey==="open")return
  if(!open()&&!(e.shiftKey&&e.code==='KeyB'))return
  e.stopImmediatePropagation();if(!e.repeat&&e.code==='KeyB'&&e.shiftKey){open()?close():show('capt');return}
  if(e.code==='Escape')close()
  if(e.code==='KeyR'){look(view);projection.action('home')}
  if(!e.repeat&&e.code==='KeyH')action('fold')
  if(view==='holo'){
   if(!e.repeat&&e.code==='KeyX')action('xray')
   if(['ArrowRight','ArrowLeft'].includes(e.code)){e.preventDefault();projection.action(e.code==='ArrowRight'?.12:-.12)}
  }
 },true)
 const keyButton=k=>q('[data-f="'+k+'"]')
 function readout(data){
  const {active:a,alerts,powered,time,bus,draw,temp,bridge,monitored,count,watts,rings}=data
  const {xray,spinning,folded,drill}=projection.s
  const table=view==='holo',card=q('.holoData')
  card.hidden=!table&&(!a||!['capt','hall'].includes(view))
  q('.holoControls').hidden=!table
  keyButton('spin').textContent=spinning?'暂停旋转':'自动旋转'
  keyButton('spin').setAttribute('aria-pressed',String(spinning))
  keyButton('xray').setAttribute('aria-pressed',String(xray))
  keyButton('xray').textContent=xray?'实体 X':'透视 X'
  keyButton('fold').textContent=folded?'展开 H':'收起 H'
  keyButton('next').hidden=alerts.length<2
  keyButton('stern').textContent=stern?'全舰':'舰尾'
  keyButton('stern').setAttribute('aria-pressed',String(stern))
  keyButton('exercise').textContent=drill?'结束演练':'故障演练'
  keyButton('exercise').setAttribute('aria-pressed',String(!!drill))
  q('.simBar').hidden=!drill
  q('.nums').hidden=!!drill
  if(drill){
   keyButton(drill).setAttribute('aria-pressed','true')
   card.style.setProperty('--signal','#ff957e')
   q('.holoData small').textContent='独立演练　/　不写入本航次'
   const h=q('.holoData b'),title=data.drill.engine?data.drill.engine+' · 推进器故障':'F04-P · 装甲板受损'
   if(h.textContent!==title)h.textContent=title
   q('.holoData .detail').textContent=''
   return
  }
  if(card.hidden)return
  card.style.setProperty('--signal',a?.plate?'#ff957e':a?'#'+colours[a.level].toString(16):powered?'#7bf3d2':'#f4ba75')
  const status=!powered?'投影失电':folded?'已收起':xray?'结构透视':'舰体投影'
  q('.holoData small').textContent='OLYMPUS  /  '+status+'　'+watts+' W'
  const title=a?severity[a.level]+' '+(alerts.indexOf(a)+1)+'/'+alerts.length+'　'+a.title:powered?'监测正常　'+monitored+' / '+count+' 区':'应急卸载 · 等待复电'
  const h=q('.holoData b');if(h.textContent!==title)h.textContent=title
  q('.holoData .detail').textContent=a?a.detail:''
  const value=(n,d=1)=>Number.isFinite(n)?n.toFixed(d):'—'
  q('.holoData .nums').textContent=table?bus+'　'+value(draw,3)+' MW　'+value(temp)+' K\nBR '+value(bridge)+' kPa　环 '+rings.map(r=>r.run?'运行':'停转').join('/')+'\n主推试车 '+data.engine+' '+value(data.output,0)+'%　T+'+Math.floor(time)+' s':''
 }
 function render(now,data){
  if(!open())return
  if(inDrill&&!data.drill){inDrill=false;resetCamera()}
  command.update(lift.cabin(),windows,dc,grid,true)
  const l=flag.by(d),c=windows.cells[selected]
  if(now-last>120||!last||lastRevision!==projection.s.rev){
   lastRevision=projection.s.rev
   for(const b of ui.querySelectorAll('button'))b.setAttribute('aria-pressed',String([view,'w'+selected,d===1?'left':'right',l.manual?'manual':'',l.cut?'cut':'',flag.isolated()?'block':'',q('.fpanel').hidden?'':'panel'].includes(b.dataset.f)))
   readout(data)
   if(now>until)q('.fmsg').hidden=true
   q('.fread').innerHTML='<span class="fu">'+views[view]+'　/　实时观察</span>　BR '+dc.state('BR').p.toFixed(1)+' kPa　'+(dc.s.id==='BR'?'隔离中':'')+
    '<span class="wide">　'+windows.cells.map(o=>o.name+' '+(o.kind==='sound'?Math.round(o.travel*100)+'%':windowStatus[o.kind])).join('　')+'　·　拖动环视　R 复位　⇧B 收起</span>'
   if(view==='holo')q('.fread').textContent=data.drill?'独立演练　·　可切换 01、02、03 或装甲板':data.active?.plate?'整板标红　·　在装甲测绘中查看破损轮廓':data.active?.engine?'单机故障　·　选「舰尾」查看三联主推':innerWidth<=530?'拖动旋转与俯仰　·　R 复位':'拖动旋转与俯仰　·　滚轮缩放　·　R 复位　·　光圈指示报告分区'
   q('#fglass').textContent=c.name+'　'+windowStatus[c.kind]+'　夹层 '+(c.gap==null?'失信':c.gap.toFixed(1)+' kPa')+'\n装甲 '+Math.round(c.travel*100)+'%　'+(c.test?'保压检漏 '+Math.ceil(c.test)+' s':'双片各 180 mm　净间隙 62 mm')
   q('#flane').textContent=l.name+'　'+(l.feed?'母线':'独立电池')+'　'+(l.manual?'手轮':'电动')+'　'+(flag.isolated()?'X100 隔断':dc.failed('L01B')?'只用主井':dc.failed('L01')?'只用备用井':'双井在位')+
    '\n'+l.p.toFixed(1)+' kPa　气 '+l.air.toFixed(1)+' m³　电 '+l.kwh.toFixed(3)+' kWh\n热 '+l.heat.toFixed(2)+' MJ　单人值守估算 '+Math.floor(remaining(l)/60)+' min\n'+
    '接收岗 '+(l.post?(l.post+(flag.custody.ready(l)?' 到位':' 途中')):'未派员')+(l.permit?' · 已核准':'')+'\\n'+
    (l.ticket?l.ticket.id+' · '+(l.ticket.reason||({out:'接应途中',arrived:'已到站，待接收',received:'已接收，待清点',return:'已清点 · 空舱返回'})[l.ticket.state])+'　X'+l.at[0].toFixed(1):'室内 '+(flag.occupants(d).join('、')||'无人'))+'　已交接 '+l.receipts.length
   last=now
  }
  const a=innerWidth/innerHeight
  if(view==='holo'){
   const fit=data.drill?.plate?1.5:1.10
   const r=zoom*(stern?.413*Math.max(1,.7/a):1.58*Math.max(1,fit/a)),e=(stern?.194:.31)+tilt
   const offset=stern?(622-340)/800:0
   const x=centre[0]+Math.cos(projection.s.yaw)*offset,y=centre[1]-(stern?0:.08),z=-Math.sin(projection.s.yaw)*offset
   cam.position.set(x+Math.cos(.33)*r*Math.cos(e),y+r*Math.sin(e),z+Math.sin(.33)*r*Math.cos(e))
   cam.lookAt(x,y,z);cam.fov=35;cam.aspect=a;cam.updateProjectionMatrix()
  }else{
  const [x,y,z,rx,ry,f]=presets[view]
  cam.position.set(79+z,28.3+y,-(view==='hold'?x*d:x))
  cam.rotation.set(rx+tilt,Math.PI/2+(view==='hold'?ry*d:ry)+pan,0,'YXZ')
  cam.aspect=a;cam.fov=Math.min(109,Math.max(f,2*Math.atan(1.04/a)*180/Math.PI)*zoom);cam.updateProjectionMatrix()
  }
  const key=[view,projection.s.rev,!projection.s.folded&&data.powered&&Math.floor(data.time*(projection.s.spinning?30:data.drill||data.alerts.some(a=>a.plate||a.engine)?24:8)),innerWidth,innerHeight,pan,tilt,zoom,grid.powered('life'),dc.s.id,lift.cabin().open,
   ...flag.lanes.flatMap(x=>[x.side,x.entry,x.exit,x.ticket?.state,x.at[1],x.cut]),
   ...windows.cells.flatMap(c=>[c.travel,c.kind,c.blind])].join('/')
  if(lastFrame===key)return
  lastFrame=key
  cam.layers.set(27)
  const fog=scene.fog,exposure=renderer.toneMappingExposure
  if(view==='holo'&&data.powered&&!projection.s.folded)renderer.toneMappingExposure=exposure*.52
  scene.fog=null
  if(view==='outside')cam.layers.enable(0)
  try{renderer.render(scene,cam)}finally{scene.fog=fog;renderer.toneMappingExposure=exposure}
 }
 return {show,open,render,close,inspect:()=>['holo','capt','hall'].includes(view)}
}
