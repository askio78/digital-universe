// Single service order. Durations use ship time, material uses 100 g units.
// Keep the original D-01 receipt immutable. Consumption is a separate sub-ledger.
import {stock} from './forgeSpec.js'
import {check} from './flowLedger.js'
import {rowAt} from './oreLedger.js'

export const ticket='WO-047-02'
export const holds={
 stop:'值班员暂停',restart:'读档保位',power:'机务支路失电',heat:'热保护',access:'通道或工坊隔离',seal:'闸筒检漏未过',
 grip:'夹持反馈缺失',meter:'量规或称重不符',test:'同载复检异常',conflict:'库存版本冲突',storage:'写入失败',scan:'原巡检臂占用'}
export const recipe=[
 // key, label, last active second, operator station or empty for ship-clock operations
 ['survey','雅典娜 · 三板取证',31,''],
 ['zero','断电验零 · 核对端子',31,'forgeDuty'],
 ['issue','D–01 · 领出原批密封匣',31,'LC-01'],
 ['deliver','入柜核封 · 制备坯料',31,'forgeMill'],
 ['form','密闭制坯 · 工艺检验',35,''],
 ['mill','封闭加工 · 量规验件',55,''],
 ['release','核对合格证 · 放行',55,'forgeMill'],
 ['send','双闸检漏 · 工蚁送件',78,''],
 ['watch','确认清场 · 换件授权',78,'forgeWatch'],
 ['swap','拆旧装新 · 夹具归位',109,''],
 ['torque','复核紧固 · 旧匣封存',109,'forgeWatch'],
 ['return','工蚁回舱 · 检漏复压',132,''],
 ['reset','清场复电 · 同载复扫',132,'forgeWatch'],
 ['rescan','雅典娜 · 同载复测',163,''],
 ['receipt','实称旧件 · 签收销单',163,'forgeMill'],
 ['done','复测合格 · 旧件已签收',163,'']]
export const at=j=>j?recipe[j.step]:['alert','接收 02 号监测告警',0,'']
export const running=j=>!!j&&!at(j)[3]&&at(j)[0]!=='done'
export const target=j=>at(j)[3]||(['swap','rescan','send'].includes(at(j)[0])?'forgeWatch':['survey','alert'].includes(at(j)[0])?'forgeDuty':'forgeMill')
export const sealed=j=>j&&j.step>=2&&j.step<13
export const carried=j=>at(j)[0]==='deliver'
export const locked=j=>running(j)||sealed(j)
const equal=(a,b)=>a===b||!!a&&!!b&&typeof a==='object'&&typeof b==='object'&&
 Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]))
const round=x=>Math.round(x*1000)/1000
// Instrument model: two-ampere test, connector resistance changes with clamp seating.
// The real scan passes 01, 02 and 03 in this order. Never extrapolate a missing channel.
const times=[5,12.5,13.2,14,21]
export function instrument(mode='local',after=false){
 const up=mode==='upstream'?21.7:24
 const R=after?[.05,.10,.05]:[1.2,1.25,1.2]
 return {feed:up,open:round(up-.02),current:2,lift:after?.16:1.8,
  volts:[round(up-.1),...R.map((r,i)=>mode==='missing'&&i===1?null:round(up-2*(mode==='upstream'?.05:r))),round(up-.1)]}
}
export const pulses=(time,mode,after=false)=>times.flatMap((sec,index)=>{
 const t=sec+(after?132:0)
 if(time<t)return []
 return [{panel:index===0?1:index===4?3:2,t,value:instrument(mode,after).volts[index]}]
})
export function assess(q){
 if(!q||q.volts?.length!==5||![q.feed,q.current,q.open,q.lift,...q.volts].every(Number.isFinite)||q.current!==2)return '补采信号'
 const [a,...rest]=q.volts,c=rest.pop()
 if(q.feed<23.5||q.feed>24.5||[a,c].some(x=>Math.abs(x-q.feed)>.3+1e-9))return '先查上游'
 if(Math.abs(q.open-q.feed)>.2+1e-9)return '复核空载'
 if(rest.every(v=>q.feed-v>1)&&q.lift>.3)return '隔离后复核'
 if(rest.every(v=>Math.abs(v-q.feed)<=.3+1e-9)&&q.lift<=.3)return '复检合格'
 return '保持隔离'
}
export function ledger(s){
 const j=s.forge,n=j?.step??-1,issued=n>=3
 const q=issued?stock.draw:0,source=s.ore?.metal?.mass||0
 const raw=n>=3&&n<5?q:0,blank=n===5?stock.blank:0,
  slag=n>=5?stock.slag:0,chips=n>=6?stock.chips:0,cover=n>=6?stock.cover:0
 const old=n===15?stock.old:0
 return {source,left:source-q,raw,blank,slag,chips,cover,old,draw:q,
  balance:source-q+raw+blank+slag+chips+cover-source}
}
function order(s){
 const o=s.ore
 check(o?.metal&&o.slot.sector===4&&o.metal.id===o.box.id+'-metal'&&o.metal.mass===o.scale.product&&
  o.metal.mass>=stock.draw&&rowAt(s).issued===o.metal.at,'等待得墨忒耳 S04 原批精矿复秤')
 check(o.box.metal>=75&&o.box.ice<=5&&o.box.seal,'原批未达到首件制坯条件')
 return {lot:o.metal.id,bin:4,mass:stock.draw,seal:o.metal.id+'-HF1'}
}
const certification=j=>({batch:j.issue.seal+'-Q01',in:stock.draw,net:stock.blank,retain:stock.slag,fit:true})
const gauge=j=>({batch:j.cert.batch,part:'O2-02-A',kg10:stock.cover,swarf:stock.chips,flatMM:.13,pitchMM:230,insulation:true})
const signed=j=>({serial:'O2-02-OLD',kg10:stock.old,quarantine:j.issue.seal+'-R',by:'M02'})
const pass=(j,mode,second)=>({...instrument(second?'local':mode,second),readings:pulses(j.ms/1000,second?'local':mode,second)})
export function openOrder(s,mode='local'){
 check(!s.forge&&['local','upstream','missing'].includes(mode),'工单已存在或信号无效')
 s.forge={id:ticket,step:0,ms:0,mode,hold:'',clock:0,stamps:[0],breaks:0,history:[]}
 return s.forge
}
export function advanceStage(s,action,feedback={}){
 const j=s.forge
 check(j&&!j.hold&&at(j)[0]===action&&j.step<recipe.length-1,'顺序、工单或隔离状态不符')
 check(j.ms===at(j)[2]*1000,'设备尚未到位')
 switch(action){
  case 'survey':j.before=pass(j,j.mode,false);break
  case 'zero':
   check(assess(j.before)==='隔离后复核','证据不足 · 禁止领料')
   check(feedback.zero===0&&feedback.contact===true,'请先确认断电与端子')
   j.zero={volts:0,terminal:true};break
  case 'issue':check(!s.ore?.job,'原批工序尚未释放');j.issue=order(s);break
  case 'deliver':
   check(equal(j.issue,order(s))&&feedback.seal===j.issue.seal,'原匣不符')
   j.intake={seal:j.issue.seal,via:'LC-01/G01/M02',kg10:stock.draw};break
  case 'form':check(feedback.mass===stock.blank,'制坯秤差');j.cert=certification(j);break
  case 'mill':
   check(feedback.mass===stock.cover&&feedback.flat<=.2&&feedback.insulated===true,'量规不合格')
   j.part=gauge(j);break
  case 'release':check(j.part&&j.cert&&feedback.closed,'封闭未确认');break
  case 'send':check(feedback.seal&&feedback.stopped,'未完成交接');break
  case 'watch':check(feedback.clear&&j.zero?.volts===0,'原臂未退出');break
  case 'swap':check(feedback.seated,'落座异常');break
  case 'torque':
   check(feedback.bolts===4&&Math.abs(feedback.nm-4)<.2,'紧固复核未过')
   j.torque={count:4,nm:4,retained:true};break
  case 'return':check(feedback.seal&&feedback.pressure===101,'旧件筒尚未复压');break
  case 'reset':check(feedback.clear&&j.torque,'未清场');break
  case 'rescan':
   check(assess(feedback.signal)==='复检合格','复测仍异常')
   j.after=pass(j,'local',true);break
  case 'receipt':
   check(feedback.mass===stock.old&&j.after&&assess(j.after)==='复检合格','未称重或复测失败')
   j.returned=signed(j);break
 }
 j.step++;j.stamps.push(j.clock)
}
export function recordHold(j,why){
 if(!j||j.hold===why||j.step===15)return
 check(Object.hasOwn(holds,why))
 j.hold=why;j.breaks++
 j.history.push({step:j.step,clock:j.clock,why})
 if(j.history.length>16)j.history.shift()
}
// Reconstruct expected receipts independently of imported serials, masses or gate images.
export function restoreForge(s,j){
 const int=(x,lo=0,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi
 check(j&&j.id===ticket&&j.mode==='local'&&int(j.step,0,15),'首件编号或步骤异常')
 const n=j.step,lo=n?recipe[n-1][2]*1000:0,hi=at(j)[2]*1000
 check(int(j.ms,lo,hi)&&int(j.clock,j.ms)&&Array.isArray(j.stamps)&&j.stamps.length===n+1&&j.stamps[0]===0&&
  j.stamps.every((v,i)=>int(v,i?j.stamps[i-1]+(recipe[i-1][2]-(recipe[i-2]?.[2]||0))*1000:0,j.clock))&&j.clock-j.stamps[n]>=j.ms-lo,'工单时间倒置')
 check(int(j.breaks)&&Array.isArray(j.history)&&j.history.length===Math.min(j.breaks,16)&&
  j.history.every((e,i)=>int(e?.step,i?j.history[i-1].step:0,n)&&int(e.clock,i?j.history[i-1].clock:0,j.clock)&&
  Object.hasOwn(holds,e.why)&&Object.keys(e).length===3),'中止记录损坏')
 check(j.hold===''||Object.hasOwn(holds,j.hold)&&n!==15&&j.history.at(-1)?.why===j.hold,'非法锁止')
 const q={id:ticket,step:n,ms:j.ms,mode:'local',hold:j.hold,clock:j.clock,stamps:j.stamps,breaks:j.breaks,history:j.history}
 if(n>=1)q.before=pass(q,'local',false)
 if(n>=2)q.zero={volts:0,terminal:true}
 if(n>=3)q.issue=order(s)
 if(n>=4)q.intake={seal:q.issue.seal,via:'LC-01/G01/M02',kg10:stock.draw}
 if(n>=5)q.cert=certification(q)
 if(n>=6)q.part=gauge(q)
 if(n>=11)q.torque={count:4,nm:4,retained:true}
 if(n>=14)q.after=pass(q,'local',true)
 if(n>=15)q.returned=signed(q)
 check(equal(j,q)&&ledger({...s,forge:q}).balance===0,'首件账不符或重复签收')
 return q
}
