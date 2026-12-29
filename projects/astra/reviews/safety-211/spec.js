// All new numbers are adjustable review assumptions, never live ship ratings.
import {bays,layers} from '../panorama-210/protection.js'
export {bays,layers}
export const pressure=101
export const rnd=(x,p=4)=>+x.toFixed(p)
export const clamp=x=>Math.max(0,Math.min(1,x))
export const span=(t,a,b)=>clamp((t-a)/(b-a))
export const boxCases=[
 {key:'shallow',name:'浅箱梁',h:.54,d:.46,t:.024,z:.11,top:3.51,low:-.18},
 {key:'deep',name:'外绕深箱梁',h:.42,d:.84,t:.020,z:-.14,top:4.12,low:-.795}
]
export const steel={E:200e9,rho:7850,length:14.92,postAxis:4.65}
// Transverse bending about the vertical axis. Include post centre spacing as the conservative span.
export function flexure(c,p=pressure,L=9.3){
 const {h,d,t}=c,q=p*1000*bays[1].h/2
 const I=(h*d**3-(h-2*t)*(d-2*t)**3)/12
 const M=q*L*L/8
 const mass=(h*d-(h-2*t)*(d-2*t))*steel.length*2*steel.rho
 return {span:L,I:rnd(I,8),momentKNm:rnd(M/1e3),stressMPa:rnd(M*d/2/I/1e6),deflectionMM:rnd(5000*q*L**4/(384*steel.E*I)),pairT:rnd(mass/1e3)}
}
export const panel=(b,t=.034,p=pressure)=>{
 const q=p*1000,I=t**3/12,M=q*b.h*b.h/8,E=70e9
 return {mm:t*1000,stripStressMPa:rnd(M*t/2/I/1e6),linearMM:rnd(5000*q*b.h**4/(384*E*I))}
}
export const windowCases={sound:'完好',outer:'外层失效',inner:'内层失效',both:'双层贯穿',probe:'测点失联'}
export function gasket(b,mode,p=pressure){
 // Steady pressure endpoints for the three seal groups, not a measured leak model.
 // For a real breach, no substitute aperture or fictitious calibrated leak rate is returned.
 const area=b.w*b.h,v=area*.062
 const mid=mode==='outer'?0:mode==='inner'?p:mode==='sound'?p/2:null
 return {area:rnd(area),interspaceM3:rnd(v),perimeter:rnd(2*(b.w+b.h)),mid,
  forceKN:rnd(area*p),innerKN:mid===null?null:rnd((p-mid)*area),outerKN:mid===null?null:rnd(mid*area)}
}
export const gate={near:15.68,far:18.38,start:14.86,mid:17.03,axis:.62,clear:1.06,wall:.20,
 side:2.44,sideGap:1.08,cabinW:2.30,depth:2.50,height:2.20,refugeW:3.7,radius:.265}
export const scenario={
 current:'现役失电',local:'独立保安',manual:'全失电手动',bypass:'左闸被占',hold:'X100 隔离',empty:'气源不足',lost:'压差失信',stop:'门槛受阻',normal:'日常通行'}
export const ranges={current:20,local:78,manual:106,bypass:78,hold:85,empty:72,lost:25,stop:32,normal:24}
export const policy={bankM3:18,lowM3:4,fillRate:2,cutoff:.3,standbyKW:.08,driveKW:1.2,holdKW:.42,designHours:.5,thermalMJ:1.0}
export function budget(){
 const v=gate.cabinW*gate.depth*gate.height
 const demand=v*(pressure-4)/pressure, electrical=policy.driveKW*12/3600+policy.holdKW*policy.designHours
 return {m3:rnd(v),refugeM3:rnd(gate.refugeW*gate.depth*gate.height),fullM3:rnd(demand),halfM3:rnd(demand*.5),reserveM3:rnd(policy.bankM3-1.25*demand),
  powerKWh:rnd(electrical),heatMJ:rnd(electrical*3.6),thermalMarginMJ:rnd(policy.thermalMJ-electrical*3.6)}
}
// Independent lane proposal. Input is BR pressure in kPa from an isolated run of the existing model.
// Deterministic timelines let the user rewind without resetting a live person or an actual gas bank.
export function evacuation(kind,time,curve,hand=-1){
 const t=Math.max(0,Math.min(time,ranges[kind])),manual=kind==='manual',normal=kind==='normal',original=kind==='current'
 const lane=kind==='bypass'?1:hand,g=gate,ref=kind==='hold',gasFail=kind==='empty'
 const base=normal?pressure:curve[Math.round(t*20)],air=gasFail?policy.lowM3:policy.bankM3
 let stage='检测压差',entry=0,exit=0,side=0,x=-1.01,z=g.start,p=101,gas=0,outcome='待转移'
 const setup=normal?2:manual?12:kind==='bypass'?8:5
 const door=manual?4:1.6
 const a=setup+door,b=a+3.4,c=b+door
 const floor=normal?101:curve[Math.round(c*20)]
 const refill=normal?0:(101-floor)/policy.fillRate
 const ready=c+refill+(manual?6:2),open=ready+door,arrive=open+(ref?6:3.8),finish=arrive+door
 if(original){
  p=101
  entry=exit=1-span(t,0,.65)
  stage=t<.65?'原双闸正在闭合':'无供电，不能均压转移'
  outcome='仍在受损侧'
 }else if(kind==='lost'||gasFail){
  stage=gasFail?'独立气源未达单轮下限':'压差读数不可信'
  outcome='拒绝启闸，原位待救'
 }else{
  const blocked=kind==='stop'
  const approach=span(t,.6,setup-.4)
  x+= (lane*g.axis-x)*approach
  const pause=blocked?a+1.48:b
  z+=(g.mid-g.start)*span(Math.min(t,pause),a,b)
  // The damaged side and buffer are coupled until the door seats. The gas supply is finite.
  p=101+(base-101)*span(t,.5,setup-.25)
  entry=span(t,setup,a)-(blocked?0:span(t,b,c))
  if(!blocked&&t>=c){
   p=Math.min(101,floor+(t-c)*policy.fillRate)
   gas=(p-floor)/101*budget().m3
  }
  const free=!blocked&&t>=ready&&Math.abs(101-p)<=policy.cutoff&&entry===0
  if(free){
   const k=span(t,ready,open)-span(t,arrive,finish)
   if(ref){
    side=k
    x+=lane*(4.19-g.axis)*span(t,open,arrive)
   }else{
    exit=k
    z+=(19.62-g.mid)*span(t,open,arrive)
   }
  }
  stage=t<.6?'监测与清点':t<setup?(kind==='bypass'?'左闸占用，改走右列':manual?'人工核表、机械均压':normal?'确认同压与占用':'接入独立气源，入口均压'):
   t<a?'解锁受损侧':t<b?'经入口进入短闸':t<c?'确认门槛清空，锁闭入口':
   t<ready?'入口已锁，补气并复核':t<open?(ref?'侧室同压，开侧门':'候梯区同压，开后门'):
   t<arrive?(ref?'进入独立待援室':'步入候梯前室'):t<finish?'复核净空后关门':'闭锁，等待人工清点'
  if(t>=b)outcome='短闸内，未交接'
  if(t>=arrive)outcome=ref?'侧室待援，未脱险':'抵达候梯区，未签收'
  if(blocked&&t>=pause){outcome='人员卡在入口';stage='禁止夹闭，后门和侧门闭锁'}
 }
 const phase=t<setup?'before':t<a?'open':t<b?'walk':t<c?'shut':t<ready?'fill':t<open?'leaving':t<arrive?'walk':'arrived'
 return {t:rnd(t),stage,outcome,x:rnd(x),z:rnd(z),lane,entry:rnd(entry),exit:rnd(exit),side:rnd(side),p:rnd(p),br:rnd(base),gas:rnd(gas),remaining:rnd(air-gas),phase,
  refuge:ref,manual,original,complete:false,arrival:!original&&!['empty','lost','stop'].includes(kind)?rnd(arrive):null}
}
