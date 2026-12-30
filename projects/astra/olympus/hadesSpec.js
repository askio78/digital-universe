// The approved installation centres are shared with the V0.43 review.
// Metres in the parent ship, kilograms of M02 concentrate, active ship seconds.
import {lifts,lockLevels,floor,legs,rail,internal,sites,shell,auxiliary,takeoff} from './parts/model/intakeLayout.js'
import {slot} from './crossLine.js'
import {releaseAt,clearAt,completeAt} from './hadesLedger.js'
export {lifts,lockLevels,floor,legs,rail,internal,sites,shell,auxiliary,takeoff}
export const apron=-9,upper=-22,doorZ=-20.5,lower=-23.5
export const pitch=2.71
export const pointFor=({lane,index})=>[(lane==='Q'?328:316)+(index%3-1)*pitch,-7.54,index<3?-68.34:-70.76]
export const zones={industrial:[316,-9,-69.55],isolation:[328,-9,-69.55],organic:[304,-9,-69.55]}
export const stages=[
 [0,'复核箱号与座锁'],[1,'侧取夹爪伸出'],[3,'微升脱座'],[releaseAt,'密封侧取'],[7,'接收侧开门'],
 [9,'关内门 · 验封'],[10,'输出盒外门开启'],[clearAt,'导轨下降'],[14,'龙骨下方错层'],
 [19,'外轨平移'],[28,'HAD-01 入口下送'],[31,'下穿清洁走道'],[35,'进入接收双闸'],
 [37,'封闭验压 · 浓液复核'],[40,'区侧门开 · 转上滚道'],[43,'箱号分流'],
 [48,'吊送至分类位'],[52,'封存锁止 · 复核'],[completeAt,'暂存完成']
]
const linear=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)))
const smooth=t=>t*t*(3-2*t)
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*smooth(t))
const lift=(p,h)=>[p[0],h,p[2]]
export const lockDoors=[7.32,6.38,-57.63,-59.63]
// Discrete axial moves, with zero endpoint velocity at the reversals.
// A moving box remains within the compartment between shut leaves.
export function intakePose(job){
 const {t,seat}=job,[x,y,z]=slot(seat)
 const dest=pointFor(job),finalX=dest[0],high=-7.32
 const keys=[
  [3,slot(seat)],[releaseAt,[x,y+.076,z]],[6.4,[308.9,y+.076,z]],
  [7,[308.9,y,z]],[7.5,[308.9,y,z]],[9,[308.9,y,6.85]],
  [10.5,[308.9,y,6.85]],[11.65,rail[1]],[12,rail[1]],[13.45,rail[2]],[14,rail[3]],
  [17,rail[4]],[17.5,rail[5]],[18.2,rail[6]],[19,rail[7]],[28,rail[8]],
  [29.5,internal[1]],[31,internal[2]],[35,[308.82,-12,-56.68]],[35.5,[308.82,-12,-56.68]],
  [36.7,internal[3]],[37,internal[3]],[39.7,internal[4]],[40.5,lift(internal[4],-8.86)],
  [42.6,[308.82,-8.86,-62.75]],[43,[308.82,-8.86,-62.75]],
  [48,[finalX,-8.86,-62.75]],[49,[finalX,high,-62.75]],
  [52,lift(dest,high)],[53,dest],[completeAt,dest]
 ]
 const i=keys.findIndex(([until])=>t<=until)
 const box=i<0?dest:i===0?keys[0][1]:mix(keys[i-1][1],keys[i][1],linear(t,keys[i-1][0],keys[i][0]))
 const opening=(a,b,c,d)=>linear(t,a,b)-linear(t,c,d)
 return {box,phase:stages.findLast(([start])=>start<=t)?.[1],fraction:t/completeAt,
  fork:opening(1,2.5,5,6.4),jaw:opening(2.5,3,6.4,7),
  doors:[opening(7,7.5,9,9.5),opening(10,10.5,11.65,12),
    opening(35,35.5,36.7,37),opening(40,40.5,42.6,43)],
  // Local containment checks use dimensionless normalized leak-test progress.
  test:Math.max(linear(t,9.5,10)-Number(t>=10),linear(t,37,40)-Number(t>=40),0)}
}

// In-cell extraction of the output-side seal pack. Both isolation
// shutters remain mechanically shut for this entire no-cargo inspection.
export const serviceOrigin=[309.245,-9.18,7.055],serviceStroke=.84,serviceEnd=12
export function inspectPose(t){
 const dy=serviceStroke*(smooth(linear(t,2,5))-smooth(linear(t,7,10)))
 const phase=t<2?'双闸封堵':t<5?'向上抽出':t<7?'检查密封件':t<10?'回座锁紧':'复位检漏'
 return {dy,phase,fraction:t/serviceEnd}
}

// Configurable quasi-static simulator inputs. Never inherit the central
// vessel's proof ratings or present a design load as a measured vessel mass.
export const proof=Object.freeze({mass:300,parent:50000,trim:0,accel:1,factor:1.5,add:0,
 shear:350,bending:15000,offsetLimit:.60})
export function cantilever(options={},kg=0,store=[]){
 const v={...proof,...options}
 const {parent,mass,trim,accel,factor,add}=v
 if(![parent,mass,trim,accel,factor,add,kg,v.shear,v.bending,v.offsetLimit].every(Number.isFinite)||
  Math.min(parent,mass,v.shear,v.bending,v.offsetLimit)<=0||Math.min(add,kg,accel)<0||factor<1)
  throw Error('试载参数无效')
 const total=mass+kg/1000+add
 let lateral=60*(mass+add),longitudinal=trim*mass,unplaced=kg
 for(const parcel of store){
  const [x,,z]=pointFor(parcel)
  lateral+=-z*parcel.kg/1000;longitudinal+=(x-316)*parcel.kg/1000
  unplaced-=parcel.kg
 }
 if(unplaced<0)throw Error('载荷与锁位不符')
 // Reserve the furthest lateral socket for the pending box.
 const moment=lateral+70.76*unplaced/1000
 const dx=longitudinal/total,arm=moment/total-13.30,span=legs[1][0]-legs[0][0]
 const force=accel*total*factor
 const front=force*(legs[1][0]-316-dx)/span,rear=force-front
 const offset=moment/(parent+total)
 const peak=(v.single?force:Math.max(front,rear))+factor*accel*unplaced*.016/span,bending=peak*arm
 const ratio=Math.max(peak/v.shear,bending/v.bending,offset/v.offsetLimit)
 const safe=!v.single&&ratio<=1&&Math.min(front,rear)>=0
 return {total,dx,front,rear,force,arm,bending,moment,offset,ratio,safe}
}
