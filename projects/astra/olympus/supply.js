import {cargoView} from "./cargoView.js"
import * as T from 'three'
import {robotView} from './robotView.js'
import {route,completion,arrival} from './freight.js'
import {DOCK,seats} from './sortie.js'
const $=id=>document.getElementById(id)
export function supply(scene,renderer,berth,boat,release,wake){
 const {bay,depot,base,craft}=berth
 const cam=new T.PerspectiveCamera(52,1,.025,150)
 for(const obj of [depot.root,bay.tube,bay.freight,bay.capsule,...scene.children.filter(o=>o.isLight)])
  obj.traverse(m=>m.layers.enable(6))
 let mode='',t=0,commit=null,inventory,previous
 const robot=robotView(scene,depot,bay)
 const {kits}=berth
 let picked=-1
 seats.forEach(({name},i)=>{
  const b=document.createElement('button')
  b.textContent=name.slice(0,2);b.title=name+' · 检视或收回'
  b.onclick=()=>{
   picked=kits.select(i)
   for(const [j,item] of [...$('kitPick').children].entries())item.classList.toggle('on',j===picked)
  }
  $('kitPick').append(b)
 })
 const cell=cargoView(scene)
 const pages=['舱外服与背包','设备架与 S01','三机托架','低温仓','卸货演示','工蚁','货箱交接']
 function tab(i){
  robot.reset(i===5)
  cell.reset(i===6)
  kits.reset();picked=-1
  $('kitPick').hidden=i!==0
  for(const b of $('kitPick').children)b.classList.remove('on')
  t=0;mode=pages[i]
  for(const [j,b] of [...$('supplyNav').children].entries())b.classList.toggle('on',i===j)
  berth.update({...boat.s,storage:1})
  bay.update(0,!!inventory.cargo)
  depot.move(route(0));depot.stock(inventory.ice)
 }
 pages.forEach((name,i)=>{
  const b=document.createElement('button')
  b.textContent=name;b.onclick=()=>{if(!commit)tab(i)}
  $('supplyNav').append(b)
 })
 function start(s,finish=null,page=0){
  if(mode)return
  release();inventory=s;commit=finish
  previous=[base.visible,craft.visible];base.visible=craft.visible=true
  document.body.classList.add('surface')
  $('cargoView').hidden=false
  $('supplyNav').hidden=$('endSupply').hidden=!!commit
  tab(finish?4:page)
 }
 function close(){
  if(!mode||commit)return
  robot.reset(false)
  cell.reset(false)
  kits.reset();mode='';bay.cover.visible=true
  berth.update(boat.s);bay.update(0,!!inventory.cargo)
  depot.move(route(0));depot.stock(inventory.ice)
  ;[base.visible,craft.visible]=previous
  document.body.classList.remove('surface')
  $('cargoView').hidden=true;release();wake()
 }
 $('endSupply').onclick=close
 function draw(dt){
  t+=dt
  const i=pages.indexOf(mode)
  let title=mode,info=''
  function view(x,y,z,a,b,c){
   cam.position.set(DOCK+x,y,z)
   cam.lookAt(DOCK+a,b,c)
  }
  cam.up.set(0,1,0);cam.far=i===6?Math.max(480,350*innerHeight/innerWidth):150
  cam.layers.set(i>=3?6:1)
  bay.cover.visible=i!==2&&i!==4
  if(i<=1){
   if(!i)kits.draw(dt)
   const k=i?1:-1
   view(-k*1.1,-.086,41.837,k*1.73,-.297,41.906)
   info=i?'急救 · 维修 · 地质采样 · 信标　 /　下层保留样品接收位':picked<0?'六人配装　·　按座号抽出舱外服与背包':seats[picked].name+'　·　舱外服、头盔与生命保障背包　·　再按收回'
  }else if(i===2){
   bay.update(0,!!inventory.cargo)
   const dy=bay.fuselage.position.y
   view(.18,dy+.89,41.25,0,dy-.12,44.29)
   info='I–03 照明　 /　I–01 采样　 /　I–02 测绘　·　共用非增压机库'
  }else if(i===3){
   view(5.1,-3.21,20,-.9,-4.23,18)
   info='候船区下层　 /　水冰 '+inventory.ice+' kg　 /　100 kg　·　每格 10 kg'
  }else if(i===5){
   [title,info]=robot.draw(cam,dt)
  }else if(i===6){
   [title,info]=cell.draw(cam,dt)
  }else{
   const q=route(t)
   title=(commit?'实际卸货':'演示 · 不计入库存')+'　/　'+q.stage
   info='S01　→　D01 货运层　→　低温仓　·　气闸 '+Math.round(q.pressure)+' kPa'
   if(t>=arrival)info='MYR–01　·　20 kg　/　'+(t<24.35?'货运车 → 接收座':t<27.5?'低温仓接收中':'接收完毕 · 确认归位')
   bay.inner.position.z=-4.96+.62*q.inner
   bay.outer.position.z=-4.96+.62*q.outer
   bay.freight.position.z=-4.96+.61*q.hatch
   bay.capsule.position.set(q.sample.x,q.sample.y,q.sample.z-46)
   depot.move(q)
   depot.stock((commit?inventory.ice:0)+20*q.fill)
   if(t<9.3)view(6.62,-3.27,42.21,1.92,-3.45,41.04)
   else if(t<15.6)view(q.x+2.51,-3.42,q.z+2.25,q.x,-4.97,q.z-.71)
   else if(t<16)view(2.2,-3.43,19.6,.12,-5.04,17)
   else if(t<25)view(.87,-4.52,q.robot.z+1.58,.345,-5.18,q.robot.z)
   else view(4.15,-2.97,19.6,-.82,-4.27,17)
   if(t>=completion){
    if(commit){const finish=commit;commit=null;close();finish();return}
    tab(3)
   }
  }
  $('supplyTitle').textContent=title
  $('supplyNote').textContent=info
  cam.aspect=innerWidth/innerHeight
  cam.fov=cam.aspect<1?84:i<=1?70:i===2?40:i===5?48:52;cam.updateProjectionMatrix()
  renderer.render(scene,cam)
 }
 return {run:cell.run,start,close,draw,active:()=>!!mode}
}
