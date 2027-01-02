// One-way instruments. Coordinates in hull metres, never transformed by the viewer.
// A zone highlight marks a reporting region, not a measured hole in a hull plate.
import {plateAlerts} from './armourWatch.js'
import {phaseNames} from './pressure.js'
import {liftNames,liftAdvice,backupZ} from './pressureSpec.js'
import {windowStatus} from './flagWindows.js'
import {bays,world} from './flagSpec.js'
import {frontNames} from './forePressure.js'
import {ratings,branches} from './powerSpec.js'
import {bayAt,centres,levels,lounge,hoists} from './hangars.js'
import {lifts,apron} from './hadesSpec.js'
import {X,Z,TOP} from './lift.js'

export const colours={critical:0xff472f,warning:0xffae4e,isolated:0xc192ff,unknown:0xc1d1dd}
export const severity={critical:'危险',warning:'注意',isolated:'隔离',unknown:'失信'}
const priority=['critical','warning','unknown','isolated']
const mid=(centres[0]+centres.at(-1))/2
const liftAt={HLB:[hoists[1],levels[0],4.08],HRB:[hoists[1],levels[0],-4.08],L01:[X,TOP/2,Z],L01B:[X,TOP/2,backupZ],HL:[hoists[0],levels[0],6],HR:[hoists[0],levels[0],-6],HAD:[lifts[0],apron,-22]}
const fixed={
 BR:[89,29,0],AX:[350,0,0],G01:[316,0,-17],LC:[316,0,34],HAD:[316,apron,-34],
 M01:[285,0,-29],M02:[339.5,0,-29],PM:[524,0,8]
}
const feeder={port:'C0',line:'LC',cargo:'LC',water:'M01',shop:'M02',scan:'R02',pilot:'M02',hades:'HAD'}
const finite=Number.isFinite
const fmt=(v,n=1)=>finite(v)?v.toFixed(n):'—'
export function zonePosition(z,fit){
 if(z.ring)return [z.ring,0,0]
 if(z.side)return [mid,z.y,z.d*lounge]
 if(z.stop&&fit?.sites?.[z.stop])return [...fit.sites[z.stop]]
 const g=z.gates[0]
 return fixed[z.id]?.slice()||[g.x,g.y,g.z+g.d*g.length/2]
}
const recovery=new Set(['repair','fight','fill','test','ready','opening','purge','hold'])
export function readHull(d){
 const {pressure:dc,windows,grid,flag,cores,portOps,boat,drive,rings,motor,watch}=d
 const alerts=plateAlerts(d.armour),fit=portOps?.s?.fit,w=grid?.s
 const add=(id,at,level,title,detail='',size=[16,9,11],ring=null)=>{
  alerts.push({id,at,level,title,detail,size,ring})
 }
 const missing=(id,at,title)=>add(id,at,'unknown',title,'无有效读数')
 const zoneAt=id=>{const z=dc?.zone(id);return z?zonePosition(z,fit):null}
 for(const id of motor?.faults?.()||[]){
  alerts.push({id,at:null,level:'critical',title:id+' · 推进器故障',
   detail:'主推试车联锁 · 检修后单机复测',engine:id})
 }
 let monitored=0
 for(const z of dc?.zones||[]){
  const t=dc.state(z.id),at=zonePosition(z,fit)
  if(!t||!finite(t.p)||!finite(t.smoke)||!Object.hasOwn(phaseNames,t.phase)){
   missing('DC-'+z.id,at,z.name+' · 遥测失信')
   if(!t)continue
  }else monitored++
  if(t.phase==='normal')continue
  const isolated=t.gates.every(g=>g.a<=.001&&g.b<=.001)
  const level=t.kind==='isolate'||t.phase==='ready'||t.phase==='opening'?'isolated':recovery.has(t.phase)?'warning':'critical'
  const cause={fire:'火警',leak:'失压',isolate:'预防隔离'}[t.kind]||'分区异常'
  add(z.id,at,level,z.name+' · '+(t.phase==='seal'?cause+' / 关闸中':phaseNames[t.phase]||cause),
   fmt(t.p)+' kPa · '+(t.kind==='fire'?'烟气 '+fmt(t.smoke,2)+' · ':'')+(isolated?'双闸已闭':'核对门位')+(dc.s.masked?' · 区内有人':''),
   z.side?[centres.at(-1)-centres[0]+17,9,6]:z.id==='AX'?[18,6,6]:z.id==='G01'?[145,5,6]:[18,8,12],z.ring)
 }
 if(!dc?.zones?.length)missing('DC',null,'损管离线')
 for(const [id,l] of dc?.s.lifts||[])add('lift-'+id,liftAt[id],'warning',liftNames[id]+' · '+(l.testing?'检修自检':'故障'),l.testing?'剩余 '+fmt(l.timer)+' s':liftAdvice(dc.s.lifts,id),[6,24,6])
 if(dc?.s.shelter?.active)add('HX-S',zoneAt('HAD'),'critical','下层待援','剩余供氧 '+fmt(dc.s.shelter.air,0)+' s')
 for(const [i,b] of bays.entries()){
  const c=windows?.cells[i],at=world([b.x,b.y,0])
  if(!c){missing('BR-'+b.code,at,b.name+'反馈中断');continue}
  if(c.kind==='sound'&&finite(c.gap))continue
  const testing=c.maintenance||c.test>0,unknown=c.kind==='probe'||!finite(c.gap)||!windowStatus[c.kind]
  add('BR-'+b.code,at,testing?'warning':c.kind==='both'?'critical':unknown?'unknown':'warning',
   b.name+' · '+(testing?'封堵检漏':unknown?'测压失信':windowStatus[c.kind]),
   (testing?'保压 '+fmt(c.test,0)+' s':'夹层 '+(unknown?'无读数':fmt(c.gap)+' kPa'))+' · 装甲 '+fmt(c.travel*100,0)+'%',[4,b.h,b.w])
 }
 if(flag?.isolated())add('X100',[100,30,0],'isolated','X100 通路隔断','核对独立接应端')
 for(const l of flag?.lanes||[]){
  const at=[96.03,29.45,4.19*l.d]
  if(l.expired||l.locked||!l.valid||l.cut||l.ticket){
   const state=l.expired?'保障耗尽':!l.valid?'测压失信':l.locked?'闭锁':l.ticket?({out:l.ticket?.reason||'接应途中',arrived:'到达待接收',received:'已接收待清点',return:'空舱返回'})[l.ticket.state]:'独立供电'
   add('BR-L'+l.d,l.ticket?[...l.at]:at,l.expired?'critical':!l.valid?'unknown':'warning',l.name+' · '+state,
    'X'+l.stop+' · '+fmt(l.kwh,3)+' kWh · '+(l.valid?fmt(l.p)+' kPa':'无读数'))
  }
 }
 for(const z of cores?.front.zones||[]){
  if(z.phase==='normal'&&z.signal)continue
  add(z.id,[z.x+10,0,0],!z.signal?'unknown':recovery.has(z.phase)?'warning':'critical',z.id+' 前轴 · '+frontNames[z.phase],z.signal?fmt(z.p)+' kPa':'测压失信 · 禁止开闸',[20,5,5])
 }
 if(cores?.front.state.jam)add('X132',[132,0,0],'warning','前轴中闸卡开','两段联动隔离')
 if(cores?.s.sealed)add('CORE-AX',[132,0,0],'isolated','计算舱主轴封闭')
 for(const b of cores?.bays||[]){
  const line=cores.power.lines[b.i],msg=cores.warning(b)
  const faults=[line.fire?'火区熔断':'',!cores.power.data(b.i)?'光路失信':'',!line.fuse?'断开供电':'',!b.loop||!b.cold?'冷却异常':'',
   !b.online||b.trip?b.mode:'',...b.locks.filter(l=>l.failed).map(l=>l.id+' 门故障'),b.short.failed||!b.short.breaker?'短闸不可用':'',msg].filter(Boolean)
  if(faults.length)add(b.id,[b.x,0,8*b.d],msg||line.fire?'critical':!cores.power.data(b.i)?'unknown':'warning',b.label+' · '+faults[0],faults.slice(1).join(' · ')||b.mode)
 }
 if(!w||!finite(w.draw)||!finite(w.temperature))missing('GRID',[550,-9,0],'能源遥测失信')
 if(w){
  for(const [i,sign] of [1,-1].entries()){
   if(!w.online[i])add('G'+(i+1),[553,-9,11*sign],grid.main()?'warning':'critical','G'+(i+1)+' 发电机离线',grid.bus(),[24,10,10])
   if(!w.coolers[i])add('PM-'+i,[555,-9,22*sign],grid.pumps()?'warning':'critical',(i?'B':'A')+' 路冷却泵隔离',fmt(w.temperature)+' K',[40,8,6])
  }
  if(w.protect||w.temperature>=ratings.warnK)add('HEAT',[555,-9,0],w.protect?'critical':'warning',w.protect?'动力热保护':'热控预警',fmt(w.temperature)+' K')
  if(w.low)add('PM-B',[577,-9,0],'warning','主储能保底',fmt(w.battery)+' MJ')
  for(const b of branches){
   const held=grid.held(b.id)
   if(!held||['bench','spare'].includes(b.id))continue
   const core=cores?.bays.find(q=>q.feed===b.id)
   const at=core?[core.x,0,8*core.d]:b.id==='drive'?[624,0,0]:zoneAt(feeder[b.id])||[524,0,8]
   add('feed-'+b.id,at,b.stage?'isolated':'critical',b.title+' · '+held,'供电支路 · 非破损点')
  }
 }
 for(const [id,kind] of boat?.desk.s.failures||[]){
  const b=bayAt(id);add(id,b?[b.x,b.y,b.z]:null,'warning',id+' · '+kind,'机库泊位',[15,12,25])
 }
 const c=portOps?.central?.s
 if(c?.held||c?.alarm)add('C01',zoneAt('C1'),'warning','01 泊位 · '+(c.held?'保位':'告警'),c.alarm)
 const p=d.mission?.live?.state?.pilot
 if(p?.job?.hold)add('P-01',[339,0,-24],'isolated','P-01 固定管保位',String(p.job.hold))
 const data={time:watch?.seconds,draw:w?.draw,temp:w?.temperature,bus:grid?.bus()||'无信号',monitored,
  count:dc?.zones?.length||0,bridge:dc?.state('BR')?.p,engine:motor?.s.phase||'—',output:motor?.s.output,
  rings:rings?.map((q,i)=>({angle:q.rotation.x,run:!!drive[i]&&grid.powered('pump')}))||[],
  shutters:windows?.cells.map(c=>c.travel)||[],alerts}
 alerts.sort((a,b)=>priority.indexOf(a.level)-priority.indexOf(b.level))
 return data
}
