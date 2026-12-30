import {version} from './release.js'
import {remaining} from './forePower.js'
import {frontNames} from './forePressure.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {actions} from './zeusPolicy.js'
import {shipTime} from './shipWatch.js'
import {evidence,fresh} from './zeusSignals.js'
import {stations} from './zeusBays.js'

const css=`
body.zaOn > :not(#view):not(#za){visibility:hidden!important}
body.zaOn #view{display:block!important;opacity:1!important;visibility:visible!important;background:radial-gradient(ellipse at 35% 50%,#233948,#081625 55%,#040b12 87%)}
#za{position:fixed;inset:0;z-index:1080;color:#e9f4fa;font:14px/1.56 system-ui,sans-serif;--side:clamp(324px,27vw,410px);text-align:left;--c:#ffad62;letter-spacing:.25px}
#za *{box-sizing:border-box}
#za [hidden],#za[hidden]{display:none!important}
#za.blue{--c:#79d4ff}
#zaView{position:absolute;inset:0 var(--side) 0 0;cursor:grab;touch-action:none}
#zaTop,#zaFoot{position:absolute;left:var(--g);right:calc(var(--side) + var(--g));pointer-events:none}
#zaTop{top:var(--g);display:flex;align-items:flex-start;justify-content:space-between;gap:6px}
#zaHead{padding:0 16px;border-left:3px solid var(--c);background:linear-gradient(90deg,#091522dd,transparent)}
#za h2,#za h3,#za p{margin:0}
#za h2{font-weight:600;font-size:clamp(20px,1.8vw,30px);letter-spacing:2px;margin:1px 0}
#za h3{font-weight:600;font-size:17px}
#za small{color:var(--c);letter-spacing:2px;font:600 11px/1.5 monospace}
#za p,#zaSub{color:#a8c1d3;font-size:13px}
#za strong{color:var(--c);font-weight:600}
#za button{border:1px solid #385464;cursor:pointer;pointer-events:auto;border-radius:5px;background:#102534;color:#d2e1ed;padding:8px 11px;min-height:34px;font:500 13px/1.3 system-ui,sans-serif;letter-spacing:.2px;white-space:normal}
#za button:hover,#za button.on{border-color:var(--c);color:var(--c);background:#1a3545}
#za button.do{background:#ffac61;border-color:#ffbc80;color:#1b1a17;font-weight:700}
#za button.stop{color:#ffb598;background:#38251f;border-color:#99563f}
#za button:disabled{opacity:.48;cursor:default}
#za .zaRow,#zaTabs,#zaKeys{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#zaKeys{justify-content:flex-end;max-width:53%}
#zaFoot{bottom:var(--g);display:grid;gap:10px}
#zaInfo{color:#d0e4ed;padding:7px 12px;border-left:2px solid var(--c);background:linear-gradient(90deg,#071626ed,transparent);font-size:13px;overflow-wrap:anywhere}
#zaPanel{position:absolute;right:0;top:0;bottom:0;width:var(--side);background:#081623fa;border-left:1px solid #344c5b;display:flex;flex-direction:column}
#zaBar{display:flex;align-items:center;justify-content:space-between;padding:19px 18px 10px;gap:4px}
#zaClock,#za time{font:12px monospace;color:var(--ice);letter-spacing:.6px}
#zaTabs{padding:0 16px 14px;border-bottom:1px solid #304958;gap:4px}
#zaTabs button{flex:1 0 19%;padding:6px 3px}
#zaData{padding:0 18px 20px;overflow:auto;overscroll-behavior:contain;flex:1;scrollbar-width:thin;scrollbar-color:#3c5c70 transparent;overflow-wrap:anywhere}
#za .zaBlock{display:grid;gap:9px;border-bottom:1px solid #233b4c;padding:17px 0}
#za .zaKV{display:flex;gap:10px;align-items:baseline;justify-content:space-between;font-size:13px}
#za .zaKV span{color:#a1b7c7}
#za .zaKV b{font-weight:500;text-align:right}
#za .zaMeter{background:#223b4d;height:4px;border-radius:2px;overflow:hidden}
#za .zaMeter div{background:var(--c);height:100%}
#za .zaWarn{color:#ffbb94}
#za .zaLog{font-size:13px;border-left:2px solid #385975;padding:1px 0 1px 10px}
#zaMsg{padding:12px 17px;background:#102738;color:#b9e8ef;font-size:13px;min-height:45px;overflow-wrap:anywhere}
#za.fold{--side:0px}
#za.fold #zaPanel,#za.fold #zaHead,#za.fold #zaFoot{display:none}
#za.fold #zaTop{justify-content:flex-end}
@media(max-width:850px){
 #za{--side:0px;--bottom:48%}
 #zaView{bottom:var(--bottom)}
 #zaPanel{top:auto;left:0;width:100%;height:var(--bottom);border-top:1px solid #38566e}
 #zaFoot{bottom:calc(var(--bottom) + 8px);gap:4px}
 #zaHead{padding:0 7px}#za h2{font-size:16px;letter-spacing:0}
 #za small{font-size:10px;letter-spacing:1px}#zaSub{font-size:10px}
 #za #zaKeys button,#za #zaFoot button{font-size:11px;padding:4px 6px;min-height:27px}
 #zaTop{top:9px}#zaBar{padding:7px 14px}#zaTabs{padding:0 12px 6px}#zaInfo{font-size:11px;padding:4px 6px;max-height:41px;overflow:hidden}
 #zaMsg{padding:7px 14px;min-height:32px}#zaData{padding:0 14px 14px}
 #za .zaBlock{padding:11px 0;gap:6px}#za.fold{--bottom:0px}
}
@media(max-height:540px) and (min-width:650px){
 #za{--side:290px;--bottom:0px}
 #zaPanel{left:auto;top:0;width:var(--side);height:100%}
 #zaHead small,#zaSub{display:none}
 #zaKeys{max-width:60%}#zaInfo{font-size:11px}#zaTop{top:8px}
}
`
const tabs={orders:'调度',safety:'直报',plants:'舱务',rescue:'救援',power:'保障',trim:'配平',signals:'全舰',log:'记录'}
const esc=v=>String(v??'—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const btn=(op,t,cl='',disabled=false)=>`<button data-za="${op}" class="${cl}" ${disabled?'disabled':''}>${esc(t)}</button>`
const row=(...v)=>`<div class="zaRow">${v.join('')}</div>`
const kv=(a,b)=>`<div class="zaKV"><span>${esc(a)}</span><b>${esc(b)}</b></div>`
const section=(k,t,...data)=>`<div class="zaBlock"><small>${esc(k)}</small><h3>${esc(t)}</h3>${data.join('')}</div>`
const para=t=>`<p>${esc(t)}</p>`
const bar=q=>`<div class="zaMeter"><div style="width:${Math.max(0,Math.min(100,q*100))}%"></div></div>`
const line=r=>`<div class="zaLog"><time>${shipTime(r.time)} · ${r.id?'#'+r.id+'  ':''}${esc(r.by||'ATHENA')}</time><br>${esc(r.msg)}</div>`
export function zeusDesk({scene,renderer,d,change,chooseRoute,release,guide,wake,available}){
 const z=d.zeus,s=z.s,c=d.cores,audit=z.audit,A=audit.s
 const style=document.createElement('style');style.textContent=css;document.head.append(style)
 const host=document.createElement('div');host.id='za';host.hidden=true
 const $=n=>host.querySelector('#za'+n)
 host.innerHTML=`<div id="zaView"></div><div id="zaTop"><div id="zaHead"><small id="zaCode"></small><h2 id="zaTitle"></h2><div id="zaSub"></div></div>
 <div id="zaKeys">${btn('reset','复位')}${btn('fold','收起 F2')}${btn('close','返回母舰 ×')}</div></div>
 <div id="zaFoot"><div id="zaInfo"></div><div id="zaScene"></div></div>
 <div id="zaPanel"><div id="zaBar"><h3>舰长指挥台</h3><time id="zaClock"></time></div><div id="zaTabs"></div><div id="zaData"></div><div id="zaMsg" role="status"></div></div>`
 document.body.append(host)
 const cam=new T.PerspectiveCamera(39,1,.05,220),orbit=new OrbitControls(cam,$('View'))
 orbit.enablePan=true;orbit.minDistance=2;orbit.maxDistance=115;orbit.enableDamping=true
 let redraw=true,previous=''
 orbit.addEventListener('change',()=>{redraw=true})
 let tab='orders',idx=0,stamp=-1,pressed=false,zoom=0,last='',notice='',page=0,readA=false
 const open=()=>!host.hidden
 const set=(id,v)=>{const n=$(id);if(n.textContent!==v)n.textContent=v}
 function reset(){
  redraw=true
  const b=c.bays[idx]||c.bays[0],{x,d:sign}=b
  const r=$('View').getBoundingClientRect()
  const aspect=r.width/Math.max(1,r.height)
  cam.layers.set(idx===2?1:10+idx)
  orbit.maxDistance=tab==='trim'?2300:115
  cam.far=tab==='trim'?4100:220
  if(tab==='trim'){
   const scale=Math.max(1,1.96/aspect)
   cam.layers.set(0);cam.fov=34
   cam.position.set(zoom?1050:340+154*scale,zoom?0:269*scale,zoom?0:589*scale)
   orbit.target.set(340,-5,0)
  }else if(tab==='power'&&idx<2){
   const scale=Math.max(1,1.75/aspect)
   if(zoom){
    cam.layers.enable(10);cam.layers.enable(11)
    cam.fov=42;cam.position.set(119+24*scale,13+54*scale,74*scale);orbit.target.set(119,13,0)
   }else{
    cam.fov=43;cam.position.set(x-7*scale*sign,8*scale,(12+7*scale)*sign);orbit.target.set(x,-.48,11.9*sign)
   }
  }else if(tab==='rescue'&&idx<2){
   const u=b.short.x,scale=Math.max(1,1.62/aspect)
   if(zoom){
    cam.layers.enable(10);cam.layers.enable(11)
    cam.fov=36;cam.position.set(132+8*scale,52*scale,42*scale);orbit.target.set(132,-1,0)
   }else{
    cam.fov=41;cam.position.set(u+11*scale*sign,13*scale,sign*(5-9*scale));orbit.target.set(u+2.5*sign,-.18,sign*4.3)
   }
  }else if(idx===2){
   cam.fov=92;cam.position.set(97.32,30.29,0);orbit.target.set(90.2,30.04,0)
  }else if(zoom){
   cam.fov=45;cam.position.set(x-2.1*sign,.78,sign*5.22);orbit.target.set(x+.4*sign,-.48,sign*9.25)
  }else{
   cam.fov=36
   const scale=Math.max(1.10,1.84/aspect)
   cam.position.set(x+sign*6.25*scale,-.42+7.92*scale,sign*(6.8-9.95*scale))
   orbit.target.set(x,-.58,sign*6.98)
  }
  orbit.update();cam.updateProjectionMatrix()
 }
 function show(i=0,key=i===1?'safety':'orders'){
  if(host.hidden){release();guide.stop();host.hidden=false;document.body.classList.add('zaOn')}
  idx=i;tab=key;page=0;zoom=0;notice='';host.classList.toggle('blue',i===1)
  $('Data').scrollTop=0;controls();setFold();reset();paint()
 }
 function close(){
  host.hidden=true;host.classList.remove('fold');release();document.body.classList.remove('zaOn');wake()
 }
 function route(id){
  close();chooseRoute(id)
  if(guide.target?.id===id&&!guide.walking)document.getElementById('routeGo')?.click()
 }
 function status(){
  return s.manual?'人工接管':!s.link?'舰长链路中断':s.check?'待核账交回':s.paused?'暂停下单':s.auto?'自主巡查中':'舰长在控'
 }
 function actionsView(){
  let html=section('01   /   ZEUS',status(),
   kv('电力余量',evidence(d).reserve+' MW'),kv('在岗监护',d.crew.list.filter((_,i)=>d.crew.onPost(i)).length+' / '+d.crew.list.length+' 人'),
   row(btn('ctl:take','人工接管','stop',s.manual),btn('ctl:pause',s.paused?'继续派工':'暂停派工'),btn('ctl:revoke','撤销授权')))
  if(s.check||s.manual)html+=handover()
  for(const r of s.pending)html+=section('等待裁决   /   #'+r.id,actions[r.kind].title,
   para('宙斯建议执行 · '+r.hold),para('剩余 '+Math.max(0,Math.ceil(120+r.at-s.now))+' 秒'),
   row(btn('ctl:cancel:'+r.id,'驳回','stop'),r.kind==='reserve'?btn('ctl:approve:'+r.id,'批准本单','do'):btn('ctl:retry:'+r.id,'排除原因后复核')))
  if(s.active.length)html+=section('现场执行','等待签回',...s.active.map(r=>kv('#'+r.id,actions[r.kind].title)))
  html+=section('Ⅰ   /   日常授权','常规作业',
   para('沿用真实设备。L04 由 G04 监护，02 号板只取证，医疗仅召回和预留。'),
   row(btn('job:scan','复查 01 架','do'),btn('job:ant','L04 巡检'),btn('ctl:auto',s.auto?'停止巡查':'自动巡查')),
   row(btn('job:guard','02 号板取证'),btn('job:medical','召回护送组')),
   row(btn('ctl:routine',s.routine?'收回常规权限':'开放常规权限'),btn('ctl:rescue',A.rescue?'解除 G04 预留':'预留 G04 救援')))
  const valid=s.grant?.left&&s.grant.end>s.now
  return html+section('Ⅱ   /   单次预授权','Z 备用泵',
   para(valid?'有效期还剩 '+Math.ceil(s.grant.end-s.now)+' 秒':'每次授权限 5 分钟内使用一次，结束后回报。'),
   row(btn('ctl:grant','授权 1 次','',!!valid),btn('job:cool','启动 60 秒')))+
   section('Ⅲ   /   舰长逐单批准','储备与出航',
    para('A 泵占用 2 kW，运行 180 秒。01 仍为试泊，批准也不能绕过联锁。'),
    row(btn('job:reserve','申请 A 储备泵'),btn('job:depart','核对 01 离泊')))+
   section('Ⅳ   /   舰长专属','权限与链路',row(btn('ctl:lost',s.link?'模拟舰长失联':'恢复联系'),btn('job:control','检验越权拦截')))
 }
 function handover(){
  const u=s.inventory
  return section('BR   /   交接','核对后才可交回',u?para(u.people)+kv('原批 / 在途',u.b1+' / '+u.inTransit+' kg')+kv('医疗 / 医材',u.medical+' / '+u.kits)+kv('设备与原单',u.status.join(' · ')+' / '+u.current.length+' 单')+para(u.plate+' · '+u.lot):para('核对人员位置、在途设备和资源。授权不转移，旧单不重发。'),
   ...c.bays.map(b=>kv(b.id+' 舱 · 清点',b.persons+' 人 · '+(c.pending(b)?'撤离未完成':b.cleared?'已撤出 #'+b.cleared:'无受困记录'))),
   para(change.blocker()||(u&&!change.mayReturn()?'条件变化 · 重新核对':'复通须双舱各保有 1,800 秒应急电热余量。')),
   row(btn('ctl:inspect','核对实况'),btn('ctl:return','确认交回','do',!change.mayReturn())))
 }
 function plant(){
  const b=c.bays[idx===1?1:0],q=b.i
  return section('PM   /   '+b.id+' · '+b.mode,b.label+'独立设备',
   kv('支路实供',((d.grid.s.feeds[b.feed]?.actual||0)*1000).toFixed(1)+' kW'),kv('可用电量',b.cell.toFixed(3)+' / '+(b.battery*.8).toFixed(1)+' kWh'),
   bar(b.cell/(b.battery*.8)),kv('失电失冷可保',change.endurance(b)+' 秒 · 静态估算'),kv('蓄热',b.heat.toFixed(2)+' / '+b.buffer+' MJ'),bar(b.heat/b.buffer),
   kv('冷源 / 储备泵',(b.cold?b.cool+' kW':'停冷')+' / '+Math.ceil(b.boost)+' s'),
   row(btn('ctl:cut:'+q,b.online?'停用'+b.label:'接通保安','stop'),btn('ctl:restart:'+q,'人工复位'),btn('ctl:feed:'+q,d.grid.s.isolated.has(b.feed)?'合闸':'断路')),
   row(btn('ctl:cold:'+q,b.cold?'隔离冷源':'恢复冷源'),btn('ctl:tray:'+q,b.open?'收回托盘':'抽盘 1.10 m')),
   para('失电后只保告警与保护。恢复电热，再人工复位、核账和交回。'))+
   section('DC   /   主轴双闸','人员与撤离',
    kv('在舱 / 独立余氧',b.persons+' 人 · '+c.seconds(b)+' 秒'),
    kv('可用出口',c.exits(b)+' / '+(b.short.armed?3:2)+' · '+(b.occupants.join('、')||'空舱')),
    para(c.warning(b)||(b.cleared?'撤出清点 #'+b.cleared+' 已登记 · 独立氧未补充':'单口故障时原路改道，双口封闭时就地待援。')),
    ...b.locks.map(l=>kv(l.id+' · '+l.p.toFixed(1)+' kPa',l.failed?'关闭':l.outer?'外门动作':l.inner?'内门动作':'双门闭锁')),
    row(...b.locks.map(l=>btn('seal:'+l.id,l.id+(l.failed?' 复通':' 停用'))),btn('seal:axis',c.s.sealed?'主轴复通':'主轴封闭','stop')),
    para('复通后经可用前室步行返回主轴。人员撤出后重新核对，传送不能代替撤离。'),
    row(btn('route:ax118','步行至 X118'),btn('ctl:hard','就地硬停','stop')))+
   (s.manual||s.check?handover():'')+section('COMMS   /   指挥链','故障复核',row(btn('ctl:lost',s.link?'模拟失联':'恢复联系'),btn('ctl:mute',s.mute?'恢复采样':'中断 Z 采样')))
 }
 function trimView(){
  const t=d.balance,s=t.state,r=t.read(),f=r.forces
  const n=x=>x.toLocaleString('zh-CN',{maximumFractionDigits:3})
  const bt=(key,label)=>btn('trim:'+key,label)
  return section('MASS   /   X340',s.active?'配载试算 · 未改现役':'全舰配平 · 随舰时取数',
   kv('模型质量',n(r.total)+' t'),
   kv('重心 X / Y / Z',r.cg.map(n).join(' / ')+' m'),
   kv('横向质量矩',n(r.first[2])+' t·m'),
   kv('新增预算 / 支座峰值',n(t.proof.added)+' t · '+n(t.proof.peak*100)+'%'),
   para('实装坐标与 K1 目录、在位和库存联动。干船、燃料、子舰及人员质量含假设。坐标为仿真估值，不能作为实测放行。'),
   row(bt('rise','弧底 '+r.rise+' m'),bt('mask','在位 '+[1,2,4].map((v,i)=>r.mask&v?'0'+(i+1):'—').join(' '))),
   row(bt('bays','机库 '+(s.active?['空','左满','右满','双满'][r.bays]:'现役')),bt('omit',s.active&&s.omit?'K1 空置':'K1 当前'),bt('live','回到实况')))+
   section('TRIM   /   三机分配','按推力线抵消偏矩',
   ...f.shares.flatMap((q,i)=>[kv('推进器 0'+(i+1),n(q*100)+'%'),bar(q)]),
   kv('等推力偏矩',n(f.rawMoment)+' kN·m'),kv('分配后残差',n(f.residual)+' kN·m'),
   kv('总推力上限',n(f.headroom*100)+'%'),
   para('三机按安装点分配，保持合力。试算不控制实体。联动只调整现役模拟喷流，超限或损管期间停用。'),
   row(bt('mix',s.mix?'解除模拟联动':'模拟喷流联动'),bt('report','导出 192 工况')))+
   section('INERTIA   /   t·m²','重心惯量张量',
    ...r.tensor.map((v,i)=>kv(['Ixx','Iyy','Izz','Ixy','Ixz','Iyz'][i],n(v))),
    kv('环系角动量估值',n(r.angularX)+' t·m²/s'),
    para('保留母港 C 与 B1。新增包独立支撑，机位、备用包络和空槽不计重。'))
 }
 function energyView(){
  const b=c.bays[idx],l=b.short,p=c.power,q=p.lines[idx],e=change.endurance(b)
  const button=(k,t,cls)=>btn('branch:'+k,t,cls)
  return section('POWER   /   '+b.id,b.label+' · '+b.mode,
   kv('可用电量',b.cell.toFixed(3)+' / '+(b.battery*.8).toFixed(2)+' kWh'),bar(b.cell/(b.battery*.8)),
   kv('可吸收热量',(b.buffer-b.heat).toFixed(2)+' / '+b.buffer+' MJ'),bar(1-b.heat/b.buffer),
   kv('失电失冷可保',(!b.loop?'停流':e+' s')+' · '+b.hold+' kW'),
   kv(l.id+' 预扣六轮动作',remaining(l)+' s'),
   para((e<1800||remaining(l)<300?'低于复归条件 · 保留救援。':'')+(idx?'独立循环和 18 MJ 热储。原电池已替换。':'本地保安。主电或主泵失去后停止派工。')),
   row(btn('ctl:feed:'+idx,d.grid.s.isolated.has(b.feed)?'合闸':'切断主供'),btn('ctl:cold:'+idx,b.cold?'断主冷却':'恢复主冷'),btn('ctl:restart:'+idx,'人工复位')),
   row(idx?button('loop',b.loop?'停独立泵':'复位独立泵'):'',button('gate',l.breaker?'隔离短闸电源':'短闸复电')))+
   section('FIRE   /   '+(idx?'右舷 X94':'左舷 X90'),'分舷隔离与直报',
    ...p.lines.map((a,i)=>kv((i?'A':'Z')+' · '+(a.fire?'火区':a.tested?'监视中':'待检查'),(a.fuse?'馈电接通':'熔断')+' / '+(p.data(i)?'光路正常':'光路断开'))),
    para(p.local.failure||'按本舷注入故障。灭火后冷却 18 秒，再验封、复接光路和馈电，最后回舱务复位。'),
    row(button('fire','本舷失火','stop'),button('fight','灭火'),button('test',q.temperature?'冷却 '+Math.ceil(q.temperature*18)+' s':'验封绝缘')),
    row(button('optic',q.optic?'断光路':'复通光路'),button('fuse',q.fuse?'断馈电':'复通馈电')),
    kv('桥端报告',p.data(1)&&['保安','运行'].includes(c.bays[1].mode)?'A 独立直报':'失去 A · 不允许代报'),
    para('双网断开时就地保全。至 X100、118 或 161 的现场按钮硬停，不能反向授权。'),
    row(btn('route:ax'+l.stop,'前往 X'+l.stop),btn('ctl:hard','就地硬停','stop')),
    ...q.records.slice(0,3).map(r=>para(shipTime(r.time)+' '+r.msg)))
 }
 function rescueView(){
  const b=c.bays[idx]||c.bays[0],l=b.short,z=c.front.zones[b.i],v=c.front.state
  const fb=(k,t,cls)=>btn('fault:'+k,t,cls),rb=(k,t,cls)=>btn('assist:'+k,t,cls)
  return section('FORE   /   '+z.id+'     ·     X'+z.x+'–'+(z.x+20),b.label+'  ·  '+frontNames[z.phase],
   kv('舱压 / 氧分压',z.p.toFixed(1)+' / '+z.o.toFixed(1)+' kPa'),bar(z.p/101),
   kv('相对烟量 / 传感',(100*z.smoke).toFixed(2)+'% · '+(z.signal?'在线':'失联')),
   kv('保压 / DC 余气',Math.min(5,z.timer).toFixed(1)+' s · '+d.pressure.s.gas.toFixed(1)+' m³'),
   para(v.note),
   z.phase==='normal'?row(fb('leak','前轴失压','stop'),fb('smoke','烟侵','stop'),fb('jam',v.jam?'修复中闸':'中闸卡开')):
    row(fb('repair','封堵 / 排烟'),fb('sensor',z.signal?'断传感':'恢复探测'),fb('check','复核'),fb('release','确认复通','do')))+
   section(l.id+'   /   RESCUE     ·     X'+l.x,'向'+(b.i?'舰尾':'舰首')+'接应  ·  X'+l.stop,
    kv('短闸',l.failed?'落点隔离':l.drill?'联动演练':c.available(l)?'授权单列':l.receiver?'已接应':'闭锁待命'),
    kv('在舱 / 可用氧',b.persons+' 人 · '+Math.floor(b.air)+' 人秒'),
    kv('内 / 外门',Math.round(100*l.inner)+'% / '+Math.round(100*l.outer)+'%'),
    para(l.report),
    row(rb('oxygen',l.spare?'① 接氧验收':'已验氧'),rb('receiver',l.receiver?'撤回接应':'② 确认接收员'),rb('arm',l.armed?'解除授权':'③ 授权短闸','do')),
    row(btn('route:ax'+l.stop,'步行至 X'+l.stop,'do'),rb('receipt','安全端签收'),rb('fail',l.failed?'落点复测':'落点失效')),
    kv('待接应',l.waiting.join('、')||'无'),kv('已到 / 已签收',l.arrived.length+' / '+l.received.length),
    para('失压前先步行进舱。单列等候双门互锁。撤出后须到接应点签收，再解除授权、撤回接应并复通。'))+
   section('TEST   /   空舱联动','不计入真实人员回执',
    l.drill?bar(l.drill.time/(l.drill.cart?234:270)):'',
    row(rb('six','单列 6 人'),rb('cart','双护送担架'),rb('abort','停止演练')),
    para('空舱完成接氧、接应和授权后可测试门序。人员占用或失去保障时停止。切换画面后仍按舰时运行。'))
 }
 function safety(){
  const e=evidence(d)
  return section('02   /   ATHENA','直报舰长 · '+A.unread+' 条未阅',
   para(A.alarm||'未发现活动告警。专业复通与患者签收由现场负责。'),
   row(btn('ctl:ack','已阅'),btn('ctl:rescue',A.rescue?'解除 G04 预留':'预留 G04 救援'),btn('job:ant','申请 L04')))+
   section('复核依据','三条责任链',kv('B1 已收 / 在途',e.kg+' / '+e.transit+' kg'),kv('02 号板',e.plate),kv('AS / 医材',e.medical+' · '+e.kits+' 套'),
    kv('G11 备岗',e.cert?'已由 G08 核准':'未获 G08 签发'),para('G04 与 G07 护送，G08 接收。宙斯与雅典娜均无代签权。'))+
   section('独立通道','最近报告',...A.log.slice(0,7).map(line),btn('tab:log','全部记录'))
 }
 function logs(){
  const a=readA?A.log:s.log
  return section('BR   /   证据','交班与追溯',
   row(btn('zlog','调度 '+s.log.length,!readA?'on':''),btn('alog','监督 '+A.log.length,readA?'on':''),btn('save','保存双份'),btn('load','读旧记录')),
   para('只存本地证据。读取不恢复权限、库存或在途控制。'),btn('export','导出完整工单 JSON'))+
   (s.files||[]).map(f=>section('历史 '+f.id,new Date(f.stamp).toLocaleString(),...f.log.slice(0,5).map(line))).join('')+
   section('舰时   /   '+(page+1),'责任记录',...a.slice(page*12,page*12+12).map(line),
    row(btn('prev','上一页','',!page),btn('next','下一页','',(page+1)*12>=a.length)))
 }
 function paint(){
  const b=c.bays[idx],source=idx===1?A.feed:s.feed
  set('Code',idx===2?'OLYMPUS–01     /     BR':(idx?'ATHENA    /    A':'ZEUS    /    Z')+'     ·     V'+version)
  set('Title',idx===2?'舰桥  ·  指挥席':idx?'雅典娜  ·  独立监督':'宙斯  ·  核心调度')
  set('Sub',b?(b.d>0?'左舷':'右舷')+'  X'+b.x+'　/　'+b.mode+'　/　'+(b.drawer*1.1).toFixed(2)+' m':status())
  if(tab==='trim'){
   set('Code','OLYMPUS–01     /     TRIM')
   set('Title','全舰配平  ·  推力与惯量')
   set('Sub','X 向舰尾   /   Y 向舰背   /   Z 向左舷     ·     工程试算')
  }
  set('Clock',shipTime(s.now)+'  舰时')
  set('Info',A.alarm||'Z  '+c.bays[0].mode+'　 /　 A  '+c.bays[1].mode+'　 /　 '+status()+'　 ·　 '+(s.active.length+' 单执行中'))
  set('Msg',notice||s.note||'舰长拥有最高指挥权 · 点选任务可查看回执')
  if(pressed)return
  const html=tab==='orders'?actionsView():tab==='safety'?safety():tab==='plants'?plant():tab==='trim'?trimView():tab==='power'?energyView():tab==='rescue'?rescueView():tab==='log'?logs():
   section('TELEMETRY   /   '+source.length,'专业系统只读汇总',para((idx===1?'A 独立直读':'Z 现场采样')+' · 3 秒后失效。折叠面板不影响运行。'))+
    source.map(r=>section(r.id+'   /   '+(fresh(source,r.id,s.now)?shipTime(r.time):'过期或缺失'),r.value,para(r.owner+' · '+r.stop))).join('')
  if(html!==last){
   const el=$('Data'),y=el.scrollTop,focus=document.activeElement?.dataset?.za
   el.innerHTML=last=html;el.scrollTop=y
   if(focus)el.querySelector('[data-za="'+focus+'"]')?.focus({preventScroll:true})
  }
 }
 function controls(){
  $('Tabs').innerHTML=Object.keys(tabs).map(k=>btn('tab:'+k,tabs[k],tab===k?'on':'')).join('')
  $('Scene').innerHTML=row(...['宙斯','雅典娜','舰桥'].map((t,i)=>btn('scene:'+i,t,i===idx?'on':'')),idx===2?'':btn('zoom',tab==='trim'?zoom?'全舰':'尾视':tab==='power'?zoom?'近看':'看线束':tab==='rescue'?zoom?'近看':'看全轴':zoom?'全舱':'近看'),btn('route:'+(stations[idx]||'bridge'),'步行前往','do'))
 }
 function render(now){
  if(now-stamp>250||stamp<0){paint();stamp=now}
  const v=$('View').getBoundingClientRect()
  if(v.width<1||v.height<1)return
  cam.aspect=v.width/v.height;cam.updateProjectionMatrix();orbit.update()
  // Telemetry and ship time are independent of the cutaway. Refresh on
  // changed geometry or camera motion, including an opposite-side rescue.
  const key=tab==='trim'?Math.floor(now/125):idx===2?Math.floor(now/1600):
   c.s.revision+' / '+c.bays.map(b=>[b.mode,b.drawer,b.short.drill?.time,
    ...[...b.locks,b.short].flatMap(l=>[l.inner,l.outer])].join(',')).join('|')
  if(key===previous&&!redraw)return
  previous=key;redraw=false
  const fog=scene.fog,background=scene.background
  renderer.setViewport(v.left,innerHeight-v.bottom,v.width,v.height)
  try{
   scene.fog=null;scene.background=null
   renderer.render(scene,cam)
  }finally{
   scene.fog=fog;scene.background=background
   renderer.setViewport(0,0,innerWidth,innerHeight)
  }
 }
 function fold(){
  host.classList.toggle('fold');setFold();reset()
 }
 function setFold(){host.querySelector('[data-za="fold"]').textContent=host.classList.contains('fold')?'展开 F2':'收起 F2'}
 $('View').ondblclick=()=>{zoom=0;reset()}
 host.onpointerdown=e=>{pressed=!!e.target.closest('button')}
 for(const k of ['pointerup','pointercancel'])window.addEventListener(k,()=>{pressed=false})
 host.onclick=e=>{
  const op=e.target.closest('button')?.dataset.za
  if(!op)return
  const [k,u,arg]=op.split(':')
  notice=''
  let ok=true
  if(k==='close')return close()
  else if(k==='fold')return fold()
  else if(k==='reset'){zoom=0;reset()}
  else if(k==='zoom'){zoom=1-zoom;reset();controls()}
  else if(k==='route')return route(u)
  else if(k==='scene'){show(+u,tab==='plants'||tab==='signals'||['rescue','power'].includes(tab)&&+u!==2?tab:undefined);return}
  else if(k==='tab'){if(idx===2&&['rescue','power'].includes(u))return show(0,u);tab=u;zoom=0;reset();page=0;readA=idx===1;$('Data').scrollTop=0;controls()}
  else if(k==='job'){ok=z.issue(u);if(s.pending.length&&tab==='orders')$('Data').scrollTop=0}
  else if(k==='ctl')ok=change.run(u,arg==null?undefined:+arg)
  else if(k==='trim'){
   if(u==='report'){
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(d.balance.export(),null,1)],{type:'application/json'}))
    a.download='Olympus-0502-balance.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
   }else d.balance.change(u)
  }
  else if(k==='branch'){ok=change.run(k,[idx,u]);notice=ok?c.power.local.failure:'隔离未解除，先核对冷却、验封和闸口'}
  else if(k==='fault'||k==='assist'){
   ok=change.run(k,[idx,u])
   notice=k==='fault'?c.front.state.note:c.bays[idx].short.report
  }
  else if(k==='seal')ok=change.run(k,u)
  else if(k==='save'||k==='load')ok=change.archive(k==='load')
  else if(k==='prev'||k==='next')page+=k==='prev'?-1:1
  else if(k==='alog'||k==='zlog'){page=0;readA=k==='alog'}
  else if(k==='export'){
   const data={version:'0.51.1',shipTime:s.now,orders:[...s.active,...s.pending,...s.history],log:s.log,athena:A.log,actual:change.snapshot()}
   const link=document.createElement('a');link.download='Olympus-0502-command.json'
   link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
  }
  if(ok&&k==='ctl'&&u==='take')$('Data').scrollTop=0
  if(!ok&&!notice)notice=k==='job'&&s.link||u==='return'?s.note:u==='hard'?'限本人在 X100、118、161 现场操作':'条件不满足 · 请核对链路、电热和门位'
  paint();wake()
 }
 window.addEventListener('keydown',e=>{
  if(!open()){
   if(e.shiftKey&&e.code==='KeyZ'&&!e.repeat&&available()){e.preventDefault();e.stopImmediatePropagation();show(c.locate(d.position()).b?.i??0)}
   return
  }
  e.stopImmediatePropagation()
  if(e.code==='Escape')host.classList.contains('fold')?fold():close()
  if(e.code==='F2'){e.preventDefault();fold()}
 },true)
 window.addEventListener('resize',()=>{if(open())reset()})
 return {show,open,render}
}
