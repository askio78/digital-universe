import {evaPractice} from './evaPractice.js'
import {evaRig} from './evaRig.js'
import {nameOf} from './eva.js'
import {limits03 as G} from './evaSeal.js'
const modes={live:'现役',in:'左出右返',back:'右出左返',turn:'舱外换舷',loss:'停电停泵',clear:'应急复压',sensor:'测压失证'}
const views={follow:'跟随',all:'换舷',port:'左舷',starboard:'右舷',suit:'近身',top:'俯视'}
const captions={ready:'双门闭锁',admit:'内门开启',entry:'内门通行',shut:'内门复闭',sealIn:'复闭内门',pump:'密闭抽气',release:'外门开启',
 vacuum:'真空通行',sealOut:'复闭外门',fill:'储气复压',park:'外门复闭',restore:'空闸恢复',hold:'双门待援',verify:'验压待确认'}
export const station03={name:'双舷气闸与外返',zone:'X161   /   P01 · S01',create(root,env){
 const rig=evaRig(root)
 return {modes,views,open(mode){
  const live=mode==='live'
  const m=live?{p:env.devices.lift.s,...env.devices}:evaPractice(env.guide.current(),mode)
  const {lock:l,a}=m,{s,chambers:c}=l
  function read(){
   const selected=s.flight?s.target:s.side,cell=c[selected],r=l.bank.report()
   const bad=c[1].fault||c[-1].fault
   const fault=!!bad||s.expired
   const wait=cell.mode==='verify'||!r.main||r.suit<G.minimum
   const orders=[]
   if(!live&&a.stage===5){
    if(!cell.proof||!cell.pump)orders.push(['repair','恢复设备'])
    orders.push(['check','复核供电和双锁','go'])
   }
   if(!live&&a.stage===8)orders.push(['check','本人验压开门','go'])
   const traveling=s.flight&&Math.hypot(m.p.z,s.height)>=G.turn-.01
   const metric=s.flight?traveling?'当前半径 '+Math.hypot(m.p.z,s.height).toFixed(2)+' m':'先沿径向退出':'双门间距 8.60 m'
   const port=i=>[i===1?'P01 左舷':'S01 右舷',c[i].pressure.toFixed(1)+' kPa · '+captions[c[i].mode],c[i].fault?'fault04':'']
   const name=cell.fault?'闸内保护 · '+cell.fault:s.flight?(s.leg||'舱外待命')+' → '+nameOf(s.target):
     a?.done?a.action:nameOf(s.side)+' · '+captions[cell.mode]
   return {phase:name,metric,fault,wait,orders,
    progress:s.flight?.46:cell.mode==='fill'?cell.pressure/101:cell.mode==='pump'?1-cell.pressure/101:s.receipts.length?1:0,
    note:s.expired?'个人氧耗尽 · 记录逾限，保持救援':a?.pause&&!a.done?'保持原位 · 在操作区逐项复核':live?
     '本人须到场按 E，通行台只读。T 换目标舷，R 辅助返航。':a.action+'　·　按演练顺序复核门压',
    hint:s.flight?'36.08 m 只作出舱交接点，服装不得贴着边界绕行。换舷前退至 39 m，保护半径 2.05 m。':
     '门框通宽 1.60 m，防护服包络 0.92 m。双脚离开两侧黄线，按 E 操作。断电后优先外返。',
    rules:'外门只在真空打开。先锁外门，复压后再由本人核对 101 kPa。穿过内门并复闭才记一次回舰。个人氧与储气随舰时消耗。',
    badge:s.receipts.length+' 回舰',rows:[port(1),port(-1),['内门 / 外门',[cell.inner,cell.outer].map(x=>Math.round(x*100)+'%').join(' / ')],
     ['主电 / 保安',(r.main?'在位':'切除')+' / '+(r.online?'可用':'失电'),!r.online?'fault04':r.main?'':'hold04'],
     ['个人供氧',Math.floor(r.suit)+' s',s.expired?'fault04':r.suit<G.minimum?'hold04':''],
     ['已留 / 已用气',[r.reserve,r.spent].map(n=>n.toFixed(2)).join(' / ')+' m³'],
     ['返舱权限',s.flight?'外返优先':cell.verified?'本人已验压':s.armed?'本次任务锁定':'无在途人员']],
    alert:bad||(!live&&a.done?'两侧复闭，人员已回到内廊':s.note),
    links:[['P01','实走至 P01'],['S01','实走至 S01'],['za','宙斯台']]}
  }
  return {read,frame:v=>rig(m,v),clock:()=>s.t,view:'follow',paused:a?.pause,tick:m.tick,next(){m.tick(1)},
   action(k){
    if(live)return '现役请本人到气闸操作'
    if(!m.act(k))return '回充被阻止 · 先核对设备'
    if(k==='repair')return '设备已恢复，供气尚未放行'
    this.play=true
    return a.action
   }}
 }}
}}
