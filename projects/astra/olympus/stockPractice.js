import {checkpoint11} from './stockCrew.js'
import {transfer} from './transfer.js'
import {pressure} from './pressure.js'
import {stock11} from './stock11.js'
import {ants} from './gaiaAnts.js'
import {patrol} from './stockWalk.js'
import {prometheus} from './prometheus.js'
import {crewWatch,assignment,start} from './gaiaCrew.js'
import {initial,deposit,encode,decode} from './water.js'
import {waterFull} from './warehouse.js'

// Native water journal shape and actions in an isolated inventory. No
// command here can reach the live roster, gauges or browser storage.
export function trialData11(n=1){
 const s=initial()
 for(let i=0;i<n;i++){
  if(s.ice<16){s.total+=20;s.ice+=20}
  deposit(s,{id:'R02-'+(i+1),sector:1+(i+3)%8,lane:-1,product:150})
 }
 return s
}
export function exercise11(map,key,initialStock){
 const s=initialStock||trialData11(key==='full'?48:1)
 const clock=16*3600-start
 const dc=pressure(map.fit,true),grid=prometheus(),p={...checkpoint11,y:0},tram=transfer(p)
 const routes=[patrol(0),patrol(1)]
 const rail=Object.assign(tram.s,{hub:431,offset:90,delivery:{levels:[0,0,0]},patrols:routes.map(v=>v.step(0))})
 const crew=crewWatch(()=>map,dc),fleet=ants(crew)
 crew.add(13,true)
 for(const a of crew.list)a.id=assignment(a.i,16).dest
 crew.advance(.01,clock)
 fleet.expand(1);fleet.expand(2)
 const status={key,t:0,stop:false,loss:false,done:false,report:'',saves:0}
 const live={state:s,rows:()=>s.r02||[],saved:()=>true,unchanged(){},saving:()=>false,refresh(){},
  write(){status.saves++;return true}}
 const d={grid,rail,crew,pressure:dc,position:()=>({...p,plane:'R02'}),panel:()=>'舰内',
  mission:{batch:()=>null,live},monitor:{active:()=>false,duty:()=>false},drive:[true,true],ants:fleet}
 const api=stock11(d)
 function act(k){
  if(k==='power'&&grid.start()){
   status.stop=false
   return true
  }
  if(!api.act(k))return false
  if(k==='check'||k==='go'||k==='sign')status.stop=false
  if(k==='hold')status.stop=true
  return true
 }
 const h=.05
 function step(){
  status.t+=h
  grid.advance(h,{rings:2,gaia:fleet.demand(api.watts())})
  crew.advance(h,clock+status.t)
  fleet.advance(h);api.advance(h)
  if(grid.powered('crew'))tram.step(h,0,0)
  if(grid.powered('scan'))rail.patrols=routes.map(v=>v.step(h))
  if(api.s.staged&&api.clear()&&!rail.gate&&key!=='manual'){
   if(!act('go'))throw Error('11 · '+api.s.issue)
  }
  const j=api.job(),f=api.s.frame
  if(!status.loss&&['loss','clear'].includes(key)&&f&&f.loaded&&f.z<=103.02){
   grid.trip();api.advance(h);status.loss=true;status.stop=true
  }
  if(j?.hold&&grid.main()&&grid.s.level===3&&api.permit()==='')status.stop=true
  if(j&&j.t===f.end)status.stop=true
  if(!j&&api.signed()&&!api.booked()){status.done=true;status.stop=true}
 }
 let carry=0
 function tick(dt){
  if(!status.stop&&Number.isFinite(dt))carry+=dt
  while(!status.stop&&carry>=h-1e-9){carry-=h;step()}
  if(status.stop)carry=0
  return !status.stop
 }
 if(key==='full'){
  if(!waterFull(s.r02))throw Error('11 · 未满仓')
  const probe=decode(encode(s))
  probe.ice+=20;probe.total+=20
  try{deposit(probe,{id:'第 49 罐',lane:-1,sector:4,product:150})}catch(e){status.report=e.message}
  if(!status.report)throw Error('11 · 越界收货')
  status.stop=true
 }else if(key!=='manual'){
  if(!act('arm'))throw Error(api.s.issue)
  if(key==='back'){
   for(let i=0;i<2600&&!(api.s.frame?.rev&&api.s.frame.loaded&&api.s.frame.z>100.4);i++)step()
  }else if(key==='loss'||key==='clear'){
   for(let i=0;i<2400&&!status.loss;i++)step()
   if(key==='clear'){
    if(!act('power'))throw Error('11 · 黑启动受阻')
    tick(20)
   }
  }
 }
 return {d,api,act,tick,status,tram}
}
