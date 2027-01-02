import {launch,inspect09,advance,manifest,pose} from './crossLine.js'
import {occupied} from './hadesLedger.js'
import {pilotFlow} from './pilotFlow.js'
import {crewWatch} from './gaiaCrew.js'
import {pressure} from './pressure.js'
import {prometheus} from './prometheus.js'
import {fold09,inside09} from './fold09.js'

export function stationOps09(d){
 const {fold,pipe,waterRoute:orders,grid,pressure:dc,position}=d
 const owner=()=>d.crew.list.find(a=>a.r.id===fold.s.who||a.order09)
 function read(){
  const a=owner(),pilot=pipe.snapshot(),m=pilot.m
  const p=a?d.crew.location(a):position()
  return {pilot,m,p,id:a?.i??0,show:!!a||inside09(p),fold:fold.s,waiting:position(),
   moving:!!a?.leg,receipts:orders.state.receipts||occupied(orders.training?.state.bLine),
   power:grid.main()&&grid.powered('line'),frame:orders.state.line,alarm:dc.s.id,actor:a?.r.id||'舰长'}
 }
 function act(k){
  const a=position()
  if(d.panel&&d.panel()!=='舰内')return '请本人先登舰'
  if(k==='walk')return fold.action()
  if(a.plane!=='process'||Math.hypot(a.x-304.5,a.z-9.42)>1.12)return '请到 B1 密封观察窗复核'
  if(orders.state.demo)return '请先退出水务演练'
  const {m,j,cause}=pipe.snapshot()
  if(k==='hold'&&m.trip){
   if(j&&!j.hold&&!pipe.brake())return '管线联检未锁定'
   return orders.inspect09(true)?'联检制动 · 保留原批':'封签未锁，保持停机'
  }
  if(!grid.main()||!grid.powered('line')||dc.s.id||cause)return '先查电源、气密区和泵组'
  if(k==='proof')return pipe.recheck()?'原批隔离试压 · 12 舰秒':'未满足试压条件'
  if(k==='start')return pipe.resume()?'P-01 已复通，箱轨仍需复点':'先取得完整试压记录'
  if(k==='box'&&m.trip?.inspection&&!j?.hold&&orders.inspect09(false))return '已核原箱、原座和余量，按原进度复通'
  return '工单仍锁定 · 请先按顺序复点'
 }
 return {read,act}
}

export function exercise09(map,key){
 const pedestrian=['in','back'].includes(key)
 const dc=pressure(map.fit,true),grid=prometheus()
 const p=pedestrian?{x:316,z:16.7,plane:'axis'}:{x:305.3,z:9.42,plane:'process'}
 const crew=crewWatch(()=>map,dc)
 crew.add(8,true)
 const fold=fold09({position:()=>p,crew,dc,grid})
 const work={recovered:[0,0,0,0,12,0]}
 const orders={state:{demo:true},training:{state:work},syncIntake(){}}
 const pipe=pilotFlow({refresh(){}},orders,grid,dc)
 const status={key,pedestrian,t:0,stop:false,done:false,protect:false,phase:'',meeting:false}
 const ops=stationOps09({position:()=>p,crew,fold,pressure:dc,grid,pipe,waterRoute:orders})
 const h=.05
 function line(){
  const m=manifest(work)
  orders.state.line=m.trip?pose(m.trip.t,m.seat):null
 }
 function check(on){
  const next=inspect09(work.bLine,work.bLine?.trip?.t,on)
  if(!next)return false
  work.bLine=next;return true
 }
 function step(){
  const trip=work.bLine?.trip
  grid.advance(h,{rings:2,pilot:pipe.load(),line:trip&&!trip.paused?1:0})
  status.t+=h
  if(pedestrian){
   crew.advance(h,status.t);fold.advance(h)
   if(fold.s.direction==='返程'&&key==='back'&&!status.meeting){
    status.meeting=!fold.captain(p,{plane:'axis',x:313,z:18})
   }
   status.done=!!fold.s.count.length&&!fold.occupied()
  }else{
   pipe.advance(h)
   if(trip&&grid.powered('line'))work.bLine=advance(work.bLine,Math.min(64,trip.t+h))
   line()
   if(status.protect&&pipe.snapshot().ready)status.stop=true
   if(['loss','clear','single'].includes(key)&&!status.interrupted&&status.t>=20.25){
    status.interrupted=true
    pipe.signal('valve')
    if(key!=='single'){check(true);status.stop=true}
   }
   if(key==='single'&&!status.protect&&status.t>=43&&pipe.job()?.hold)status.stop=true
   status.done=!work.bLine?.trip&&!pipe.job()
  }
  if(status.done)status.stop=true
 }
 function act(k){
  if(k==='proof'&&!status.protect&&pipe.job()?.hold){
   pipe.signal('')
   if(pipe.recheck()){status.protect=true;status.stop=false;return true}
  }
  if(k==='start'&&pipe.resume()){
   status.protect=false;status.stop=!!work.bLine?.trip?.inspection;return true
  }
  if(k==='box'&&!pipe.job()?.hold&&check(false)){status.stop=false;return true}
  return false
 }
 let carry=0
 function tick(dt){
  if(!status.stop&&Number.isFinite(dt))carry+=dt
  while(!status.stop&&carry>=h-1e-9){carry-=h;step()}
  if(status.stop)carry=0
  return !status.stop
 }
 function seek(ok){
  for(let i=0;i<1500&&!ok();i++)step()
  if(!ok())throw Error('09 演练定位未达')
 }
 if(pedestrian){
  crew.advance(.1,0)
  fold.action()
  if(key==='back')seek(()=>status.meeting)
 }else{
  if(!pipe.start('proof'))throw Error('09 无试压工单')
  for(let i=0;i<245;i++){grid.advance(h,{rings:2,pilot:pipe.load()});pipe.advance(h)}
  if(!pipe.start('send'))throw Error('09 未核封')
  work.bLine=launch(work)
  line()
  if(key==='clear'){tick(25);act('proof');tick(7)}
  else if(key==='loss'||key==='single')tick(16)
 }
 return {tick,act,read:ops.read,status,grid,pipe,fold,work}
}
