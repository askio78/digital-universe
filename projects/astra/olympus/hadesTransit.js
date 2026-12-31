import {apron,lifts,upper,floor} from './hadesSpec.js'

const near=(x,c,d)=>Math.abs(x-c)<=d
const inBox=(x,z,[a,b,w,d],r=.33)=>near(x,a,w/2+r)&&near(z,b,d/2+r)
// Fixed equipment kept clear of the central 2.4 m aisle. Includes the
// receiving well, capped service point, jambs, console faces and benches.
const solids=[
 [308.82,-44.78,2.75,3.18],[322.5,-44,1.18,1.58],
 [325.5,-45.6,3.02,2.76],[331.88,-52.74,3.23,1.4],
 ...lifts.flatMap(x=>[[x,-52.56,2.24,1.08],[x-1.41,-43.18,.26,.42],[x+1.41,-43.18,.26,.42]]),
 [329.85,-44.03,4,.24],
 ...[-1,1].map(d=>[329.85+d*1.46,-45.76,1.08,3.7])
]
export const inShelter=p=>p?.plane==='hades'&&inBox(p.x,p.z,floor.refuge,-.60)
export const station=p=>p.y!==apron?'':inShelter({...p,plane:'hades'})?'shelter':
 Math.hypot(p.x-311.56,p.z+47.48)<1.18?'service':
 lifts.some(x=>near(x,p.x,1.36))&&near(p.z,-51.24,1.05)?'work':''
export const carAt=(x,r=1.1)=>lifts.findIndex(u=>near(x,u,r))
export function deckClear(x,z,arrived){
 const i=carAt(x,1.04)
 if(z> -43.71){
  if(i<0){
   if(z> -43.62)return false
  }else if(z> -23.96)return z<=-21.02&&arrived(i)
 }
 if(z< -53.43||x<298.49||x>333.5)return false
 return !solids.some(b=>inBox(x,z,b))
}
export function hadesTransit(p,dc){
 const cars=lifts.map((x,i)=>({x,i,id:i?'HX-B':'HX-A',y:0,trip:null,gate:1}))
 const riding=()=>cars.find(c=>c.trip?.ride)
 const here=()=>p.y===apron||!!riding()
 const moving=()=>cars.some(c=>c.trip)
 const current=()=>cars[carAt(p.x,1.17)]
 const nearCar=()=>near(p.z,upper,3.12)&&current()
 const aboard=()=>near(p.z,upper,.94)&&near(p.x,current()?.x,1.01)&&current()?.y===p.y&&!current().trip
 const reason=c=>dc?.bypass?.locked?'05 · 外廊交通停用':dc?.s.id==='G01'?'G01 整段隔离':!c?.i&&dc?.failed('HAD')?'HX-A 停用 · 改乘 HX-B':''
 const available=i=>cars[i].y===p.y&&cars[i].gate>.995&&!cars[i].trip&&!dc?.bypass?.locked&&dc?.s.id!=='G01'
 function start(c,y,ride){
  if(!c||c.trip||c.y===y||reason(c))return false
  c.trip={from:c.y,to:y,t:0,ride}
  if(ride)p.target=y
  return true
 }
 const ride=()=>aboard()&&start(current(),p.y===apron?0:apron,true)
 function tick(dt){
  for(const c of cars){
   const a=c.trip
   if(!a)continue
   a.t=Math.min(6,a.t+dt)
   c.gate=Math.max(0,1-Math.min(a.t,6-a.t)/.65)
   const t=Math.min(1,Math.max(0,(a.t-.75)/4.5))
   c.y=a.from+(a.to-a.from)*t*t*(3-2*t)
   if(a.t===6){c.y=a.to;c.trip=null;c.gate=1}
   if(a.ride)p.y=c.y
  }
 }
 function upperClear(x,z){const i=carAt(x,1.04);return i>=0&&z>=-22.93&&available(i)}
 function call(){
  const c=nearCar()
  if(c&&!riding()&&(p.y===0&&p.z< -19||p.y===apron&&p.z> -25.06))start(c,p.y,false)
 }
 function step(dx,dz){
  if(p.y!==apron||riding())return
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.04))
  for(let i=0;i<n;i++){
   if(deckClear(p.x+dx/n,p.z,available))p.x+=dx/n
   if(deckClear(p.x,p.z+dz/n,available))p.z+=dz/n
  }
  call()
 }
 return {cars,here,aboard,current,nearCar,moving,riding,reason,available,ride,tick,call,step,upperClear}
}

export function transitHints(p,xport,pressure,intake,scene){
 const hx=xport.nearCar(),desk=station(p)
 if(!xport.here()&&!(hx&&p.y===0&&p.z< -18.99))return
 const $=id=>document.getElementById(id)
 $('deckName').textContent='X02　/　哈迪斯　·　'+(hx?hx.id+' 人员井':'HAD-01 清洁廊')
 $('readout').textContent=hx?hx.id+'　·　'+hx.y.toFixed(1)+' m　/　'+(hx.trip?hx.trip.ride?'升降中':'呼梯中':'停层'):
  'HAD-01　·　'+pressure.state('HAD').p.toFixed(1)+' kPa　·　'+(intake.job()?'箱轨作业中':intake.inspection?'检修自检':'密封接收')
 $('door').hidden=$('deckLift').hidden=true
 $('ride').hidden=!xport.aboard()
 $('ride').textContent=p.y?'上行 G01　R':'下行 X02　R'
 $('ride').disabled=!!hx&&!!xport.reason(hx)
 $('info').textContent=hx?xport.reason(hx)||(hx.trip?'请等候轿厢停稳':xport.aboard()?'R 乘梯 · 从开门侧离开':'沿灯带候梯，停稳后进舱'):
  desk==='shelter'?'四人避难位 · O 处置隔离、确认信标':desk==='service'?'E 远程检修 LC-01 侧取盒 · 绿色框内保持空闲':desk?'E 操作 HAD-01 · 向窗外观察密封箱轨':'沿双线到达查箱与复核台 · 密封窗外禁止进入'
 scene.fog.density=.014
}
