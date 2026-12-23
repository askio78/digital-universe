import * as T from 'three'
import {route,completion} from './freight.js'
import {commissioned,levels,centres,smooth,prefix} from './hangars.js'
import {batch} from './hadesModel.js'
import {part,group,pane,board} from './hangarModel.js'
const split=9.3,header=38.8,crossing=19.35,intake=317.92,final=41.04
const track=b=>b.y-5.04
const lift=(y,d)=>[intake,y,header*d]
const bend=[intake,crossing,final]
export const capture=[intake,-5.04,final]
const start=b=>[b.x+b.d*1.92,track(b),53.04*b.d]
const throat=b=>[b.x,track(b),53.04*b.d]
const joint=b=>[b.x,track(b),header*b.d]
const cache=new Map()
// A sealed cassette enters a transverse guide only after the S01 shutter closes.
// All coordinates are in hull metres. Both hoists empty onto the same LC-01 car.
export function segments(b){
 if(cache.has(b))return cache.get(b)
 const path=[],d=b.d
 let time=split,from=start(b)
 function go(to,stage,speed=6){
  const span=Math.hypot(...to.map((p,i)=>p-from[i]))
  if(span<.00001)return
  const end=time+.46+span/speed
  path.push({from,to,stage,start:time,end})
  time=end;from=to
 }
 go(throat(b),'卸料座横移',2)
 go(joint(b),'密封筒退出泊位',4)
 go(lift(track(b),d),'接入本舷货梯')
 go(lift(crossing,d),prefix(d)+' 货梯下送',4)
 if(d<0)go(lift(crossing,1),'越过龙骨 · 横向移交',8)
 go(bend,'LC-01 接收联锁',2)
 go(capture,'转接井下送',4)
 const extra=time-split,value={path,duration:completion+extra,extra}
 cache.set(b,value)
 return value
}
export function handoff(b,t){
 const {path,duration,extra}=segments(b)
 const time=t<=split?t:Math.max(split,t-extra),freight=route(time)
 const move=path.find(a=>t>=a.start&&t<a.end)
 const before=t<split,transport=!!move
 let at
 if(before)at=[b.x+b.d*freight.x,b.y+freight.y,b.d*(freight.z+12)]
 else if(move){
  const f=smooth((t-move.start)/(move.end-move.start))
  at=move.from.map((v,j)=>v+(move.to[j]-v)*f)
 }else at=[316+freight.sample.x,freight.sample.y,freight.sample.z]
 const tray=before?freight.tray+b.y:null
 return {freight,at,tray,transport,time,duration,stage:move?.stage||freight.stage}
}
const steel=0x607789,ink=0x152938,ice=0x73deeb,orange=0xf87a35,white=0xbfccd1
function guide(p,shield,v1,v2){
 const axis=v1.findIndex((u,i)=>Math.abs(u-v2[i])>.0001)
 if(axis===-1)return
 const centre=v1.map((u,i)=>(u+v2[i])/2),size=[.08,.08,.08]
 // Leave a switching pocket at every elbow and level junction.
 const length=size[axis]=Math.abs(v1[axis]-v2[axis])-1.32
 if(length<=0)return
 const a=axis===0?2:0,b=3-axis-a
 for(const sign of [-1,1]){
  const at=[...centre]
  at[a]+=sign*.427
  p.box(steel,...at,...size)
  at[b]-=.29
  p.box(ink,...at,...size)
  at[a]-=sign*.048
  p.box(ice,...at,...size.map((u,i)=>axis===i?u:.032))
 }
 for(let n=1;n<length-.48;n+=3.84){
  const at=[...centre]
  at[axis]+=n-length/2
  for(const sign of [-1,1]){
   const pos=[...at];pos[a]+=sign*.52
   const s=[.17,.17,.17];s[b]=1.12
   shield.box(steel,...pos,...s)
  }
  for(const sign of [-1,1]){
   const pos=[...at];pos[b]+=sign*.495
   const s=[.17,.17,.17];s[a]=1.12
   shield.box(sign>0?orange:ink,...pos,...s)
  }
 }
}
export function cargoTrunk(parent){
 const root=group(parent,'EX-01 → LC-01 / 密封样品筒运送线')
 const tracks=group(root,'密封轨道 · 双层导向')
 const running=batch(tracks)
 part(root,'双舷货梯 · 支承与护罩',p=>{
  for(const b of commissioned){
   guide(running,p,start(b),throat(b));guide(running,p,throat(b),joint(b))
  }
  for(const d of [-1,1]){
   const set=commissioned.filter(v=>v.d===d)
   for(const y of levels){
    const xs=set.filter(b=>b.y===y).map(b=>b.x)
    if(!xs.length)continue
    const line=[...xs,intake].sort((a,b)=>a-b),ends=[line[0],line.at(-1)]
    for(let j=1;j<line.length;j++)guide(running,p,[line[j-1],y-5.04,header*d],[line[j],y-5.04,header*d])
    for(const x of centres)if(x>=ends[0]&&x<=ends[1]){
     p.box(steel,x,y-5.68,d*40.38,1.6,.28,4.62)
     p.box(ink,x,y-4.15,d*39.16,.68,1.28,.78)
     p.box(steel,x,y-2.84,d*40.28,.52,1.48,3.12)
    }
   }
   const base=levels[0]-5.04,high=levels[1]-5.04
   guide(running,p,lift(high,d),lift(base,d))
   guide(running,p,lift(base,d),lift(crossing,d))
   for(const sign of [-1,1]){
    for(const [lo,hi] of [[18.71,base-.66],[base+.66,high-.66],[high+.66,37.41]])
     p.box(ink,intake+.68*sign,(lo+hi)/2,d*header,.23,hi-lo,1.46)
    p.box(white,intake+.68*sign,28.09,d*(header-.77),.26,17.72,.22)
    for(const y of [20.64,24.36,30.3,35.6])p.box(orange,intake+.68*sign,y,d*(header-.93),.26,.79,.11)
   }
  }
  guide(running,p,lift(crossing,-1),lift(crossing,1))
  guide(running,p,lift(crossing,1),bend);guide(running,p,bend,capture)
  for(const k of [-1,1]){
   p.box(ink,intake+k*.68,crossing-.14,0,.21,1.38,77.65)
   p.box(steel,intake+k*.71,crossing+.54,0,.32,.27,77.68)
   p.box(steel,intake+k*.68,7.46,final,.21,24.86,1.42)
   p.box(white,intake+k*.69,7.46,final+.76,.23,24.82,.14)
   for(let j=-4;j<=4;j++)p.box(orange,intake+k*.83,crossing,8*j,.13,.95,.69)
   for(const z of [-13.7,13.7])p.beam(steel,[316+k*.76,12.4,z],[intake+k*.77,18.94,z+2.1],.64,.58)
  }
 })
 running.finish()
 const glass=group(root,'密封外管')
 for(const d of [-1,1]){
  for(const k of [-1,1])pane(glass,intake,28.73,d*header+k*.56,1.24,17.08,.028)
  board(root,prefix(d)+' / 货梯',intake,32.16,d*(header-.98),1.65,d>0?Math.PI:0)
 }
 for(const k of [-1,1]){
  pane(glass,intake,6.87,final+k*.56,1.24,23.27,.027)
  pane(glass,intake,crossing+k*.53,0,1.26,.03,76.16)
 }
 const carriage=part(root,'S01 / 接驳托架',p=>{
  // Twin side jaws release onto the LC-01 cart without occupying its tray.
  for(const k of [-1,1]){
   p.box(ink,k*.245,0,0,.073,.339,.45)
   p.box(orange,k*.249,.12,0,.095,.09,.462)
   p.box(ice,k*.285,-.049,0,.039,.06,.43)
  }
 })
 const receiver=part(root,'S01 / 接收盘',p=>{
  p.box(steel,0,-.037,0,.38,.074,.38)
  p.box(orange,0,-.098,0,.27,.058,.31)
 })
 root.traverse(o=>o.layers.enable(1))
 for(const m of [tracks,carriage,receiver])m.traverse(o=>o.layers.enable(6))
 function move(q,b){
  receiver.visible=!!q&&q.tray!==null
  carriage.visible=!!q&&q.transport
  if(receiver.visible)receiver.position.set(start(b)[0],q.tray,start(b)[2])
  if(carriage.visible)carriage.position.set(...q.at)
 }
 move()
 return {root,move,tracks,carriage,receiver}
}
