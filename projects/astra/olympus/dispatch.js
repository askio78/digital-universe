import {haul,keel,origin} from './keel.js'
import * as T from 'three'
import {ease} from './terrain.js'
import {myrmidon,handling} from './myrmidon.js'

export const delivered=55
const starts=[27,36.5,46],sources=[1.463,1.463,.67],dest=[3.38,2.72,2.06]
const station=origin
export function dispatch(t,k){
 const r=(a,b)=>ease((t-a)/(b-a))
 const index=t<33.75?0:t<43.25?1:2
 const rail=haul(t)
 const jobs=starts.map((start,i)=>{
  const arm=handling(2.8+Math.min(6.75,Math.max(0,t-start)))
  const x=k*T.MathUtils.lerp(sources[i],dest[i],arm.travel)
  return {arm,x,y:.57+.095*arm.lift,z:station-arm.inset,received:t>=start+5.55}
 })
 const {arm,x}=jobs[index]
 const from=index?dest[index-1]:0
 const approach=r(starts[index]-2.75,starts[index]-.1)
 const robot=T.MathUtils.lerp(k*from,x,approach)*(1-r(52.75,55))
 const phase=t>=delivered?'三座签收 · 工蚁归位':t>=52.75?'返回待命':t<starts[index]?['接收成品','残料匣升降对位','空箱推出转向'][index]:arm.stage.replace('样品筒','货物')
 const cameraX=T.MathUtils.lerp(robot*.72+k*.56,k*1.92,r(52.75,55))
 for(const j of jobs.slice(0,2)){
  j.z-=rail.distance;j.x+=k*rail.shift
 }
 return {rail,jobs,index,robot,cameraX,arm:{...arm,z:15+robot},phase,overview:r(51.7,54.7),view:r(24,26.8),
  fill:r(24.8,26.35),nozzle:r(24,24.8)-r(26.35,27),feed:r(24,25.55),
  raise:r(25.55,26.9)-r(32,33.9),slide:r(33.9,35.1),align:r(35.1,35.55),rise:r(35.55,36.45),
  tray:r(43.25,45),turn:r(45,45.9)}
}

export function dispatchDeck({root,node,box,disc,label,ink,metal,grey,white,cyan,orange}){
 const deck=node(root,'LC-01 / 出料交接区')
 box(deck,ink,0,-.093,-6.03,7.64,.164,1.62)
 for(let i=-6;i<=6;i++)box(deck,0x354659,.584*i,-.009,-6.03,.58,.018,1.61)
 for(const s of [-1,1]){
  box(deck,metal,0,.002,-6.46+s*.117,7.56,.004,.036)
  box(deck,cyan,0,.003,-6.46+s*.151,7.56,.006,.009)
 }
 const runner=myrmidon()
 runner.root.name='W02 / 出料工蚁'
 deck.add(runner.root)
 const line=keel({root,node,box,label,ink,metal,grey,cyan,white,orange})
 const lanes=[-1,1].map(k=>{
  for(const j of [-1,1])box(deck,metal,k*.67+j*.15,.003,-5.38,.047,.006,1.38)
  const lights=dest.map((dx,i)=>{
   const g=node(deck,['成品接收座','残料接收座','空箱回收座'][i],new T.Vector3(k*dx,0,station))
   if(i===2)box(g,ink,0,.043,0,.54,.086,.49)
   if(i===2)box(g,grey,0,.213,0,.394,.31,.361)
   box(g,[k<0?cyan:white,orange,metal][i],0,.364,0,.47,.042,.42)
   const top=box(g,metal,0,.397,0,.45,.026,.398)
   const front=node(g,'读数');front.rotation.y=Math.PI;front.visible=i===2
   label(front,[k<0?'H2O':'ORE','RES','TARE'][i],0,.208,.182,.29,.079)
   const led=box(g,cyan,0,.364,.211,.27,.012,.005)
   return {led,top,g}
  })
  return (d,loads)=>{
   lights.forEach(({led,top,g},i)=>{
    g.rotation.z=0
    if(i<2&&d)loads.push(g)
    if(i<2)g.position.set(k*dest[i]+k*(d?.rail.shift||0),0,station-(d?.rail.distance||0))
    led.visible=!!d?.jobs[i].received
    const ore=k===1&&i===0
    top.scale.y=ore?5:1
    top.position.y=ore ? .449:.397
   })
  }
 })
 const updateDeck=(k,d,loads,back)=>{
  line.pose(k,back?.car||d.rail)
  if(back?.grab===1||back?.parked)d.jobs[2].received=false
  lanes.forEach((update,i)=>update(k===2*i-1?d:null,loads))
  runner.root.position.set(d.robot,0,station-.62)
  runner.pose(d.arm)
 }
 return {rotor:line.rotor,pose:updateDeck,tick:line.tick}
}

// Local coordinates of each output module face towards -Z in the ship.
export function output({unit,node,box,disc,label,metal,ink,grey,white,cyan,orange,k,bin,block,glass}){
 const ice=k<0
 const product=block||node(unit,'净水转运罐')
 const lift=box(unit,metal,0,.22,1.22,.64,.03,.44)
 const piston=box(unit,grey,0,.1,1.22,.158,.2,.198)
 box(unit,ink,k*.235,.017,.671,.18,.034,.658)
 if(!ice)box(unit,grey,0,.232,.847,.436,.034,.294)
 let water,nozzle
 if(ice){
  disc(product,grey,0,.16,0,.148,.28).material=glass
  water=disc(product,0x168dcd,0,.025,0,.138,.265)
  for(const y of [.021,.299])disc(product,metal,0,y,0,.164,.042)
  for(const j of [-1,1])box(product,white,j*.168,.16,0,.03,.277,.095)
  box(unit,metal,0,1.116,.702,.085,.081,1.055)
  nozzle=disc(unit,grey,0,1.005,1.22,.051,.293)
  disc(unit,cyan,0,1.066,1.22,.067,.027)
 }
 const jaws=[-1,1].map(j=>{
  const pad=box(bin,metal,k*.235+j*.169,.16,0,.028,.133,.18)
  const stem=box(bin,grey,k*.235+j*.116,.105,0,.108,.082,.09)
  return {pad,stem,j}
 })
 return (p,d,loads)=>{
  product.rotation.z=bin.rotation.z=0
  if(loads)loads.push(product,bin)
  const [a,b]=d.jobs
  const travel=j=>1.22-(j.z-station)
  const offset=j=>k*1.463-j.x
  const initial=ice?.41:.25
  const top=initial+(ice?0:.212)*d.raise-(initial-.035)*ease((p.time-32)/1.9)+.375*d.rise
  lift.position.y=top-.015
  piston.position.y=(top-.03)/2;piston.scale.y=piston.position.y*10
  if(ice){
   nozzle.position.y=1.005-.128*d.nozzle
   water.visible=d.fill>0;water.scale.y=Math.max(.001,d.fill)
   water.position.y=.028+.1325*d.fill
  }
  if(ice||p.time>=24){
   product.position.set(offset(a),initial+(ice?0:.212*ease((p.time-25.55)/1.35))+a.y-.57,
    ice?travel(a):.494+.726*d.feed+travel(a)-1.22)
  }
  bin.position.set(-k*.235*d.align+offset(b),.375*d.rise+b.y-.57,
   T.MathUtils.lerp(.21+.103*p.eject,travel(b),d.slide))
  for(const {pad,stem,j} of jaws){
   const extend=ease((p.time-35.55)/.8)
   pad.visible=stem.visible=extend>0
   pad.position.x=k*.235+j*(.058+.111*extend)
   pad.position.y=.1+.095*extend
   stem.position.x=k*.235+j*(.062+.054*extend)
   stem.scale.x=Math.max(.001,extend)
  }
 }
}
