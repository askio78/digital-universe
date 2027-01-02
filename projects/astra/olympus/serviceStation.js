import {exercise12} from './servicePractice.js'
import {rail12 as r} from './service12.js'
import {serviceRig} from './serviceRig.js'
const modes={live:'现役',in:'冷态巡检',back:'撤回途中',hot:'热态禁入',loss:'失电撤回',tool:'工具遗留',clear:'复点清场'}
const views={follow:'跟随',gate:'入口',tool:'工具',P3:'机组',all:'全廊',top:'俯视'}
const items={person:'本人',robot:'工蚁',tool:'工具'}
const actions={power:'分级复电中',hold:'任务暂停',check:'原位复核完成',cool:'等待停机、降温和余热排尽',
 solo:'已登记单人巡检',join:'已登记人、车、工具',out:'正在移交检修箱',in:'收回检修箱',withdraw:'只准向入口撤回',
 person:'本人已回',robot:'原车已回',tool:'工具已回',recover:'原车重新出发，复核工蚁签收',clear:'清场已登记 · 未自动点火'}
export const station12={name:'动力检修与清场',zone:'PM-01   /   P3 · 88 m',create(root,env){
 const rig=serviceRig(root)
 return {modes,views,open(mode){
  const live=mode==='live'
  const a=live?{d:env.devices,api:env.devices.service,act:env.devices.service.act}:exercise12(mode)
  const {d,api:m,status:w}=a,{grid,motor}=d
  const clock=()=>live?env.homeWatch.s.seconds:w.t
  function read(){
   const s=m.s,q=s.order,z=d.position(),here=m.operator(),u=m.unit()
   const issued=u?Object.keys(items):['person']
   const count=issued.filter(k=>q?.count[k]).length,orders=[]
   const issue=m.problem(),stop=s.alarm,ready=!!m.accounted(),lost=q?.dropped&&q?.withdraw
   const returned=q?.car===r.home&&q.withdraw,hold=!!stop||!!issue||!!lost
   const onSite=z.plane==='axis'&&z.x>=611&&Math.abs(z.z-8)<.71
   const motorState=motor.s.phase,clear=!q&&s.records.length
   if(!q){
    if(!live&&mode==='hot'&&motorState==='运行')orders.push(['cool','停机冷却','go'])
    if(live||!issue&&!clear){
     if(live)orders.push(['solo','登记单人'])
     orders.push(['join','登记携工具巡检','go'])
    }
   }else if(stop){
    if(!live&&!grid.main()&&!grid.s.starting)orders.push(['power','黑启动','go'])
    orders.push(['check','核对原位与供电','go'])
   }else if(ready){
    if(lost)orders.push(['recover','派原车取回工具','go'])
    for(const k of issued)if(!q.count[k])orders.push([k,'点验'+items[k]])
    orders.push(['clear','签字清场','go'])
   }else if(live){
    if(!q.withdraw&&!q.recover){
     if(u&&onSite&&q.car===r.end){
      if(!q.extend&&!q.transfer)orders.push(['out','移至检修座','go'])
      if(q.extend&&q.dropped)orders.push(['in','收回检修箱','go'])
     }
     orders.push(['withdraw','申请撤回'])
    }
    orders.push(['hold','停止作业'])
   }
   const phase=stop?issue?'作业停止 · '+stop:'保障恢复 · 待原位复核':!q?issue?'禁入 · '+issue:
    clear?'清场记录已签 · 独立点火':'等待入口登记':q.recover?'原车取回工具':lost?'工具未回 · 禁止点火':
    ready?'原位复闭 · 逐项清点':q.withdraw?'向 PM-01 撤回':s.gate<1?'检修门开启':!q.entered?'等待入廊':
    !onSite?'沿 88 m 检修廊前进':q.transfer>0&&q.transfer<1?'工具交接中':u&&q.car<r.end?'等候工具车到位':'P3 · 停机检修'
   const route=!q?Number(!!clear):ready?.92+.08*count/issued.length:
    q.recover?.48:q.withdraw?.5+.4*Math.min(1,(612-z.x)/88):Math.max(0,(z.x-524)/176)
   const kit=q?.transfer>0&&q.transfer<1?'交接中':q?.dropped?'P3 固定座':returned?'回到入口':'随车'
   return {phase,orders,fault:hold,wait:!!q,metric:'三联主机 · '+motorState+'　'+(q?'点火闭锁':motor.held()?'故障闭锁':issue?'禁止检修':'未占廊'),
    note:stop?'只准向 PM-01 撤人，供电和原位复核后再动车':lost?'人、车已回不能代签工具。派原车取回，重签工蚁和工具。':
     ready?'清点所有出发项，再签字清场。主机保持待机。':q?.recover?'工具车空载去程，取回原箱后重新点验':
     u?'人走中线，MYR-13 沿侧向约束轨往返。检修座保留原箱。':'05 到站不代替准入。离开面板不解除闭锁。',
    progress:route,badge:q?'清点 '+count+' / '+issued.length:s.records.length+' 单已清',
    hint:d.bypass.active()?'05 正在接应，沿标线移至配电台旁让出两处接应位，交接复通后再回 PM-01。':live?'实走至动力间，按 Shift + Y 登记。携工具需第三批入驻。到 P3 按 E 核对三台主机，再回入口复点。':
      '按实距演练。停稳后逐项点验，清场不启动主机。可切换至「工具」追踪原箱。',
    rows:[['入口',Math.round(s.gate*100)+'% · '+(here?'在位':'未到场')],
     ['人员',q?q.count.person?'已点验':q.back?'已出廊':q.entered?'廊内':'已登记':'未登记'],
     ['工蚁',!u?'未领用':(q.count.robot?'已点验':'MYR-13')+' · '+u.wh.toFixed(2)+' Wh'],
     ['PM-T01',!u?'未领用':q.count.tool?'已点验':kit,lost?'fault04':''],
     ['主机核对',(q?.checks||s.records[0]?.checked||[]).length+' / 3'],
     ['总管 / 余热',Math.round(grid.s.temperature)+' K · '+grid.s.exhaust.toFixed(3)+' MJ'],
     ['配电',grid.bus(),!grid.powered('drive')?'fault04':'']],
    alert:s.issue||issue||(!live||q||here?'':'须本人抵达 PM-01'),
    rules:'先停机并核对隔离，故障复测仍在原主推台。06、07、11 与 12 号共用一台 MYR-13，禁止重复调度。',
    links:[['engine','实走至动力间'],['P3','实走至 P3'],['pmwait','配电台旁让行'],['grid','配电台'],['05','绕行台'],['11','后环总仓']]}
  }
  return {read,clock,frame:v=>rig(a,v,clock()),tick:a.tick,rate:4,paused:!!w?.stop,
   view:mode==='tool'?'tool':live?'gate':'follow',
   next(){a.tick(2)},action(k){
    if(!a.act(k))return m.s.issue||'请核验当前条件'
    if(w)this.play=!w.stop
    return actions[k]
   }}
 }}
}}
