import {inspectionRig} from './inspectionRig.js'
import {exercise09,stationOps09} from './inspection09.js'
import {y09} from './fold09.js'
import {seal} from './crossLine.js'
const modes={live:'现役',in:'折返下行',back:'回程交会',box:'封箱回送',single:'单停泵',loss:'联检锁车',clear:'检修复通'}
const views={follow:'跟随',steps:'折返梯',all:'三线',gate:'接收座',pipe:'泵组',top:'俯视'}
export const station09={name:'检疫与封箱回送',zone:'LC-01   /   Q01 · B1 · P-01',create(root,env){
 const rig=inspectionRig(root,env.guide.current())
 return {modes,views,open(mode){
  const live=mode==='live'
  const a=live?stationOps09(env.devices):exercise09(env.guide.current(),mode)
  const clock=()=>live?env.homeWatch.s.seconds:a.status.t
  function read(){
   const {p,actor,show,pilot,m,frame:r,fold:f,alarm,power}=a.read()
   const {j,b,g,ready,test,cause}=pilot
   const pipe=!!j?.hold,box=!!m.trip?.inspection
   const done=a.status?.done,last=f.count.at(-1)
   const walking=!!f.who||f.to||a.status?.pedestrian
   const check=test!=null,blocked=!power||!!alarm
   const orders=[]
   if(live)orders.push(['walk',f.to?'原路召回 G07':'调 G07 巡检'])
   if(live&&!box&&m.trip)orders.push(['hold','联检制动'])
   if(pipe&&!check)orders.push(ready?['start','确认复通 P-01','go']:['proof',live?'隔离复验':'排故并试压','go'])
   if(box&&!pipe)orders.push(['box','复点原箱与接收座','go'])
   const fault=blocked||!ready&&!check&&(pipe||!!cause)
   const wait=!!f.wait||box||pipe||!!m.trip?.paused
   return {orders,fault,wait,
    phase:blocked?'保持原位 · 查电源与隔离区':check?'双端锁闭 · 复验护套':pipe?ready?'试压通过 · 待人工确认':
     box?'联检暂停 · 双线保位':'停泵 · 仅隔离管线':box?'箱轨待独立复核':walking?
      (f.who||f.to?actor+' · '+(f.direction||'上口出发'):last?.last||'折返待命'):r?.phase||(j?g.phase:done?'原箱到座 · 管线结清':'检疫台待命'),
    progress:done?1:walking?(clock()-(f.at||0))/72:r?r.t/64:g.progress,
    badge:walking?f.count.length+' 次返回':'在座 '+m.loads.length+' / 4',
    metric:walking?'下沉 '+(-y09(p)).toFixed(2)+' m　·　22 + 28 级':m.free.toFixed(2)+' kg　·　M02 可用',
    note:walking?'青线通往密封窗 · 上口黄框外等候':'橙线为封箱，紫线为固定管 · 仅物料通行',
    hint:walking?'LC-01 先沿 Z 向侧让 1.18–1.83 m，G07 在岗可出发。调度厅回程清点后再换向。':
     'B1 在第 '+seal+' 秒签收，空车回柜不再计量。P-01 单独停泵不切断箱轨。联检制动后先复压再验原箱。',
    rows:[['梯段 / 上口',f.who?f.who+' · '+f.direction:f.to?'出发预留':'净空',f.who?'hold04':''],
     ['清点',last?last.who+' · '+last.last:f.visited.join(' → ')||'待巡检'],
     ['B1 封签',box?'原箱保位':r?.phase||'待命',box?'hold04':''],
     ['箱轨在途 / 签收',m.transit+' / '+m.accepted+' kg'],
     ['P-01',ready?'试压通过':g.phase,pipe&&!check?'hold04':''],
     ['管压 / 流量',g.pressure.toFixed(1)+' kPa · '+g.flow+' g/s'],
     ['管送 / 接收 / 收残',m.piped.toFixed(1)+' / '+(b.received/1000).toFixed(2)+' / '+(b.tails/1000).toFixed(2)+' kg']],
    rules:'人员仅到观察窗。P-01 终点为接收盒，保留 X02 盲板。HAD-01 仅从已签收座取箱。'+
     (live?'舰内到 LC-01 调度，联检须本人到 B1。'+(pilot.demo?'水务演练中，实采按钮受限。':''):'演练不改动实采货权。'),
    alert:f.wait||(show&&f.who?'折返段单向占用':check?'复验 '+test.toFixed(1)+' / 12 s':a.status?.meeting?'已拦截逆行，等返程清点':alarm||''),
    links:[['LC-01','实走至调度厅'],['B1','实走至 B1'],['C01','来料窗'],['11','后环总仓']]}
  }
  return {read,clock,frame:v=>rig(a.read(),v,clock()),tick:a.tick,next(){a.tick(1)},rate:1,
   view:mode==='single'?'pipe':mode==='box'?'all':live?'steps':'follow',
   action(k){
    if(live)return a.act(k)
    if(!a.act(k))return '保位中，先完成复核'
    this.play=!a.status.stop
    return k==='proof'?'双端仍闭锁，保压后再放行':k==='box'?'原座复通，原封签有效':'P-01 已复通'
   }}
 }}
}}
