import {inBypass} from './escape.js'
import {lifts,apron,lockLevels} from './hadesSpec.js'
import {links,gates as hatches,span} from './crewWay.js'
import {levels,hoists,prefix} from './hangars.js'
import {PORT} from './eva.js'
import {roof,shaftX} from './lookout.js'
import {X,TOP} from './lift.js'

// Dimensions are in the passenger chart of the indicated walking plane.
// q increases from the clean door (0) towards the damaged door (length).
// Volumes describe independently valved *crew* spaces, not the entire hull.
export const cabinKPa=101, oxygen=.2095, gateTolerance=.56 // clears the 0.54 m swept volume of the existing G01 jambs
export const backupX=X, backupZ=-4.55
export function liftAdvice(lifts,id){
 if(id==='L01'||id==='L01B')return lifts.has('L01')&&lifts.has('L01B')?'X100 双井停运 · 原侧室接应':id==='L01'?'请核 L01-B 备用井':'请核 L01 主井'
 if(!/^H[LR]B?$/.test(id))return '请走备用通路'
 const main=id.slice(0,2)
 if(lifts.has(main)&&lifts.has(main+'B'))return '双梯中断 · 就地监护呼援'
 return id===main?'请核对同舷备用梯':'请核对同舷主梯'
}
export const liftNames={HL:'左舷主梯',HR:'右舷主梯',HLB:'左舷备用梯',HRB:'右舷备用梯',L01:'舰桥主梯',L01B:'舰桥备用梯',HAD:'HX-A 接收主井'}
export const muster=[
 {id:'dc1',x:334,z:.53,postZ:-1.69,face:-Math.PI/2,name:'DC-01 · 前集结站'},
 {id:'dc2',x:372,z:-.53,postZ:1.69,face:Math.PI/2,name:'DC-02 · 后集结站'}
]
export const reserve=[
 {id:'DC-X1',x:331,y:0,z:-3.8,size:[2.6,2.9,2.4]},
 {id:'DC-X2',x:375,y:0,z:3.8,size:[2.6,2.9,2.4]}
]
// Serviceable from the two protected wall stations. The adjacent bays
// above are intentionally unoccupied. Capacity is standard gas, not volume
// of the high-pressure rack envelope.
export const banks=muster.map((p,i)=>({
 id:'DC-G'+(i+1),capacity:6000,box:[p.x+(i?-2.39:2.39),0,(i?1:-1)*4.52,4.05,3.24,3.8]
}))
export const capacity=banks.reduce((sum,b)=>sum+b.capacity,0)
export function stationAt(p){
 if(p.plane==='axis')return muster.find(t=>Math.abs(p.x-t.x)<.74&&Math.abs(p.z-t.postZ)<2.4)
}
const gate=(plane,x,y,z,axis,d,length,width)=>({plane,x,y,z,axis,d,length,width})
const along=(x,d=1)=>gate('axis',x,0,0,'x',d,3.1,3.18)
const near=(x,y,w=2)=>Math.abs(x-y)<w
export const qAt=(g,p)=>g.d*(p[g.axis]-g[g.axis])
export const crossAt=(g,p)=>g.axis==='x'?p.z-g.z:p.x-g.x
export const gatePoint=(g,q=0)=>[g.x+(g.axis==='x'?g.d*q:0),g.y,g.z+(g.axis==='z'?g.d*q:0)]
// Allow 610 mm for the turning crew member and 120 mm for a DC leaf.
// Keep the old buffer volume and align the safe end outside the car.
export const portFace=2.415
const harbourGate=(...args)=>({...gate(...args),tolerance:.76})
export const gateBox=g=>[...gatePoint(g,g.length/2),...(g.axis==='x'?[g.length+.32,3.4,g.width]:[g.width,3.4,g.length+.32])]
export const hangarZone=(d,y)=>prefix(d)+(levels.indexOf(y)+1)
export const sealZ=7.25
export const mainSide=p=>/^H[LR]/.test(p.plane)&&Math.abs(p.x-hoists[0])<2&&Math.abs(p.z)<33
export function compartments(fit,gaia=false){
 const zones=[]
 function add(id,name,volume,target,exit,gateList,contains,extra={}){
  const gates=Array.isArray(gateList)?gateList:[gateList]
  const desc={id,name,volume,target,exit,gates,contains,...extra}
  zones.push(desc)
 }
 for(const d of [-1,1])for(const [i,y] of levels.entries()){
  const side=prefix(d),plane=side+y,id=hangarZone(d,y)
  const g=gate(plane,hoists[1],y,12*d,'z',d,4.2,3.12)
  add(id,side+(i?' 上层':' 下层')+' · 人员廊',1860,side+(i?'-08':'-04'),'dc1',g,
   p=>p.plane===plane&&Math.abs(p.z)>=(mainSide(p)?sealZ:12),
   {side,d,y,primary:gate(plane,hoists[0],y,sealZ*d,'z',d,0,3.12)})
 }
 add('AX','主轴 · 341–359 m',178,'ax350','dc1',[along(341),along(359,-1)],
  p=>p.plane==='axis'&&p.x>=341&&p.x<=359&&Math.abs(p.z)<2)
 add('BR','舰桥 · 指挥区',832,'bridge','ax100',gate('bridge',97.38,TOP,0,'x',-1,2.7,17.6),
  p=>p.plane==='bridge'&&p.x<=97.38)
 for(const d of [1,-1]){
  const id=d>0?'P01':'S01'
  add(id,id+' · 气闸内廊',151,id,'ax100',gate('axis',PORT,0,7*d,'z',d,3.6,3.04),
   p=>p.plane==='axis'&&near(p.x,PORT,3)&&p.z*d>=7,{air:d})
 }
 for(const [id,x] of [['R01',201],['R02',431]]){
  add(id,id+(x===201?' · 居住环':' · 生态与总仓'),x===201?3800:4860,x===201?'room1':'rack2',x===201?'dc1':'dc2',
   gate(id,x,0,96.73,'z',1,1.96,3.04),p=>p.plane===id&&(p.z>=96.73||!near(p.x,x,1.65)),{ring:x})
 }
 for(const [id,x] of [['M01',285],['M02',339.5]]){
  add(id,id+(x===285?' · 分析室':' · 工程与 O2'),x===285?310:439,id,'dc1',
   [gate('axis',x,0,-20.5,'z',-1,1.76,3.32),...(gaia&&id==='M02'?[
    gate('axis',334,0,-23.95,'x',1,3,2.30),gate('axis',338,0,-30.5,'x',1,3,2.30)]:[])],
   p=>p.plane==='axis'&&p.z<=-20.5&&(!gaia||!inBypass(p))&&p.x>=x-10&&p.x<x+18)
 }
 add('LC','LC-01 · 调度与观察廊',950,'window','dc1',gate('axis',316,0,6,'z',1,4,3.06),
  p=>['stairs','process','freight'].includes(p.plane)||p.plane==='axis'&&p.z>=6&&p.x>300&&p.x<334)
 add('O1','O1 · 坞顶观测',560,'O1','dc1',gate('roof',shaftX,roof,11,'z',1,3.6,3.04),p=>p.plane==='roof'&&p.z>=11)
 add('PM','PM-01 · 动力检修',749,'grid','dc2',gate('axis',524,0,2.56,'z',1,3.05,3.03),p=>p.plane==='axis'&&p.x>518&&p.z>=2.56)
 for(const [stop,id,name,target] of [['hall','C0','弧顶厅','hall'],['lower','C1','01 安全厅','safety01']]){
  const [x,y,z]=fit.sites[stop],plane='port-'+stop
  add(id,'母港 · '+name,349,target,'dc1',harbourGate(plane,x+portFace,y,z,'x',1,2.76,6.91),p=>p.plane===plane&&p.x>=x+portFace,{stop})
 }
 for(const [i,stop,d] of [[1,'port',1],[2,'starboard',-1]]){
  const [x,y,z]=fit.sites[stop],plane='port-'+stop
  add('C'+(i+1),'母港 · 0'+(i+1)+' 登舰廊',298,stop,'dc1',harbourGate(plane,x,y,z+3.6*d,'z',d,3.88,4.14),
   p=>p.plane===plane&&(p.z-z)*d>=3.6||p.plane==='port-dock'+i||p.plane==='port-ship'+i,{stop})
 }
 add('HAD','HAD-01 · 清洁廊',1510,'had1','dc1',
  lifts.map(x=>gate('hades',x,apron,lockLevels[0],'z',-1,lockLevels[0]-lockLevels[1],2.92)),
  p=>p.plane==='hades'&&p.z<=lockLevels[0])
 // The fault covers the entire gallery INCLUDING the shared upper
 // landings. Both elevators are unavailable from the protected lower deck.
 add('G01','G01 · 全段及上层井口',2450,'g313','dc1',
  links.map(x=>gate('axis',x,0,hatches[0],'z',-1,hatches[0]-hatches[1],3.16)),
  p=>p.plane==='axis'&&(!gaia||!inBypass(p))&&p.x>=span[0]&&p.x<=span[1]&&p.z<=hatches[0]&&
   (p.z<=-16.5||links.some(x=>near(p.x,x,1.82))))
 return zones
}
export function exitFor(zone,p){
 if(!zone)return 'dc1'
 if(zone.id==='G01'&&p.plane==='hades')return 'shelter'
 return zone.id==='AX'&&p.x>350?'dc2':zone.exit
}
export function activeGate(zone,p){
 if(!zone)return
 if(zone.id==='BR'&&zone.gates.length===2)return zone.gates[+(p.z<0)]
 if(zone.id==='M02'&&zone.gates.length===3)return zone.gates[p.z< -27.5?2:p.z< -22.75?1:0]
 if(['G01','HAD'].includes(zone.id))return zone.gates.reduce((a,b)=>Math.abs(a.x-p.x)<Math.abs(b.x-p.x)?a:b)
 return zone.gates[zone.id==='AX'&&p.x>350?1:0]
}
export function inThroat(g,p,margin=0){
 return p.plane===g.plane&&Math.abs(crossAt(g,p))<=g.width/2+.18&&qAt(g,p)>=-margin&&qAt(g,p)<=g.length+margin
}
export function inBuffer(zone,p,margin=0){
 return !!zone&&zone.gates.some(g=>inThroat(g,p,margin?Math.max(margin,g.tolerance||0):0))
}
export function refuge(zone,p){
 if(!zone)return false
 return zone.contains(p)||inBuffer(zone,p,gateTolerance)
}
