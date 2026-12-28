import {ratings as R,branches,circuit,bankNames,radiation,demands} from './powerSpec.js'

const sum=a=>a.reduce((x,y)=>x+y,0)
const count=a=>a.filter(Boolean).length
const clamp=(x,max)=>Math.max(0,Math.min(max,x))
const efficiency=R.roundTripLeg
const epsilon=1e-8
const initial=()=>({
 time:0,online:[true,true],coolers:[true,true],lead:0,assist:false,temperature:R.inletK,
 fuel:R.fuelMJ,auxFuel:R.auxFuelMJ,battery:R.batteryMJ,ups:R.upsMJ,exhaust:0,
 start:0,starting:false,staging:0,level:3,auxTime:0,external:false,
 supplyRevision:0,trips:0,starts:0,protect:false,low:false,bench:false,spare:false,isolated:new Set(),events:[],
 history:[],draw:0,demand:0,generated:0,aux:0,shore:0,charge:0,buffer:0,
 rejected:0,heat:0,banks:[0,0,0],feeds:{},delivered:0,effort:0,
 fuelUsed:0,auxUsed:0,provided:0,vented:0,overload:0,peak:0,lastTrip:''
})

// The plant owns all switching and accounting. Scene objects consume read-only
// samples, never integrate time. A circuit is either supplied in full or held.
export function prometheus(){
 const s=initial()
 let nextSample=0
 const main=()=>count(s.online)
 const pumps=()=>count(s.coolers)
 const preferred=()=>s.coolers[s.lead]?s.lead:s.coolers[1-s.lead]?1-s.lead:-1
 const bus=()=>s.external?'外接救援':s.starting?'黑启动':!main()?(s.feeds.life?.block?'等待救援':s.aux>0?'应急机供电':s.ups>0?'应急储能':'等待救援'):
  s.level<3?'分级复电':s.protect?'热保护':s.low?'低电保护':main()<2?'单机供电':'双机并网'
 function note(message){
  s.events.unshift({at:s.time,message})
  if(s.events.length>16)s.events.pop()
 }
 function trip(reason='双机跳闸'){
  if(!main()&&!s.starting)return false
  if(main())s.auxTime=0
  s.online.fill(false);s.start=s.staging=s.level=0;s.starting=false
  s.trips++;s.lastTrip=reason;s.bench=s.spare=false
  note(reason+' · 切至 E 母线')
  return true
 }
 function switchSet(i){
  if((i!==0&&i!==1)||!main()||s.level<3||s.starting||s.fuel<=epsilon)return false
  if(s.online[i]&&main()===1)return trip('末台发电机解列')
  s.online[i]=!s.online[i];note('G'+(i+1)+(s.online[i]?' 并网':' 解列'))
  return true
 }
 function select(i){
  if((i!==0&&i!==1)||!s.coolers[i])return false
  s.lead=i;note(bankNames[i]+' 路主用')
  return true
 }
 function fault(i){
  if(i!==0&&i!==1)return false
  s.coolers[i]=!s.coolers[i]
  note(bankNames[i]+(s.coolers[i]?' 路排故':' 泵隔离'))
  if(!pumps())trip('主冷却全失')
  else if(!s.coolers[s.lead])select(1-s.lead)
  return true
 }
 function starterBlock(){
  if(main())return '主母线已供电'
  if(s.starting)return '正在黑启动'
  if(!pumps())return '先恢复至少一路冷却'
  if(s.protect||s.temperature>=R.tripK)return '等待总管降温'
  if(s.fuel*R.efficiency<R.mainMW)return '主燃料不足'
  if(!s.external&&s.auxFuel*R.auxEfficiency+s.ups*efficiency<R.auxMW*R.startTime)return '应急能源不足'
  return ''
 }
 function start(){
  if(starterBlock())return false
  s.start=0;s.starting=true;note('E 母线启动油泵与励磁')
  return true
 }
 function rescue(){
  if(!s.external&&(main()||s.auxFuel*R.auxEfficiency>=R.auxMW||s.ups>R.upsMJ*.2))return false
  s.external=!s.external;note('救援电源'+(s.external?'接入':'撤离'))
  return true
 }
 function isolate(id){
  const b=circuit(id)
  if(!b||!b.stage||['bench','spare'].includes(id))return false
  if(s.isolated.has(id))s.isolated.delete(id)
  else s.isolated.add(id)
  if(id==='water'||id==='shop')s.supplyRevision++
  note(b.title+(s.isolated.has(id)?' · 人工断开':' · 合闸'))
  return true
 }
 function bench(id){
  if(!['bench','spare'].includes(id)||!s[id]&&(!main()||s.level<3||s.low||s.protect))return false
  s[id]=!s[id];note(circuit(id).title+(s[id]?'接入':'卸载'))
  return true
 }
 function reason(id){
  const b=circuit(id)
  if(!b)return '未知支路'
  if(s.isolated.has(id))return '支路已断开'
  if(b.stage&&!main())return '应急保供'
  if(b.stage>s.level)return '等待分级复电'
  if(b.stage>=2&&s.protect)return '热保护'
  if(b.stage===3&&s.low)return '低电保护'
  return ''
 }
 const held=id=>reason(id)||s.feeds[id]?.block||''
 const powered=id=>!held(id)
 function integrate(dt,values){
  const load=demands(values)
  if(!pumps()||s.fuel*R.efficiency<R.mainMW)trip(pumps()?'主燃料不足':'主冷却全失')
  if(s.temperature>=R.tripK&&!s.protect){s.protect=true;note('超温 · 暂停工业与高功率支路')}
  if(s.protect&&s.temperature<=R.resetK){s.protect=false;note('总管温度复位')}
  // Reserve one maximum step so a partially funded frame cannot cycle the contactor.
  if(!s.low&&s.battery<=R.low*R.batteryMJ+R.batteryMW*.1/efficiency){s.low=true;note('主储能保底 · 高功率支路停用')}
  if(s.low&&s.battery>=R.rearm*R.batteryMJ){s.low=false;note('主储能恢复')}
  const online=main(),full=online*R.mainMW
  const mainCap=Math.min(full,s.fuel*R.efficiency/dt)
  const auxCap=!online&&s.auxTime>=R.auxDelay-epsilon&&!s.external?
   Math.min(R.auxMW,s.auxFuel*R.auxEfficiency/dt):0
  const external=!online&&s.external?R.upsMW:0
  const powerCap=mainCap+auxCap+external
  const discharge=online?clamp((s.battery-R.batteryMJ*R.low)*efficiency/dt,R.batteryMW):
   clamp(s.ups*efficiency/dt,R.upsMW)
  const available=powerCap+discharge
  // With both main loops isolated, the independent low-temperature E
  // circuit rejects the essential service heat. It also carries decay heat.
  const lead=preferred()
  const capacity=radiation(s.temperature,R.bankArea)
  const estimate=s.heat||5
  s.assist=!!online&&pumps()===2&&(s.temperature>=R.warnK||estimate>capacity*(s.assist ? .82:1.04))
  load.pump+=online ? .16*(1+Number(s.assist)):.13
  load.bench=s.bench?R.testMW:0
  load.spare=s.spare?R.spareMW:0
  let used=0,need=0,loss=0,lag=0,work=0,safetyHold=false
  function allocate(b){
   const {id,heat}=b,request=load[id]
   need+=request
   const block=reason(id)||(safetyHold||used+request>available+epsilon?'容量不足':'')
   if(!b.stage&&block)safetyHold=true
   const actual=block?0:request
   const old=s.feeds[id]
   if(old&&!old.block&&block&&request>0&&block==='容量不足')note(b.title+' · 卸载')
   if(block&&(id==='bench'||id==='spare'))s[id]=false
   if(old&&!old.block&&block&&['water','life','shop'].includes(id))s.supplyRevision++
   s.feeds[id]={request,actual,block}
   used+=actual
   if(id==='drive')lag+=actual*heat
   else loss+=actual*heat
   work+=actual*(1-heat)
   if(id==='shop'&&actual&&values.gaia?.charge){
    // Correct the shop's generic fraction to the measured charger split.
    const delta=(.15-heat)*values.gaia.charge/1e6
    loss+=delta;work-=delta
   }
  }
  for(const b of branches)allocate(b)
  if(s.starting){
   need+=R.startMW
   if(used+R.startMW>available+epsilon||branches.some(b=>!b.stage&&s.feeds[b.id].block))trip('励磁电力不足')
   else{used+=R.startMW;loss+=R.startMW}
  }
  const fromStore=Math.max(0,used-powerCap)
  let headroom=Math.max(0,powerCap-used)
  const upsIn=Math.min(headroom,R.upsChargeMW,Math.max(0,R.upsMJ-s.ups)/(dt*efficiency))
  headroom-=upsIn
  const packIn=online?Math.min(headroom,R.chargeMW,Math.max(0,R.batteryMJ-s.battery)/(dt*efficiency)):0
  const charge=packIn+upsIn
  const output=used+charge-fromStore
  s.generated=online?output:0;s.aux=auxCap?output:0;s.shore=external?output:0
  s.demand=need;s.draw=used;s.overload=need-used;s.peak=Math.max(s.peak,used)
  s.charge=charge;s.buffer=fromStore-charge
  s.ups=clamp(s.ups+dt*(upsIn*efficiency-(!online?fromStore:0)/efficiency),R.upsMJ)
  s.battery=clamp(s.battery+dt*(packIn*efficiency-(online?fromStore:0)/efficiency),R.batteryMJ)
  const mainBurn=s.generated/R.efficiency,auxBurn=s.aux/R.auxEfficiency
  s.fuel=Math.max(0,s.fuel-mainBurn*dt);s.auxFuel=Math.max(0,s.auxFuel-auxBurn*dt)
  s.fuelUsed+=mainBurn*dt;s.auxUsed+=auxBurn*dt;s.provided+=s.shore*dt
  s.delivered+=used*dt;s.effort+=work*dt
  // Released propulsion waste heat is not created again on shutdown.
  const released=s.exhaust*(1-Math.exp(-dt/R.engineLag))
  s.exhaust+=lag*dt-released
  loss+=released/dt+mainBurn+auxBurn-s.generated-s.aux+charge*(1-efficiency)+fromStore*(1/efficiency-1)
  s.heat=loss
  s.banks.fill(0)
  if(online&&lead>=0){
   s.banks[lead]=capacity
   if(s.assist)s.banks[1-lead]=capacity
  }else s.banks[2]=Math.min(R.emergencyLimit,radiation(s.temperature,R.emergencyArea))
  // Thermostatic bypass at the low temperature stop.
  const total=sum(s.banks)
  s.rejected=Math.min(total,Math.max(0,(s.temperature-R.floorK)*R.heatCapacity/dt+loss))
  if(total>s.rejected)s.banks=s.banks.map(q=>q*s.rejected/total)
  s.temperature+=dt*(loss-s.rejected)/R.heatCapacity
  s.vented+=s.rejected*dt
  s.time+=dt
  if(!online){
   const before=s.auxTime;s.auxTime+=dt
   if(before<R.auxDelay-epsilon&&s.auxTime>=R.auxDelay-epsilon&&s.auxFuel>0)note('E 应急机就绪')
   if(s.starting){
    s.start+=dt
    if(s.start>=R.startTime-epsilon){
     s.start=0;s.starting=false;s.starts++;s.external=false
     s.level=1;s.online[0]=true;s.auxTime=0;note('G1 并网 · 母港与转运复电')
    }
   }
  }else if(s.level<3){
   s.staging+=dt
   if(s.staging>=R.stageTime-epsilon){
    s.staging=0;s.level++
    if(s.level===2){s.online[1]=true;note('G2 并网 · 水站与机务复电')}
    else note('母线稳定 · 主机待人工点火')
   }
  }
  if(s.time>=nextSample-epsilon){
   s.history.push([s.time,s.draw,s.generated+s.aux+s.shore,s.heat,s.rejected,s.temperature])
   if(s.history.length>121)s.history.shift()
   nextSample=s.time+.5
  }
 }
 function advance(dt,values={}){
  if(!Number.isFinite(dt)||dt<=0)return
  while(dt>1e-9){
   const step=Math.min(dt,.1)
   integrate(step,values);dt-=step
  }
 }
 function balance(){
  return s.fuelUsed+s.auxUsed+s.provided+R.batteryMJ-s.battery+R.upsMJ-s.ups-
   s.effort-s.vented-s.exhaust-(s.temperature-R.inletK)*R.heatCapacity
 }
 function snapshot(){
  return {mode:'simulation',shipSeconds:s.time,bus:bus(),restoredThrough:s.level,isolated:[...s.isolated],
   trips:s.trips,starts:s.starts,fuelUsedMJ:s.fuelUsed,auxUsedMJ:s.auxUsed,providedMJ:s.provided,
   deliveredMJ:s.delivered,ventedMJ:s.vented,ratings:{...R},sets:[...s.online],loops:[...s.coolers],lead:bankNames[s.lead],
   batteryMJ:s.battery,upsMJ:s.ups,fuelMJ:s.fuel,reserveMJ:s.auxFuel,heatMJ:s.exhaust,temperatureK:s.temperature,
   mainMW:s.generated,auxMW:s.aux,externalMW:s.shore,batteryMW:s.buffer,requestedMW:s.demand,deliveredMW:s.draw,
   heatMW:s.heat,rejectionMW:[...s.banks],balanceMJ:balance(),feeds:branches.map(({id})=>({id,...s.feeds[id]}))}
 }
 note('双机并网 · A 路主用')
 return {s,advance,bus,main,pumps,trip,switchSet,select,fault,starterBlock,start,rescue,bench,isolate,held,powered,balance,snapshot}
}
