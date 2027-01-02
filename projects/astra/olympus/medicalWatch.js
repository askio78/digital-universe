import {roster} from './gaiaSpec.js'
import {hour} from './gaiaCrew.js'
// Competency belongs to a specific crew member. Absence, relief and
// off-watch work are accounted separately. An answer is not a certificate.
export const lessons=[
 ['腕带写 G05，工单是 G06。','暂停并核对身份','先转交再更正'],
 ['A 门已发关门指令，尚无闭锁反馈。','打开 B 门','双门保持，查反馈'],
 ['监护、物资、身份、异常和下次复查已读回。','双签后再换责任','先离岗再补签']]
export const key=i=>roster[i].id
export const rosterIndex=id=>roster.findIndex(r=>r.id===id)
export const initDuty=()=>({progress:0,mentor:'',cert:false,failed:0,
 debt:Array(12).fill(0),extra:Array(12).fill(0),rest:Array(12).fill(0),sleep:Array(12).fill(0),recall:false,extension:false})
export const asleep=(i,h)=>{if(i===3)return h>=10&&h<18;const t=(h-roster[i].shift*8+24)%24;return t>=14&&t<22}
export const shift=(i,h)=>Math.floor(h/8)===roster[i].shift
export function fitFor(a){
 return !!a&&!a.retreat&&(a.stamina??100)>=25&&(a.health??100)>=80&&(a.air??900)>=600
}
export function dutyBoard(crew,clock){
 const s=initDuty(),h=()=>hour(clock())
 const eligible=i=>!crew.list[i]?.order02&&!crew.list[i]?.leave02&&fitFor(crew.list[i])&&!asleep(i,h())&&s.debt[i]<.001
 const qualified=i=>[3,7].includes(i)||i===10&&s.cert
 const instructor=()=>crew.list.length===12&&fitFor(crew.list[7])&&fitFor(crew.list[10])&&
  ![7,10].some(i=>asleep(i,h()))
 function answer(index,by='G11'){
  if(by!=='G11'||!instructor()||s.progress>=3||![0,1].includes(index))return false
  if(index!==[0,1,0][s.progress]){s.failed++;s.progress=0;s.mentor='';return false}
  s.progress++;s.mentor='G08';return true
 }
 function certify(by){
  if(by!=='G08'||!instructor()||s.mentor!==by||s.progress!==3||s.cert)return false
  s.cert=true;return true
 }
 // Overtime is paid back second for second. Neither travel nor protected
 // sleep cancels the outstanding debt. Active caregivers cannot rest in place.
 function advance(dt,working){
  const t=h()
  for(const a of crew.list){
   const i=a.i
   if(working.includes(i)){
    if(!shift(i,t)){s.debt[i]+=dt;s.extra[i]+=dt}
   }else if(!a.leg&&a.id==='room'+(i+2)){
    if(asleep(i,t)){s.sleep[i]+=dt;continue}
    const paid=Math.min(dt,s.debt[i]);s.debt[i]-=paid;s.rest[i]+=paid
   }
  }
 }
 return {s,h,eligible,qualified,answer,certify,advance}
}
