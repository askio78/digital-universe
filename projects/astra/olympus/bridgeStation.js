import {bridgePractice} from './bridgePractice.js'
import {bridgeRig} from './bridgeRig.js'
import {rating02} from './foreCustody.js'
import {remaining} from './flagRescue.js'

const views={deck:'短闸',top:'俯视',gate:'门槛',shaft:'双井',all:'双轨',follow:'跟舱',end:'接收'}
const transfers={out:'有载接应',arrived:'抵达待接收',received:'接收待清点',return:'空舱返航'}
const tag=l=>l.ticket?.reason?'留置':l.ticket?transfers[l.ticket.state]:l.permit?'已核准':l.post?'已派员':l.receipts.length?'已清点':'待命'
const pct=n=>Math.round(100*n)+'%'
function station(id,name,modes){
 const rail=id==='02'
 return {name,zone:rail?'X154   /   X158':'D++   /   X100',create(root,env){
  const rig=bridgeRig(root)
  return {views,modes:{live:'现役',...modes},open(mode){
   const live=mode==='live'
   const m=live?{...env.devices,f:env.devices.flag,dc:env.devices.pressure,clock:()=>env.homeWatch.s.seconds}:bridgePractice(env.guide.current(),id,mode)
   const {f,dc,s}=m,lanes=f.lanes,fit=mode==='fit'
   let focus=1
   function read(){
    const l=f.by(focus),v=rating02(l),t=l.ticket,at=f.occupants(focus)
    const bad=lanes.find(a=>a.ticket?.reason||!f.custody.clean(a)||a.overload)
    const fault=fit||!!bad
    const wait=!!s?.hold||f.isolated()||lanes.some(a=>a.queue.length)
    const common=f.sealed()?'共因隔离':f.isolated()?'改走侧室':'通行'
    const power=['L01','L01B'].map(k=>dc.failed(k)?'失效':'正常').join(' / ')
    const phase=fit?'并行干涉 · 禁止进入':bad?(bad.name+' · '+(bad.ticket?.reason||'保持闭锁')):
     s?.hold?mode==='pin'?'门槛占用 · 禁止关门':'双井中断 · 侧室待援':
     s?.done?'本次通行完成':rail||t?l.name+' · '+tag(l):l.name+' · '+(l.owner?'单人过闸':common)
    const orders=[['left','左列 P',focus>0?'go':''],['right','右列 S',focus<0?'go':'']]
    if(live){
     if(!l.post&&t?.state!=='return')orders.push(['call','派接收员'])
     if(l.post){
      if(!t||t.reason)orders.push(['permit','核准本侧'])
      if(!t)orders.push(['send','派出单人舱'])
      if(t?.reason)orders.push(['resume','复核续行'])
      if(t?.state==='arrived')orders.push(['ack','到站接收'])
      if(t?.state==='received')orders.push(['count','现场清点'])
      if(!t||t.reason)orders.push(['dismiss','撤岗'])
     }
    }else{
     if(s.hold)orders.push(['release',mode==='pin'?'退出门槛':'启动双轨接应','go'])
     if(s.alarm&&!s.resumed)orders.push(['restore','恢复条件'],['retry','逐端复核续行','go'])
    }
    const focusInfo=at.length?'待援 '+at.join('、'):t?.id&&t.state!=='return'?t.id+' · '+t.speed.toFixed(2)+' m/s':l.owner?'占闸 '+l.owner:'本侧封闭后再接应'
    const metric=fit?'并行少 380 mm':rail?'导向保守侧余 29 mm':mode==='pin'?'门槛保护 ±390 mm':'单列净宽 1.06 m'
    const hint=rail?'额定 1.80 m/s，含 125 ms 反应的停车包络 1.521 m。只送一人。柜前实测净余 105 mm。':
     '每次净宽只供一人。两人含间隔需 1.44 m。门扇占用保持，左右列分别登记。'
    return {phase,fault,wait,orders,metric,hint,
     note:focusInfo+'　·　'+(live?'母舰实时联锁':s.alarm&&!s.resumed?'恢复信号后仍需复核，另一侧独立清点':'独立演练按预案派员、验权与签收'),
     rules:rail?'X154、X158 接收岗独立。两端共用前轴，先验气再派舱。接收与清点分开，乘员留置时不得空返。':
      '禁担架。L01 与 L01-B 同属 X100。两井失效或前轴受阻时待援室保持气密。到 D++ 现场步行进入。',
     badge:rail?l.receipts.length+' 回执':l.crossings+' 通过',
     progress:s?.done?1:rail?t?.state==='return'?1:(t?.index||0)/6:Math.max(l.entry,l.exit,l.side),
     alert:t?.reason||(!live&&s.stopped&&!s.done&&!fit?'已原位保持，操作台可继续':''),
     links:[[rail?'01':'02',rail?'01 短闸':'02 双轨'],['flag','D++ 现场'],['za','宙斯台']],
     rows:[
      ['L01 / L01-B',power,power.includes('失效')?'hold04':''],
      ['X100 共同通道',common,f.isolated()?'hold04':'lit04'],
      ['内 / 外 / 侧闸',[l.entry,l.exit,l.side].map(pct).join(' · ')],
      ['闸压 / 储气',l.p.toFixed(2)+' kPa · '+l.air.toFixed(2)+' m³'],
      ['独立保安',l.kwh.toFixed(3)+' kWh · '+remaining(l)+' s',remaining(l)<180?'fault04':''],
      ...lanes.map(u=>['X'+u.stop+' / '+(u.post?(u.post+(f.custody.ready(u)?' 到位':' 途中')):'无人'),tag(u),u.ticket?.reason?'fault04':'']),
      ['本侧接应轨',v.length.toFixed(2)+' m · '+(t?.serial?'№ '+t.serial:l.queue.length+' 人排队')],
      ['左 / 右已清点',lanes.map(u=>u.receipts.length).join(' / ')]
     ]}
   }
   return {read,clock:m.clock,view:rail?'all':mode==='pin'||fit?'gate':'deck',rate:rail?4:1,paused:s?.stopped,
    frame:view=>rig(m,view,mode,focus),tick:m.tick,next(){m.tick(rail?5:.5)},
    action(k){
     if(k==='left'||k==='right'){focus=k==='left'?1:-1;return f.by(focus).name}
     const l=f.by(focus),a=l.ticket?.id||f.occupants(focus)[0],d=focus
     const actions=live?{call:()=>f.custody.reserve(d),permit:()=>f.custody.grant(d,a),send:()=>f.dispatch(d,a),
      resume:()=>f.custody.resume(d),ack:()=>f.receive(d),count:()=>f.count(d),dismiss:()=>f.custody.dismiss(d)}:
      {release:m.release,restore:m.restore,retry:m.resume}
     const ok=actions[k]?.()
     if(!live&&ok&&k!=='restore')this.play=true
     return ok?k==='restore'?'信号与载荷恢复 · 尚未放行':'操作成功 · '+l.name:'保持原位 · 核对人员、授权、验气、门锁及余量'
    }}
  }}
 }}
}
export const station01=station('01','舰桥双列短闸',{in:'双列通行',single:'主梯故障',pin:'占闸',loss:'双井中断',clear:'侧室接应',fit:'并行干涉'})
export const station02=station('02','前轴单人接应',{in:'逐侧接应',loss:'左端失信',dual:'双端中断',load:'途中超限',clear:'复通清点'})
