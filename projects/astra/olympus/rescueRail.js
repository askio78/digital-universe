import {damageKit,ink,rail,alloy,ceramic,amber,mint,ice} from './damageKit.js'
import {backupX as X,backupZ as Z} from './pressureSpec.js'
import {TOP} from './lift.js'

export function rescueRail(backup){
 const {group,batch,label,part,install}=damageKit()
 const root=group('L01-B · 右舷应急升降井')
 root.position.set(X,0,Z)
 const {box,flush}=batch(root)
 box(ink,0,15,-1.98,3.94,34,.14)
 box(rail,0,15,1.98,3.94,26,.12)
 for(const s of [-1,1]){
  box(rail,s*1.96,15,0,.09,34,4)
  for(const z of [-1.46,1.46]){
   box(ink,s*1.8,15,z,.32,34,.3)
   box(alloy,s*1.61,15,z,.08,34,.1)
  }
  box(ice,s*1.875,15,0,.04,33,.18)
  box(alloy,s*.32,15,-1.78,.08,33,.11)
 }
 for(let i=0;i<=105;i++){
  const y=i*.3-1.38
  box(i%5?alloy:amber,0,y,-1.69,.74,.05,.08)
  if(i%10===0)for(const d of [-1,1]){
   box(ink,d*1.84,y,0,.14,.21,2.78)
   box(amber,d*1.76,y,0,.025,.093,.45)
  }
 }
 const gates=[0,TOP].map(y=>{
  box(rail,0,y-1.78,2.26,3.96,.15,.61)
  box(ink,0,y+1.38,2.18,3.92,.75,.64)
  for(const s of [-1,1]){
   box(ceramic,s*1.47,y-.33,2.12,.96,2.75,.54)
   box(mint,s*1.04,y-.33,2.4,.052,2.74,.025)
   box(amber,s*.85,y-1.69,2.2,.07,.015,.55)
  }
  label(root,y?'L01-B   /   主轴':'L01-B   /   舰桥',0,y+1.34,2.515,2.56,.49)
  return [-1,1].map(()=>part(root,rail,0,y-.33,2.06,1,2.72,.09))
 })
 flush()
 const car=group('L01-B · 防坠平台',root)
 const deck=batch(car)
 deck.box(ink,0,-1.78,0,3.04,.17,3.76)
 deck.box(alloy,0,-1.685,0,2.84,.04,3.42)
 deck.box(rail,0,1.65,0,3.04,.17,3.64)
 deck.box(ice,0,1.53,0,1.13,.07,2.6)
 for(let n=-6;n<=6;n++)deck.box(rail,0,-1.658,.21*n,2.45,.012,.11)
 for(const s of [-1,1]){
  deck.box(ink,s*1.47,-.95,0,.12,1.59,3.64)
  deck.box(amber,s*1.36,-.47,0,.07,.08,3.56)
  deck.box(mint,s*.79,-1.635,0,.055,.022,3.42)
  for(const d of [-1,1])deck.box(ceramic,s*1.43,0,d*1.68,.16,3.3,.18)
 }
 deck.box(ink,0,-.24,-1.49,2.84,2.9,.14)
 deck.box(rail,0,.04,-1.36,2.47,2.23,.15)
 deck.box(amber,0,-.55,-1.19,2.74,.08,.08)
 deck.box(mint,0,.57,-1.267,2.25,.025,.04)
 label(car,'L01-B   /   应急梯',0,.19,-1.255,2.25,.41)
 label(car,'R    升降',0,-.13,-1.25,1.48,.26,0,'#ffbe88')
 deck.flush()
 const doors=[-1,1].map(()=>part(car,ink,0,-.23,1.78,.98,2.93,.08))
 install(root)
 function sync(){
  const {y,gate}=backup.s
  car.position.y=y
  const open=(pair,f)=>pair.forEach((m,i)=>m.position.x=(2*i-1)*(.5+.99*f))
  open(doors,gate);open(gates[0],y===0?gate:0);open(gates[1],y===TOP?gate:0)
 }
 sync()
 return {root,sync}
}
