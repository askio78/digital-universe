import {output,dispatch} from './dispatch.js'
import * as T from 'three'
import {ease} from './terrain.js'

export const complete=24
export function refining(t,lane,sample){
 const ice=lane<0
 const ramp=(a,b)=>lane?ease((t-a)/(b-a)):0
 const product=lane?Math.round(160*(ice?sample.ice:sample.metal)/100):0
 const phase=t<16?'托盘进站':t<17?'密闭接料':t<20?(ice?'融冰过滤':'对辊破碎'):t<22.5?(ice?'净水收集':'精矿压制'):t<complete?'接口复位':'加工完成 · 空箱待回收'
 return {time:t,delivery:dispatch(t,lane),lane,phase,product,residue:lane?160-product:0,travel:ramp(14,16),
  dock:ramp(16,17)-ramp(22.5,23.8),flow:ramp(17,21),fill:ramp(18,22.5),
  ram:ramp(20,21.1)-ramp(21.3,22),compact:ramp(20,21.1),eject:ramp(22,23.6),camera:ramp(11.7,14.4)}
}

export function refineries({root,node,box,disc,label,metal,ink,white,grey,cyan,orange}){
 const glass=new T.MeshStandardMaterial({color:0x91dafa,transparent:true,opacity:.21,depthWrite:false})
 const deck=node(root,'LC-01 / 双线加工平台')
 box(deck,ink,0,-.089,-4.68,3.88,.168,1.08)
 const machines=[-1,1].map(k=>{
  const ice=k<0,c=ice?cyan:orange,d=-k
  const g=node(deck,ice?'A / 融冰净化':'B / 选矿压制',new T.Vector3(k*.67,0,-4.62))
  g.rotation.y=Math.PI
  box(g,grey,d*.36,-.008,0,1.72,.016,1.06)
  for(const j of [-1,1]){
   box(g,metal,.15*j,.002,-.42,.043,.004,1.68)
   box(g,ink,.31*j,.62,0,.088,1.24,.31)
   box(g,white,.31*j,.61,.15,.086,1.18,.052)
   box(g,c,.31*j,.59,.18,.032,.83,.012)
   box(g,grey,.31*j,.1,0,.138,.2,.47)
   box(g,c,.31*j,.016,-.69,.024,.032,.74)
  }
  box(g,white,0,1.234,0,.8,.184,.544,.024)
  box(g,ink,0,1.239,.273,.656,.14,.012)
  label(g,ice?'A  /  ICE':'B  /  ORE',0,1.238,.281,.50,.113)
  const head=node(g,'密闭接料头')
  disc(head,metal,0,1.151,0,.085,.496)
  disc(head,ink,0,.93,0,.162,.084)
  disc(head,c,0,.892,0,.153,.019)
  disc(head,grey,0,.87,0,.137,.026)
  disc(g,grey,0,1.36,0,.118,.068)
  disc(g,metal,0,1.43,0,.056,.12)
  const x=d*.793
  box(g,metal,x/2,1.474,0,.81,.09,.093)
  disc(g,metal,x,1.35,0,.054,.326)
  const dots=Array.from({length:8},(_,i)=>box(g,c,x*(i+1)/9,1.476,.05,.064,.026,.009))
  const unit=node(g,ice?'过滤储水罐':'破碎压制仓',new T.Vector3(x,0,0))
  box(unit,ink,0,.11,0,.687,.22,.68,.026)
  box(unit,grey,0,.655,-.24,.58,.978,.11)
  const bin=node(unit,"残料匣");box(bin,orange,-d*.235,.1,0,.144,.13,.28)
  label(bin,'RES',-d*.235,.104,.144,.125,.045)
  let run,block
  if(ice){
   const tank=disc(unit,grey,0,.68,0,.238,.86);tank.material=glass
   const water=disc(unit,0x168dcd,0,.28,0,.217,.8)
   const level=disc(unit,cyan,0,.28,0,.218,.012)
   for(const y of [.26,1.11,1.23])disc(unit,y===1.11?cyan:metal,0,y,0,.267,.076)
   for(let i=0;i<9;i++)box(unit,white,.067,.34+i*.085,.235,i%4?.047:.098,.009,.012)
   for(const j of [-1,1]){
    disc(unit,metal,.285*j,.694,0,.034,.92)
    disc(unit,grey,.285*j,1.15,0,.058,.16)
   }
   label(unit,'H2O',0,.12,.345,.22,.074)
   run=p=>{
    const h=.8*p.fill*p.product/160*(1-p.delivery.fill)
    water.visible=level.visible=h>0
    water.scale.y=Math.max(.001,h/.8);water.position.y=.3+h/2;level.position.y=.3+h
   }
  }else{
   box(unit,white,0,1.183,0,.65,.138,.51,.018)
   const rolls=[-1,1].map(j=>{
    const r=node(unit,'破碎辊',new T.Vector3(.137*j,.963,.03))
    r.rotation.x=Math.PI/2
    disc(r,metal,0,0,0,.11,.34)
    disc(r,orange,0,.18,0,.064,.03)
    for(let i=0;i<8;i++){
     const a=i*Math.PI/4
     box(r,grey,Math.sin(a)*.116,0,Math.cos(a)*.116,.043,.33,.033).rotation.y=a
    }
    return {r,j}
   })
   box(unit,grey,0,.788,0,.63,.061,.49)
   box(unit,ink,0,.957,.246,.62,.317,.015).material=glass
   for(const j of [-1,1])box(unit,metal,j*.269,.506,0,.055,.582,.37)
   const press=node(unit,'压制头')
   box(press,grey,0,.652,0,.447,.08,.375)
   const piston=box(press,metal,0,.732,0,.188,.11,.175)
   box(unit,grey,0,.232,.231,.462,.034,.94)
   block=node(unit,'精矿锭')
   box(block,0xb5a283,0,.108,0,.366,.216,.316,.02)
   for(const j of [-1,1])box(block,ink,j*.117,.109,0,.027,.221,.321)
   label(unit,'ORE',0,.12,.345,.226,.076)
   run=p=>{
    for(const {r,j} of rolls)r.rotation.y=j*p.flow*Math.PI*10
    press.position.y=-.146*p.ram
    piston.scale.y=1+.146*p.ram/.11;piston.position.y=.732+.073*p.ram
    block.visible=p.fill>0
    block.position.set(0,.25,p.eject*.494)
    block.scale.y=Math.max(.001,Math.min(1,p.fill*2.5)*(1+.42*(1-p.compact)))
   }
  }
  const load=output({unit,node,box,disc,label,metal,ink,grey,white,cyan,orange,k,bin,block,glass})
  return (p,loads)=>{
   head.position.y=-.127*p.dock
   dots.forEach((m,i)=>m.visible=p.flow>0&&p.flow<1&&(i-Math.floor(p.flow*24))%3===0)
   bin.position.z=.21+.103*p.eject
   run(p)
   load(p,p.delivery,loads)
  }
 })
 return (p,loads)=>machines.forEach((run,i)=>p.lane===2*i-1?run(p,loads):run(refining(0,2*i-1,{ice:0,metal:0})))
}
