import {powerScreen} from './powerScreen.js'
import {loopLamp} from './powerDeck.js'
import {serviceDrive} from './serviceDrive.js'
import * as T from 'three'
import {bays,power,thermal} from './engineering.js'
export function service(scene,box,label){
 const dark=0x111d2c,steel=0x465b6b,light=0xe4fbff,orange=0xf87a36,blue=0x6dd8ff
 const cylinder=new T.CylinderGeometry(1,1,1,20),cube=new T.BoxGeometry()
 const live=[0,1].map(()=>new T.MeshBasicMaterial())
 const gate=serviceDrive(scene,box,label),readout=powerScreen(scene,box)
 const stations=bays.map(({x,d,name},i)=>{
  const engine=i===power,end=engine?14:10,angle=d>0?Math.PI:0
  const block=(c,u,y,z,w,h,l)=>box(c,x+u,y,z*d,w,h,l)
  function part(geo,mat,u,y,z,w,h,l){
   const m=new T.Mesh(geo,mat)
   m.position.set(x+u,y,z*d);m.scale.set(w,h,l);scene.add(m);return m
  }
  const paint=c=>new T.MeshBasicMaterial({color:c})
  // Keep the doorway at the same deck datum as the axial corridor.
  block(steel,0,-1.76,3.6,3.3,.12,4.4)
  block(dark,0,1.34,3.5,3.4,.9,4.4)
  block(steel,0,-1.76,(end+5.6)/2,5.4,.12,end-5.6)
  block(dark,0,1.69,(end+5.6)/2,5.4,.18,end-5.6)
  block(dark,0,0,end,5.4,3.6,.2)
  for(let z=3;z<end-1;z++){
   block(0x8296aa,0,-1.69,z,1.46,.015,.94)
   for(const u of [-.56,.56])block(dark,u,-1.68,z,.08,.016,.62)
  }
  for(const k of [-1,1]){
   block(steel,k*2.57,0,2.12,3.1,3.6,.22)
   block(dark,k*1.41,-.39,2.38,.78,2.62,1.28)
   block(orange,k*1.03,-.39,1.67,.09,2.62,.1)
   block(steel,k*1.7,-.4,4.34,.2,2.65,2.9)
   block(steel,k*2.17,0,5.71,1.02,3.5,.19)
   if(engine&&k===1){
    block(steel,2.68,0,6,.16,3.6,.65)
    block(steel,2.68,0,11.87,.16,3.6,4.26)
    block(dark,2.68,1.43,8,.2,.63,3.5)
   }else block(steel,k*2.68,0,(end+5.6)/2,.16,3.6,end-5.6)
   block(light,k*.79,.84,4,.09,.06,3.8)
   block(blue,k*.83,-1.684,(end+1)/2,.04,.01,end-2)
   for(let z=6;z<end;z+=2){
    if(engine&&z===8)continue
    block(dark,k*2.52,0,z,.22,3.5,.19)
    block(light,k*1.55,1.52,z+.8,.16,.08,1.6)
   }
   const mat=engine?live[k<0?0:1]:paint(0x4695ae)
   const pipe=part(cylinder,mat,k*2.37,engine?1.24:-.28,(end+5.8)/2,.116,end-5.8,.116)
   pipe.rotation.x=Math.PI/2
   for(let z=6.7;z<end-1.5;z+=1.5){
    if(engine&&z<10.5)continue
    block(0x8199a7,k*2.51,.42,z,.14,1.25,1.34)
    block(orange,k*2.41,.59,z,.08,.06,.92)
    block(dark,k*2.39,-.25,z,.45,.44,.19)
   }
   const tank=part(cylinder,paint(0x415563),k*1.79,-.04,end-.81,.49,3.28,.49)
   for(const y of [-1.32,-.95,.76,1.1])part(cylinder,mat,k*1.79,y,end-.81,.52,.088,.52)
   for(const side of [-1,1]){
    block(dark,k*1.79+side*.39,-.1,end-1.17,.095,2.45,.11)
    block(0x96afbd,k*1.79+side*.39,-.1,end-1.24,.04,2.3,.04)
   }
   for(let n=0;n<6;n++)block(0xb4ccd2,k*1.79,-.35-.067*n,end-1.32,.28,.025,.035)
   if(engine)label(k<0?'A':'B',tank.position.x,.04,d*(end-1.35),.62,.32,angle)
  }
  block(dark,0,1.36,1.82,3.9,.92,.46)
  label(engine?'ENG  /  动力冷却':name+'  /  '+(d>0?'背部':'腹部')+'检修',x,1.29,1.54*d,2.54,.41,angle)
  block(steel,0,-.32,end-.72,2.22,2.7,.41)
  block(dark,0,-.18,end-.98,2.08,1.56,.16)
  const gate=part(cube,paint(0x3e4e5f),0,-.42,1.97,2.06,2.58,.16)
  const led=paint(blue)
  for(const k of [-1,1])part(cube,led,k*.94,-.4,1.61,.044,2.41,.035)
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=384
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const material=new T.MeshBasicMaterial({map})
  function screen(z,y,w){
   const m=new T.Mesh(new T.PlaneGeometry(w,w/2),material)
   m.position.set(x,y,z*d);m.rotation.y=angle;scene.add(m);return m
  }
  const closed=screen(1.84,-.08,1.55)
  screen(end-1.08,-.12,1.94)
  let last
  return (s,catalog,grid)=>{
   const model=catalog.get(s.slots[i]),open=engine||!!model
   const title=engine?thermal(s):model?.title||'空位封闭'
   const standby=engine&&grid&&!grid.main()?'前往 PM-01 配电台':engine&&grid&&grid.pumps()<2?'单路可用 · 检查配电台':
    s.thermal?'双路协同':s.loop?'A 路待命':'B 路待命'
   const key=title+s.tested[i]+(engine?standby:'')
   if(key===last)return
   last=key
   gate.visible=closed.visible=!open
   led.color.setHex(open?blue:orange)
   ctx.fillStyle='#091623';ctx.fillRect(0,0,768,384)
   ctx.textAlign='center';ctx.font='bold 52px sans-serif';ctx.fillStyle='#ffac62'
   ctx.fillText(engine?'普罗米修斯   /   热控':name+'   /   '+(model?.id||'K1'),384,84)
   ctx.font='bold 76px sans-serif';ctx.fillStyle='#deefff';ctx.fillText(title,384,204)
   ctx.fillStyle='#72e1d2';ctx.font='44px sans-serif'
   ctx.fillText(engine?standby:!open?'请先安装模块':s.tested[i]?'锁座自检通过':'按 E 检查锁座',384,313)
   map.needsUpdate=true
  }
 })
 return (s,catalog,locked,grid)=>{
  readout(grid)
  gate(locked)
  live.forEach((m,i)=>m.color.setHex(grid?loopLamp(grid,i):s.loop===i?0x56e8f3:0x344858))
  stations.forEach(update=>update(s,catalog,grid))
 }
}
