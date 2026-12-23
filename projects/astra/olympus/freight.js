import {myrmidon,handling,cycle} from './myrmidon.js'
import * as T from 'three'
import {ease} from './terrain.js'

export const arrival=16,completion=arrival+cycle
export function route(t){
 const r=(a,b)=>ease((t-a)/(b-a))
 const pressure=101*(r(0,1)-r(4,5))
 const inner=r(1,1.6)-r(3.3,4),outer=r(5,5.7)-r(8.6,9.3)
 const hatch=r(4.9,5.6)-r(8.6,9.3)
 const x=1.92*(1-r(9.3,10.6)),z=41.04-23.04*r(10.6,16)
 const y=-1.43-1.24*r(1.6,3.3)-2.37*r(6.8,8.6)
 const tray=-5.24+2.37*(r(5.7,6.8)-r(6.8,8.6))
 const robot=handling(t<arrival?cycle:t-arrival)
 const stage=[[1,'气闸复压'],[1.6,'打开内闸'],[3.3,'样品筒下降'],[4,'隔离载人舱'],[5,'气闸泄压'],[5.7,'开启卸货口'],[6.8,'托盘接货'],[8.6,'降至货运层'],[9.3,'关闭卸货口'],[10.6,'横移换轨'],[16,'沿独立货道运输'],[24.35,robot.stage],[27.5,'低温仓接收 · 工蚁归位'],[28.65,'充电对接']].find(([end])=>t<end)?.[1]||'入仓完成'
 const sample=t<arrival?new T.Vector3(x,y,z):robot.sample
 return {pressure,inner,outer,hatch,x,y,z,tray,stage,robot,sample,couple:r(24.35,24.85)-r(27.5,28),fill:r(24.85,27.5)}
}
export function freight(base,box,sign){
 const metal=0x435668,white=0xc5cfd1,dark=0x10202e,blue=0x89ebff,orange=0xee7926
 function group(name,parent=base){
  const g=new T.Group();g.name=name;parent.add(g);return g
 }
 const root=group('LC-01 / 低温仓与物流通道')
 const bot=myrmidon()
 root.add(bot.root);bot.root.rotation.y=-Math.PI/2
 for(const j of [-1,1]){
  box(root,metal,.62+j*.124,-5.632,16.56,.114,.045,3.96)
  box(root,orange,.62+j*.208,-5.603,16.56,.018,.011,3.96)
 }
 for(let i=0;i<19;i++)box(root,metal,.62,-5.605,14.75+i*.2,.094,.012,.02)
 const charge=group('MYR / 充电座',root)
 box(root,dark,.925,-5.412,15,.208,.392,.526)
 box(root,white,.917,-5.204,15,.18,.04,.522)
 box(root,blue,.813,-5.26,15,.022,.028,.306)
 box(charge,orange,.828,-5.32,15,.12,.087,.137)
 box(root,metal,0,-5.451,16.5,.44,.315,.44)
 box(root,orange,0,-5.267,16.5,.428,.054,.428)
 const cart=group('L01 / 真空货运车',root),tray=group('升降台',cart)
 const rod=group('伸缩顶杆',cart),bins=[]
 for(const k of [-1,1]){
  box(root,metal,k*.32,-5.51,29.52,.118,.148,23.95)
  box(root,blue,k*.32,-5.43,29.52,.054,.016,23.95)
  box(root,metal,1,-5.51,41.04+k*.29,2.8,.15,.101)
  box(cart,dark,k*.31,.057,0,.158,.105,.83)
  box(cart,blue,k*.31,.115,0,.087,.021,.51)
  box(root,metal,k*.645,-4.34,31,.095,.105,17.8)
  box(root,orange,k*.624,-5.28,31,.075,.084,17.8)
 }
 for(let i=0;i<12;i++){
  const z=22.4+i*1.55
  for(const k of [-1,1])box(root,metal,k*.66,-4.87,z,.098,1.31,.126)
  box(root,metal,0,-4.26,z,1.395,.092,.159)
  box(root,blue,0,-4.32,z,.75,.033,.107)
  box(root,dark,0,-5.63,z,1.41,.102,1.54)
 }
 box(cart,orange,0,.11,0,.58,.143,.76)
 box(rod,white,0,.5,0,.113,1,.12)
 box(tray,dark,0,-.033,0,.392,.066,.39)
 box(tray,orange,0,-.074,0,.281,.064,.28)
 box(root,dark,-1,-5.68,18,5.6,.14,8.28)
 box(root,metal,-2.04,-4.06,18,.19,3.32,8.26)
 box(root,dark,-1.76,-2.77,18,.45,.56,7.99)
 sign(root,'LC-01    /    低温仓      ·      TK–01',-1.517,-2.77,18,4.27,Math.PI/2)
 box(root,blue,-1.53,-3.086,18,.059,.043,7.82)
 box(root,metal,-.664,-5.257,18,.11,.152,6.5)
 const connector=group('TK-01 / 接收接头',root)
 box(root,orange,-.563,-5.052,16.5,.284,.148,.142)
 box(connector,white,-.409,-5.052,16.5,.224,.092,.093)
 box(connector,blue,-.295,-5.052,16.5,.042,.131,.128)
 for(const k of [-1,1]){
  box(root,metal,1.92+k*.414,-4.88,41.42,.086,1.15,.08)
  if(k<0)box(root,dark,k*.66,-4.82,31,.065,.894,17.8)
  box(root,metal,k*.72,-4.85,21,.1,1.39,2)
 }
 box(root,dark,0,-4.21,31,1.43,.025,17.8)
 box(root,dark,1,-5.66,41,3.12,.045,1.14)
 for(let i=0;i<5;i++){
  const z=15+i*1.5
  for(const k of [-1,1])box(root,white,-1.38,-4.353,z+k*.613,1.051,2.408,.085)
  box(root,metal,-1.293,-4.353,z,.95,2.27,1.138)
  box(root,dark,-.798,-4.222,z,.08,1.784,.934)
  sign(root,'0'+(i+1)+'    /    20 kg',-.749,-3.535,z,.83,Math.PI/2)
  for(const j of [0,1]){
   const bin=group('低温储位 '+(2*i+j+1),root)
   bins.push(bin)
   box(bin,blue,-.716,-4.809+j*.562,z,.104,.446,.76)
   box(bin,white,-.649,-4.809+j*.562,z,.048,.183,.32)
  }
 }
 function stock(kg){bins.forEach((b,i)=>b.visible=kg>=10*(i+1))}
 function move(q,preview=false){
  bot.root.position.set(.62,-5.61,q.robot.z)
  bot.pose(q.robot,preview)
  charge.position.x=.1*(1-q.robot.dock)
  connector.position.x=.091*q.couple
  cart.position.set(q.x,-5.42,q.z)
  tray.position.y=q.tray+5.42;rod.scale.y=tray.position.y
 }
 stock(0);move(route(0))
 return {root,move,stock,bot}
}
