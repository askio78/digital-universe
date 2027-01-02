import {exercise} from './medicalPlant.js'
import {bypassPlant} from './bypassPlant.js'
import {site06,clearance06,energy06} from './liftLimits.js'

const modes={normal:'进梯换握',reverse:'反向接应',yield:'人机退让',backup:'主梯绕行',dual:'双梯中断',power:'失电困人',link:'05 在途',ring:'R01 停运',door:'前环门锁',bed:'接诊全程',fit:'红色干涉'}
export function seek06(m,action,portion=.18){
 if(!m.drill)return false
 for(let j=0;j<7800;j++){
  const r=m.run,e=r?.step()
  if(e?.action===action&&r.s.t>=portion*e.time&&
     (action!=='bridge'||m.lift06.s.ready))return true
  if(r?.s.stopped||m.s.waiting||m.s.last06)return false
  m.tick(.125)
 }
 return false
}
// Initial station assignments belong exclusively to a separate staffed drill.
// All movement after assembly uses the ship controller and the original graph.
export function trial06(map,key='normal',site='HL28.5shop',shaft='main'){
 if(!Object.hasOwn(modes,key))key='normal'
 const tag=site.slice(0,2),rev=key==='reverse',backup=key==='backup'
 if(backup||key==='yield')shaft='main'
 const src=site.replace('shop',shaft==='main'&&!backup?'wait':'shop')
 const m=exercise(map,src,shaft),{s,dc,crew,lift06:l}=m
 s.demo06=key
 const deck=site.slice(2).replace('shop','')
 s.preview06=site06(tag==='HL'?1:-1,+(backup||shaft==='backup'),+deck)
 if(key==='link'){
  const by=bypassPlant({chart:()=>map,crew,dc,way:{},grid:{powered:()=>true},medical:m,drill:true})
  dc.bypass=by.control
  by.command('dispatch');m.command('reserve',true)
  return m
 }
 if(key==='ring'){
  const allowed=dc.escape.allowed
  dc.escape.allowed=(a,b)=>!(a.plane!==b.plane&&[a.plane,b.plane].includes('R01'))&&allowed(a,b)
  m.command('reserve',true);return m
 }
 if(key==='door'||key==='bed'){
  if(key==='door')m.clinic.person(0,0)
  m.command('reserve',true)
  if(key==='door'){
   m.w.A=1
   s.note='A 门尚未复闭 · 床可预约，发车被锁止'
  }else seek06(m,'roll',.35)
  return m
 }
 for(const i of [3,5,6])crew.list[i].id=rev?'ax316':src
 if(backup||key==='dual')dc.fail(tag)
 if(key==='dual')dc.fail(tag+'B')
 if(key==='yield'){
  const at=map.nodes.get(src),out=at.edges.find(e=>e.to.x===at.x&&Math.abs(e.to.z)>42)
  Object.assign(crew.list[7],{id:src,leg:{id:out.to.id,kind:'walk',total:6,t:2.6,cost:out.cost}})
  s.yield06=true;l.s.robot=5
 }
 m.command('dispatch06',{site:src,shaft,reverse:rev})
 if(key==='yield'){m.tick(.125);return m}
 if(key==='dual')return m
 if(key==='power'&&seek06(m,'drive',.42)){
  l.s.blackout=true;m.tick(2)
 }else if(key==='fit'){
  seek06(m,'lead',.01);s.fit06=true
 }else if(rev)seek06(m,'turn',.04)
 else seek06(m,backup?'roll':'swap',.04)
 return m
}
export function controls06(m,{btn,kv,group,go,live,paused,site,shaft,rate}){
 const {s,lift06:l,run,dc}=m,a=l.s,p=run?.pose(),r=run?.s
 const k=m.q.bed||s.order06||run?.transfer
 const v=run?.transfer?.m||a.site||s.preview06||s.last06?.site||site06(site[1]==='L'?1:-1,+(shaft==='backup'),+site.slice(2,-4))
 const g=clearance06(v,a.alignment),cost=energy06(v.y)
 const car=l.cars.find(c=>c.d===v.d&&c.i===v.i)
 const label=a.phase?a.hold:s.waiting||s.demo06==='link'||s.demo06==='door'&&paused?s.note:s.fit06?'并排干涉 · 禁止过门':
  r?.hold||s.order06?.phase==='muster'&&'原班三人正在集合'||run?.step()?.label||s.last06&&'原班三人交接完成'||'等待医疗派遣'
 const code=site.slice(0,2),bad=k=>dc.failed(k)?'停运':'可用'
 let html='<h4 style="margin-top:4px">'+label+'</h4>'
 if(!live){
  html+=group(Object.entries(modes).map(([k,t])=>btn('demo06/'+k,t,s.demo06===k?'pick':'')))
  if(k||s.waiting)html+=group([btn('pause06',paused?'继续演练':'暂停演练'),btn('speed',rate+'× 速度'),btn('demo06/'+s.demo06,'重演')])
  if(s.demo06==='dual'&&s.waiting)html+=go('fix06','检修备梯 · 空载复测 5 秒')
  if(s.demo06==='door'&&paused)html+=go('release06','复闭并核查发车条件')
 }
 if(a.phase==='stopped')html+=go('rescue06','确认制动与通信 · 接救援电源')
 if(a.phase==='level')html+=go('level06','确认平层及接应 · 复核开门')
 if(a.phase==='rescuing')html+=kv('低速续行','≤ 0.35 m/s')
 if(a.phase)html+=kv('应急用电',a.used.toFixed(2)+' Wh')+kv('人工核准',a.manual+' / 2')
 if(!live&&k&&!a.phase&&run?.transfer)html+=group([['swap','换握'],['roll','机库口'],['drive','升降'],['lead','G04'],['guide','单车'],['rear','G07'],['turn','回转']].map(([k,t])=>btn('step06/'+k,t)))
 html+=group([btn('view06/near','跟随'),btn('view06/top','俯视'),btn('view06/door','门框')])
 if(!live||!k){
  html+='<h4>出发甲板 · '+(live?'现役选择':'重设演练')+'</h4>'
  html+=group(['HL28.5','HL41.5','HR28.5','HR41.5'].map((t,i)=>btn('site06/'+t,['左下','左上','右下','右上'][i],site===t+'shop'?'pick':'')))
  html+=group(['main','backup'].map((t,i)=>btn('car06/'+t,i?'备用梯':'主梯',shaft===t?'pick':'')))
 }
 if(live&&!k&&!s.waiting){
  html+=group([go('order06/out','机库 → 主轴'),go('order06/in','主轴 → 机库')])
  html+='<p>局部转运在 X316 交接。全程接诊由接收台预约单床，须满编且 G06 在左舷机务岗。</p>'
 }
 if(s.order06?.phase==='muster')html+=kv('原班集结',s.escort.length+' / 3')+btn('cancel06','撤销未发车调度')
 if((live||s.note)&&s.note&&s.note!==label)html+='<p style="color:#ffba86">'+s.note+'</p>'
 html+='<h4>'+v.plane+'　/　'+(v.i?'备用梯':'主梯')+'　X'+v.x+'</h4>'
 html+=kv('主梯 · 备用梯',bad(code)+' · '+bad(code+'B'))+kv('厢高 · 门位',car.y.toFixed(2)+' m · '+(car.gate===0?'闭锁':car.gate===1?'平层开启':'动作中'))
 html+=kv('工蚁 · 人员桥',a.unit?(a.clearance?'已清空':'正在退让'):'桥外待位')+kv('担架双锁',p?.locked?'已锁止':'未扣锁')
 html+=kv('G04 / G06 / G07',p?.spec06?'同组在途':s.last06?.at||'待交接')
 html+=kv('05 调度',m.crew.list.some(u=>u.order05)?'占用 G04':k?'医疗占用':'待命')
 html+=kv('前环接收',s.demo06==='ring'?'R01 中断':!m.clinic.ready()?'专排待复核':!m.clinic.sealed()?'双门未闭锁':m.q.bed?'单床已预留':'单床可用')
 html+='<h4>净空及救援储能</h4><p style="color:#ff9398">端握差 '+Math.round(-g.end*1000)+' mm　·　并排过门差 220 mm</p>'
 html+=kv('制动后余量',(g.reserve*1000).toFixed(2)+' mm')+kv('救援可用',a.wh.toFixed(1)+' Wh')+kv('最坏耗电',cost.wh.toFixed(1)+' Wh')
 html+='<p>门外换握，独占人员桥。主轴口固定净宽 1.98 m，分人接应，担架单过。风机与门锁须另核，抵达主轴不计接诊。</p>'
 return {html,label}
}
