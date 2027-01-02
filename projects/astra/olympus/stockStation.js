import {stockRig} from './stockRig.js'
import {exercise11} from './stockPractice.js'
import {select11,sector11} from './stockLedger.js'
import {waterFull,balance} from './warehouse.js'
const modes={live:'现役',in:'分时交接',back:'满载回送',loss:'断电锁车',full:'满仓拒收',clear:'恢复签收'}
const views={follow:'跟随',gate:'门槛',rack:'原座',hall:'环厅',all:'八区',top:'俯视'}
const states={power:'黑启动中，分级复电',go:'已保留原罐和原座',arm:'收回人行许可，等候清场',
 hold:'车已制动，原位保持',check:'已核电源、门锁和原罐',sign:'已请求回写，待核对签收记录',cancel:'撤回清场指令'}
export const station11={name:'后环总仓分时交接',zone:'R02   /   S01–08 · E02',create(root,env){
 const rig=stockRig(root)
 return {modes,views,open(mode){
  const live=mode==='live'
  const a=live?{d:env.devices,api:env.devices.stock,act:env.devices.stock.act}:exercise11(env.guide.current(),mode)
  const {d,api:m,status:w}=a
  const clock=()=>live?env.homeWatch.s.seconds:w.t
  function read(){
   const {s}=m,j=m.job(),f=s.frame
   const stop=m.stop(),full=w?.report,issue=m.permit()
   const inventory=d.mission.live.state,rows=inventory.r02||[]
   const row=j||s.staged||select11(inventory)
   const park=j&&f?.t===f?.end
   const q=m.unit(),orders=[]
   if(!full&&!s.settling){
    if(stop){
     if(!live&&!d.grid.main()&&!d.grid.s.starting)orders.push(['power','黑启动'])
     orders.push(['check','复点原罐与门位','go'])
    }else if(park)orders.push(['sign','原座验封签收','go'])
    else if(j)orders.push(['hold','原位制动'])
    else if(live&&!s.returning){
     if(!s.staged)orders.push(['arm','核原罐并清场','go'])
     else orders.push(['go','确认发车','go'],['cancel','撤回'])
    }
   }
   const phase=s.settling?'核对本机签收记录':full?'满仓拒收 · 未发车':stop?issue?'原位锁车 · '+stop:'已复电 · 待原批复点':
    park?'门已复闭 · 待验封':j?f.phase:s.returning?'开始归岗':s.staged?m.clear()?'等待门区复闭与发车':'先放行人 · 逐人撤至侧带':
    s.last||'后环待命'
   const here=m.operator()
   return {phase,orders,fault:!!full||!!issue,wait:!!stop||!!s.staged||!!park,
    metric:full?'48 / 48 罐 · 货架已满':row?sector11(row)+'　净水 15 kg':'无未复点的满载原罐',
    note:full?'第 49 罐未入账，原货位不变':stop?'制动保持 · 禁止顶入和重复签收':j?
     '原责任人 · 原底盘 · 原封签　/　'+f.step:'先清人行道，再验货、复闭、签收',
    progress:f?f.t/f.end:m.signed()?1:0,badge:m.signed()+' 次交接',
    hint:live?'先入驻第三批，准备一罐未申领净水。点「实走至复点线」。抵达后按 Shift + Y 开台核封。':
     '原罐出库经环厅核封，再满载回到同一货位。停电时保持当前门位，来电后需人工复点再继续。',
    rows:[['责任人',here?'舰长 · 在位':'等待到场',here?'':'hold04'],
     ['人行许可',j?'货运独占':s.staged?'清场中':'人员优先'],
     ['门开度',Math.round(d.rail.gate*100)+'%'],
     ['B01',q?q.core+' · '+q.wh.toFixed(2)+' Wh':'未部署',!q?'hold04':''],
     ['后环净水',balance(rows)[0]+' kg · '+(waterFull(rows)?'满仓':'原账')],['电源',d.grid.bus(),issue?'fault04':''],
     ['承运状态',stop||(!f?'未占车':f.loaded?'原罐满载':'空车'),stop?'hold04':'']],
    rules:'八个库区分时共用一扇门。06、07 与总仓不能同时调用 MYR-13。原罐复点独立登记，W05 申领和首次入库量均不变。'+
     (live?'到场操作后，请在复点线等候。':'本演练不改写库存。'),
    alert:full||s.issue||issue||(j&&stop?m.ready():s.staged?m.ready():live&&!j?m.free():''),
    links:[['r02post','实走至复点线'],['rack4','实走至 S04'],['09','检疫台'],['za','宙斯台']]}
  }
  return {read,frame:v=>rig(a,v,clock()),clock,rate:4,paused:!!w?.stop,view:mode==='full'?'all':live?'hall':'follow',
   tick:a.tick,next(){a.tick(1)},action(k){
    if(!a.act(k))return m.s.issue||'仍锁定，请核对当前条件'
    if(w)this.play=!w.stop
    return states[k]
   }}
 }}
}}
