import * as T from 'three'
import {boarding10} from './boarding10.js'
import {shuttle10,advance10} from './shuttle10.js'
import {arcProfile,defaults,drill,layoutOf,neck,riseOptions,shaftBends,shaftPath,shoulder} from './harbour.js'
import {loopAxis} from './harbourModel.js'
import {sequence} from './fleet.js'
import {centralBerth,phases} from './berthControl.js'
import {travel01} from './berthSpec.js'

// Stable socket names, never derived from translated UI labels or from camera position.
export const memoryKey='olympus.harbour.c.v1'
export const berthNames=['中央','左舷','右舷']
export const transfers=['lower','port','starboard']
export const titles={axis:'主轴入口',service:'短颈检修层',hall:'弧顶接驳厅',lower:'中央泊位',port:'左舷站',starboard:'右舷站',
 dock1:'左舷登舰梯',dock2:'右舷登舰梯',ship0:'探索舰接收舱',ship1:'登陆舰接收舱',ship2:'资源舰接收舱'}
export const short={axis:'返回主轴',service:'检修层',hall:'接驳厅',lower:'中央泊位',port:'左舷站',starboard:'右舷站',
 dock1:'返回左舷廊',dock2:'返回右舷廊',ship0:'登探索舰',ship1:'登登陆舰',ship2:'登资源舰'}
const half=Math.PI/2,carSize=.74
export const exits={axis:half,service:half,hall:0,lower:0,port:half,starboard:-half,dock1:-half,dock2:half,ship0:0,ship1:0,ship2:0}
const next={
 axis:['hall','service'],service:['hall','axis'],hall:['lower','port','starboard','service','axis'],
 port:['lower','hall'],starboard:['lower','hall'],lower:['ship0','port','starboard','hall'],
 dock1:['ship1'],dock2:['ship2'],ship0:['lower'],ship1:['dock1'],ship2:['dock2']
}
const here=(p,c)=>Math.abs(p.y-c[1])<.001&&Math.abs(p.x-c[0])<=carSize&&Math.abs(p.z-c[2])<=carSize
export function fittings(rise=defaults().rise){
 const fleet=layoutOf({...defaults(),rise}),[axis,service]=shaftPath(),rail=loopAxis(rise)
 const sites={axis,service,hall:[316,-28,0],lower:fleet[0].point(19)}
 for(const f of fleet){
  sites['ship'+f.i]=f.at.slice()
  if(f.s){
   sites[transfers[f.i]]=[316,-47,37*f.s]
   sites['dock'+f.i]=f.point(19)
  }
 }
 // A level cabin on the two curved tracks. Direct hall ↔ lower follows the
 // port arc. The starboard half remains available from the starboard station.
 const t=shoulder/(2*(arcProfile(rise).length-1))
 const turns={hall:0,port:t,lower:.5,starboard:1-t}
 function track(start,end){
  let curve
  if(start in turns&&end in turns){
   let a=turns[start],b=turns[end]
   if(a===0&&b>.5)a=1
   if(b===0&&a>.5)b=1
   curve=new T.Curve()
   curve.getPoint=u=>{
    const at=rail.getPoint(a+(b-a)*u)
    at.x=sites.hall[0]
    return at
   }
  }else{
   curve=new T.CurvePath()
   const route=[sites[start]]
   if([start,end].includes('hall')&&[start,end].some(id=>['axis','service'].includes(id))){
    const path=[...shaftBends()]
    if([start,end].includes('axis'))path.unshift(sites.service)
    route.push(...(start==='hall'?path.reverse():path))
   }
   route.push(sites[end])
   for(let i=1;i<route.length;i++)curve.add(new T.LineCurve3(new T.Vector3(...route[i-1]),new T.Vector3(...route[i])))
  }
  return curve
 }
 return {fleet,sites,rise,rail,track}
}
export function portTransit(person,rise,changed=()=>{}){
 const s={fit:fittings(rise),stop:'axis',trip:null,checks:[false,false],heading:null}
 const side=drill(),central=centralBerth(s.fit),unit=central.s
 let guard=()=>''
 const sim={queue:side.queue,pos:side.pos,state:()=>side.queue[0]===0?'01 · '+status(0):side.state()}
 const sync=()=>changed(s.fit,sim.pos,unit)
 const setGuard=check=>{guard=check}
 function modules(list){
  if(sim.queue.length||s.trip||gate.reserved())return false
  central.setup(s.fit,list)
  return true
 }
 const near=()=>person.y===0&&Math.abs(person.x-neck.shaft[0])<1.73&&person.z>=-6.06&&person.z<=1.2
 const inside=()=>!!s.trip||s.stop!=='axis'||near()&&person.z< -1.2
 const active=()=>!!s.trip||sim.queue.length>0
 const visiting=()=>s.stop.startsWith('ship')?+s.stop.at(-1):-1
 const berthed=i=>!sim.queue.includes(i)&&(i===0?central.docked():sim.pos[i]===0)
 const gate=boarding10(s,unit,stroke,berthed,()=>sim.queue.length?'母港正在调度':guard())
 const available=()=>!gate.service()&&!active()&&!inside()&&sim.pos.every(v=>!v)&&central.docked()&&!guard()&&!s.pressureBlock?.()
 function refit(value){
  if(!riseOptions.includes(value)||!available())return false
  if(value===s.fit.rise)return true
  s.fit=fittings(value);central.setup(s.fit)
  s.checks.fill(false);sync()
  return true
 }
 function occupied(i){
  if(gate.committed(i))return '登舰梯或接收舱有人'
  if(i&&s.stop===transfers[i]&&Math.abs(person.z)>58.68)return '请退出登舰梯，回到通廊'
  return ''
 }
 function blocking(i){
  if(sim.queue.length)return '正在执行泊位操作'
  const personBlock=occupied(i)
  if(personBlock)return personBlock
  if(gate.reserved())return '登舰接驳或接回未清场'
  if(i===0&&aboard()==='lower')return '请先走出接驳舱，到 01 安全台'
  return guard()||s.pressureBlock?.(i)||gate.crew()||(berthed(i)?gate.read(i).hard:'')||(i===0?central.reason():'')
 }
 function startHead(){
  if(sim.queue[0]!==0)return
  if(!central.start())sim.queue.length=0
 }
 function dispatch(indices){
  if(!Array.isArray(indices)||!indices.length||indices.some(i=>!Number.isInteger(i)||i<0||i>2))return false
  if(gate.launch(indices)||indices.some(i=>blocking(i)))return false
  side.start([...new Set(indices)])
  startHead();sync()
  return sim.queue.length>0
 }
 function configure(force,trim,fault){
  return !sim.queue.length&&!s.trip&&!gate.reserved()&&central.configure(force,trim,fault)
 }
 function command(id){
  if(sim.queue[0]!==0)return false
  const block=guard()||occupied(0)
  if(id==='pause')return central.pause()
  if(id==='resume')return central.resume(block)
  if(id==='clear')return central.clear(block)
  if(id==='abort'&&central.abort(block)){
   sim.queue.splice(1)
   return true
  }
  return false
 }
 function status(i){
  if(sim.queue[0]===i){
   if(i===0)return unit.alarm?'联锁停机':unit.held?'已暂停':phases[unit.phase]
   return side.state().split(' · ')[1]
  }
  if(sim.queue.includes(i))return '等待调度'
  return sim.pos[i]?'已脱离':'已锁定'
 }
 // The main shuttle stays at the shoulder while a passenger takes a side lift.
 function carAt(i){
  let stop=i?'dock'+i:s.stop
  if(!i&&visiting()>0)stop=transfers[visiting()]
  if(i&&visiting()===i)stop=s.stop
  const t=s.trip
  if(t&&t.car===i){
   stop=t.open?t.door:t.distance<t.length/2?t.start:t.end
   return {at:t.at,stop,open:t.open}
  }
  return {at:s.fit.sites[stop],stop,open:i&&!berthed(i)?0:1}
 }
 function aboard(){
  if(s.trip)return null
  for(const i of [0,1,2]){
   const {at,stop,open}=carAt(i)
   if(open===1&&here(person,at))return stop
  }
  return null
 }
 function choices(){
  const stop=aboard()
  if(!stop)return []
  return next[stop].map(dest=>{
   const reason=dest.startsWith('ship')?gate.reason(+dest.at(-1)):stop.startsWith('ship')?gate.leave(+stop.at(-1)):gate.crew()
   return {dest,label:short[dest],blocked:!!reason,reason}
  })
 }
 function ride(end,destination){
  const start=aboard()
  if(!start||!choices().some(o=>o.dest===end&&!o.blocked))return false
  const dock=[start,end].find(x=>x.startsWith('dock'))
  const path=s.fit.track(start,end),at=s.fit.sites[start].slice()
  const aim=/^ship[012]$/.test(destination)?Number(destination.at(-1)):null
  if(aim!=null&&!start.startsWith('ship')&&gate.reason(aim))return false
  s.trip=shuttle10(start,end,dock?+dock.at(-1):0,path,at,person,aim)
  return true
 }
 function advance(dt,passenger=true,feed=''){
  if(!Number.isFinite(dt)||dt<=0)return
  if(sim.queue.length){
   if(sim.queue[0]===0){
    central.advance(dt,feed?'母港断电 · '+feed:guard()||occupied(0))
    // Legacy normalized position for the queue. Actual poses come from
    // independent encoders. Only completion can release the next ship.
    sim.pos[0]=unit.rail ? .4+.6*unit.rail : .22*(1-unit.sleeve)+.18*(1-Math.min(unit.fore,unit.aft))
    if(!central.active()){
     sim.pos[0]=Number(central.away())
     sim.queue.shift()
    }
   }else{
    if(!feed){side.step(dt);startHead()}
   }
   sync()
  }
  const t=s.trip
  if(!t)return
  gate.watch(t,passenger,feed)
  advance10(t,person,dt)
  if(t.done){
   const stop=t.home||t.end
   s.stop=stop.startsWith('dock')?transfers[t.car]:stop
   s.heading=exits[stop]
   gate.arrived(t);s.trip=null
  }
 }
 function walkable(x,z){
  const name=s.stop,[u,,v]=s.fit.sites[name],a=x-u,b=z-v
  const narrow=Math.abs(a)<=.284
  if(name==='axis'&&z>=-1.2)return z<=1.2
  if(Math.abs(a)<=carSize&&Math.abs(b)<=carSize)return true
  if(name==='axis')return narrow&&b>0&&z<=-1.2
  if(name==='service'){
   if(b<0)return false
   if(z< -1.21)return narrow
   return x>=304.40&&x<=327.60&&z<=1.55
  }
  if(name==='port'||name==='starboard'){
   const out=b*(name==='port'?1:-1)
   if(out<0||out>25+carSize)return false
   if(out<3.32)return narrow
   if(out<=21.68)return Math.abs(a)<=1.21
   if(!berthed(name==='port'?1:2))return false
   return out<25-carSize?narrow:Math.abs(a)<=carSize
  }
  if(a<0)return false
  if(a<3.30)return Math.abs(b)<=.284
  if(name==='hall'||name==='lower'){
   const width=name==='hall'&&a>9.15?1.72:name==='lower'&&a>=6.16?2.30:2.60
   return a<=17.49&&Math.abs(b)<=width
  }
  return a<=13.18&&Math.abs(b)<=2.085
 }
 function walk(dx,dz){
  if(s.trip)return
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.04))
  for(let j=0;j<n;j++){
   if(walkable(person.x+dx/n,person.z))person.x+=dx/n
   if(walkable(person.x,person.z+dz/n))person.z+=dz/n
  }
 }
 function atSafety(){
  return !s.trip&&s.stop==='lower'&&person.x>=s.fit.sites.lower[0]+12.25&&Math.abs(person.z)<=2.74
 }
 function servicePoint(){
  return s.trip||s.stop!=='service'?-1:person.x<305.55?0:person.x>326.45?1:-1
 }
 function inspect(){
  const index=servicePoint()
  if(index<0)return false
  s.checks[index]=true;return true
 }
 function stroke(i){
  if(i!==0)return sequence(sim.pos[i])
  return {drop:central.drop(),sleeve:unit.sleeve,lock:Math.min(unit.fore,unit.aft),fore:unit.fore,aft:unit.aft}
 }
 // Reserve each ship's entire motion until its lock operation has finished.
 // This radius is used only by free flight, not by D01's protected launch leg.
 function safeRadius(){
  let r=0
  for(const {i,box:[,y,z,,h,w]} of s.fit.fleet){
   const drop=sim.queue.includes(i)?travel01:stroke(i).drop
   r=Math.max(r,Math.hypot(-y+drop+h/2,Math.abs(z)+w/2))
  }
  return Math.ceil(r+3)
 }
 sync()
 return {s,sim,central,gate,configure,command,setGuard,modules,blocking,dispatch,berthed,refit,available,inside,near,active,aboard,carAt,choices,ride,walk,advance,inspect,atSafety,servicePoint,status,stroke,safeRadius}
}
