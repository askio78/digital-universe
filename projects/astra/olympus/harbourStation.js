import {harbourPractice} from './harbourPractice.js'
import {harbourRig} from './harbourRig.js'
import {titles} from './portTransit.js'

const modes={live:'现役',in:'中央 01',port:'左舷 02',star:'右舷 03',loss:'离泊中止',clear:'原车接回',power:'失电待援',neck:'双端巡检'}
const views={follow:'跟随',all:'总览',neck:'短颈',room:'接收舱',shell:'舰体',top:'俯视'}
const names=['01 探索','02 登陆','03 资源']
const good=b=>b?'lit04':'fault04'
const pct=v=>Math.round(v*100)+'%'
const compact=n=>Number.isFinite(n)?n.toFixed(2):'失证'
export const station10={name:'母港登舰与救援',zone:'L03   /   C · 三泊位',create(root,env){
 const ops=env.devices.portOps,rig=harbourRig(root,ops,env.harbour)
 return {modes,views,open(mode){
  const live=mode==='live'
  let a=live?{live,m:ops,p:env.devices.lift.s,i:0}:harbourPractice(mode)
  let choose=null
  function focus(){
   const {s}=a.m,t=s.trip
   const target=s.stop.match(/^(?:ship|dock)([012])$/)
   if(live)a.i=choose??t?.ship??t?.aim??(target?+target[1]:s.stop==='port'?1:s.stop==='starboard'?2:0)
   else a.i=a.w.i
   return a.i
  }
  const clock=()=>live?env.homeWatch.s.seconds:a.w.time
  function read(){
   const {m,w,p}=a,{s,gate}=m,t=s.trip,i=focus()
   const r=gate.read(i),end=t?.home||t?.end,here=m.aboard()
   const incident=t?.alarm,hold=incident&&gate.review()
   const threat=incident||w?.issue||(!t?.retreat&&!t?.leaving?r.fault:'')
   const phase=incident?t.brake?'紧急制动 · 保留原车':hold?'原位待援 · '+hold:'已停稳 · 等待接应复核':
    t?.retreat?'原车接回 · '+titles[end]:t?t.align<t.grip?'移向中央扶手':t.open?
     (t.elapsed<1?'站门与车门复闭':'到站开门 · '+titles[end]):'运行中 · '+titles[end]:
    w?.issue|| (w?.returning&&w.done?'返回主轴 · 已清场':s.stop.startsWith('ship')?'已到接收舱 · 内舱封闭':
     m.inside()||!live?titles[here||s.stop]:'主轴 · 等候本人到场')
   const orders=[],outside=!m.near()&&!m.inside()
   if(incident){
    if(!live&&!w.main)orders.push(['power','恢复保安供电','go'])
    orders.push(['rescue','复核退路 · 原车接回','go'])
   }else if(t&&!t.retreat){
    orders.push(['stop','中止接驳'])
    if(t.aim!=null)orders.push(['launch','提交离泊请求'])
   }else if(w?.done&&!w.returning)orders.push(['back','沿原路回主轴','go'])
   if(live)orders.push(['i0','01'],['i1','02'],['i2','03'],['auto','随人'])
   else for(const h of [18,24,30])if(h!==s.fit.rise)orders.push(['rise'+h,h+' m 重演'])
   const height=s.fit.rise,power=live?env.grid.bus():w.crew?'演练 · 有电':'演练 · 断电'
   const point=t?t.at:m.carAt(i).at,photo=mode==='neck'
   const steps=m.gate.records,reason=steps[0]?.event
   const text=incident?incident+'。'+(hold||'未解除占用。核对原位、原车与保安电源后才能接回。'):
    t?.retreat?'沿同一段轨道接回，未到安全站前不得复派。':
    photo?'检修层两端分别到场登记。只有人员退出、泊位全部锁定、供电正常才允许换装。':
    w?.done||s.stop.startsWith('ship')?'终点仅限已开放接收舱。原车离开前保持泊位锁止。':
    i?'L03 进入同舷站，步行 25 m 后换登舰梯。来电后仍需本人复核。':'L03 经弧顶厅、下弧和中央站。双锁、均压、接收许可缺一项即停。'
   return {phase,orders,fault:!!threat,wait:!!t||w?.returning&&!w.done,note:text,
    metric:photo?'短颈巡检 · '+s.checks.filter(Boolean).length+' / 2':names[i]+'　'+(incident?'接驳保持':m.status(i)),
    progress:t?t.distance/t.length:w?.done||s.stop==='ship'+i?1:0,
    badge:t?t.distance.toFixed(1)+' / '+t.length.toFixed(1)+' m':height+' m · '+(live||height===24?'装配':'轨迹'),
    hint:live?'选下方实走。E 中止，R 核实接回，Shift + Y 重开通行台。':
     height===24?'独立演练 · 24 m 基准外形，选择其他高度从入口重演。':'本档演练只看轨道与通行空间，隐藏未核对的外形。',
    rows:[['前锁 / 后锁',(r.fore?'锁定':'失证')+' / '+(r.aft?'锁定':'失证'),good(r.fore&&r.aft)],
     ['密封 / 压差',(r.sleeve?'接通':'未接')+' · '+compact(r.delta)+' kPa',good(r.clear&&r.sleeve)],
     ['接收端',r.fault|| (r.busy?'本次占用':'可接收'),good(!r.fault)],
     ['前架 / 后架',s.checks.map(f=>f?'已核':'待核').join(' / ')],
     ['车位 Y',point[1].toFixed(2)+' m'],['乘员高度',outside?'未入港':p.y.toFixed(2)+' m'],
     ['车速 / 门',Math.abs(t?.speed||0).toFixed(2)+' m/s · '+pct(t?t.open:m.carAt(i).open)],
     ['交通与供电',power],
     ['扫掠最小余量','车 ≥ 24.9 · 人 50 mm','hold04'],
     ['门扇硬间隙','车 3 · 站 4 mm','hold04']],
    alert:threat||reason||'',rules:'先核本人、退路与接收端。物资走 B1。01 的冷移试载值只用于中央。检查点停在登舰前。',
    links:[['pc-axis','实走至 L03'],['ship0','实走登 01'],['ship1','实走登 02'],['ship2','实走登 03'],
     ['check0','前承力架'],['check1','后承力架'],['safety01','01 安全台'],['09','B1 观察侧']]}
  }
  return {clock,read,view:live?'all':mode==='neck'?'neck':'follow',rate:4,
   paused:!!a.m.s.trip?.alarm,frame(view){focus();return rig(a,view,clock())},
   tick:dt=>!live&&a.tick(dt),next(){if(!live)a.tick(2)},
   action(key){
    if(live){
     if(/^i[012]$/.test(key)||key==='auto'){choose=key==='auto'?null:+key.at(-1);return ''}
     const g=ops.gate
     if(key==='rescue')return g.rescue()?'已核实退路，原车接回':g.review()
     if(key==='stop'&&g.interrupt())return '原车制动，待复核'
     if(key==='launch'&&ops.s.trip?.aim!=null){
      ops.dispatch([ops.s.trip.aim])
      return '撤销本次离泊请求，接驳中止并保位'
     }
     return '请核实现役车位'
    }
    if(/^rise(18|24|30)$/.test(key)){
     a=harbourPractice(mode,+key.slice(4));this.play=!a.m.s.trip?.alarm;return ''
    }
    if(!a.action(key))return a.m.gate.review()||'请核对当前位置'
    this.play=key!=='power'
    return key==='power'?'保安电源恢复，仍需人工接回':''
   }}
 }}
}}
