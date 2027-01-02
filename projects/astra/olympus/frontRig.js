import {group,box,outline,ring,type,batch,platform,rail,tick,steel,orange,teal,yellow,colors} from './passageRig.js'
import {medicalDeck} from './medicalDeck.js'
import {medicalParty} from './medicalScenes.js'
import {place04,occupants04} from './frontPose.js'
import {publicDeck} from './gaiaDeck.js'
import {quarters} from './quarters.js'
import {profile} from './shaftLimits.js'
import {ant} from './parts/crew/equipment.js'
import {person} from './gaiaPerson.js'
import {ward} from './medicalSpec.js'
const pi=Math.PI
export function frontRig(p){
 // Use the same constructors and anchors as R01. A cut height is display-only.
 const native=group(p,0,1.70,100);native.rotation.y=pi
 const pieces=new Map()
 function add(parent,c,x,y,z,w,h,d){
  if(y>1.04||x>1||x< -60)return
  if(parent.position.z===100){
   if(h>1.7){
    const lo=y-h*.5;h=Math.min(h,Math.max(.07,-.96-lo));y=lo+h*.5
   }
   if(y>-.12)return
   if(!pieces.has(parent))pieces.set(parent,batch(parent))
   pieces.get(parent).add(c,x,y,z,w,h,d)
  }else if(y<.98){
   const a=box(parent,c,x,y,z,w,h,d,h>1.75?.29:1)
   if(h>1.75)box(parent,orange,x,.10,z,w,.038,d)
   return a
  }
 }
 const cb=medicalDeck(native,add,()=>{})
 quarters(native,add,()=>{});publicDeck(native,add,()=>{})
 for(const b of pieces.values())b.finish()
 platform(p,1.65,0,12.7,6.2);platform(p,0,4.35,3.55,2.61)
 platform(p,0,5.55,3.48,3.77,steel)
 for(let d of [-1,1])rail(p,d*1.72,5.66,.12,3.58)
 type(p,'R01   /   TRANSFER',0,2.85,2.71,.36);type(p,'A01   /   07',19.34,-1.33,1.96,.32)
 type(p,'AS – R    /    RECEPTION',44.64,2.24,2.67,.35)
 type(p,'AS – S     CLEAN',44.05,-2.39,2.43,.35)
 type(p,'AS – I',54.7,2.22,1.48,.33)
 type(p,'ISO    /    4.40 m',50.2,2.45,2.32,.34)
 type(p,'AS – E',58.5,1.35,1.96,.36,'#ffca72')
 for(let i=0;i<60;i++){
  box(p,i%5===0?teal:steel,i,.021,1.18,.035,.009,i%5===0?.23:.09)
  if(i%5===0)type(p,String(i),i,.84,.4,.21)
 }
 for(let i=0;i<7;i++)box(p,teal,42.6,.037,.38+i*.5,.04,.02,.28)
 for(let i=0;i<32;i++)box(p,0x61d5ff,42.78+i*.42,.04,3.65,.215,.008,.033)
 for(const s of [ward.A,ward.B])tick(p,s,ward.z)
 const zone=outline(p,yellow,19.34,.11,-3.1,.81,.19,2.16,.04)
 const bed=outline(p,teal,56.4,.12,4.36,2.16,.2,.81,.037)
 ring(p,55.1,.032,3.4,profile.swing/2,.022,yellow)
 ring(p,19.50,.032,0,profile.swing/2,.022,yellow)
 const y=group(p,201,1.7,100);y.rotation.y=pi
 const rigs=[medicalParty(y),medicalParty(y)]
 const bot=ant(p,'B01',42.6,-1.27,pi)
 const roster=new Map()
 // The transfer strip is a metric longitudinal section of the spoke.
 platform(p,0,99.9,12.1,3.1)
 platform(p,0,50.4,3.55,93.4)
 for(let j=0;j<9;j++){
  const v=95.5-10*j
  type(p,(10*j)+'   /   90 m',-2.71,v,1.94,.31)
  for(let k of [-1,1])rail(p,1.8*k,v-5,.086,9.54,.155)
 }
 const car=group(p)
 platform(car,0,0,3.5,3.8,0x296377)
 for(let k of [-1,1])rail(car,k*1.72,0,.07,3.8,.96)
 const caution=outline(p,colors.red,0,.71,0,2.23,1.44,.88,.052)
 return (m,view)=>{
  const w=m.w,run=m.run,fs=m.front04.s,time=m.clock()
  cb({clinic:m.clinic})
  const team=occupants04(m),q=team[0]
  const cx=q?201-q.x:m.q.phase==='home'?19.34:54.56
  const cz=q?100-q.z:m.q.phase==='home'?-3.1:3.50
  const stop=run?.s.stopped
  for(const [i,rig]of rigs.entries()){
   rig.root.visible=!!team[i]
   if(team[i])place04(rig,team[i],time,!i&&run&&!run.s.hold)
  }
  bed.visible=!!w.mobile||!q
  zone.visible=cx<36||view==='room'||view==='all'
  caution.visible=!!(stop&&q&&!q.foot)
  caution.position.set(cx,.71,cz);caution.rotation.y=-((q?.angle||0)-pi)
  car.visible=m.front04.cabin.s.busy
  car.position.z=95.5-m.front04.cabin.s.offset
  const helper=m.front04.helper()
  bot.root.visible=bot.spot.visible=!!helper&&!helper.job
  bot.set(time,fs.move);bot.retreat(-1.27-(fs.offset||0))
  const pins=[['AS-R · 交接',45.7,1.92,2.33],['AS-I · 原床',56.4,1.53,4.7],
   ['A01–07 · 侧余 85 mm',19.34,1.3,-3.15,'gold'],['B01 · '+(fs.move?'退让中':fs.core?'已锁止':'清洁侧'),42.6,1.45,-1.27-(fs.offset||0)],
   ['A · '+Math.round(100*w.A)+'%',48,2.14,3.69],['B · '+Math.round(100*w.B)+'%',52.4,2.14,3.69],
   ['AS-E · 只出',58.5,1.24,1.62,'gold'],['R01 · 同步车',0,1.72,car.position.z]]
  for(const a of roster.values())a.root.visible=false
  for(const a of m.crew.list){
   if(a.transport)continue
   const s=m.crew.location(a)
   if(s?.plane!=='R01'||s.x>203||s.x<141||s.z<94.5)continue
   if(!roster.has(a.i))roster.set(a.i,person(p,a.i,a.suit,false))
   const h=roster.get(a.i)
   h.root.visible=true;h.root.position.set(201-s.x,.01,100-s.z)
   h.root.rotation.y=pi+(s.angle||0)
   h.pose((a.yield04?a.yield04.t<1:a.leg)?'walk':'stand',time*4.5)
   if(a.yield04)pins.unshift([a.r.name+' · 侧带',201-s.x,1.88,100-s.z,'gold'])
  }
  if(stop)pins.unshift(['制动保持',cx,2.04,cz,'bad'])
  else if(q?.syncing)pins.unshift(['锁定第 '+(1+((q.spoke%8)+8)%8)+' 辐条',cx,2.2,cz,'gold'])
  const [x,z,width]=({room:[19.34,-1.24,8.7],bed:[55.7,3.2,8.41],gate:[50.3,3.08,14],
   all:[30,0,68],spoke:[0,49.8,12]})[view]||[cx,cz,q?.ring04?10:9.6]
  return {aim:[x,.62,z],width,height:view==='spoke'?111:view==='all'?20:width*.82,
   eye:view==='spoke'?[0,1,.00001]:[.36,1.28,-1],pins}
 }
}
