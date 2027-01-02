import {bayX} from './stockWalk.js'
import {socket} from './receiving.js'
export const home11=[1.875,107.40]
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=t=>{const u=clamp(t);return u*u*(3-2*u)}
export const throat11=1/1.85
export const load11=15
export const unit11='MYR-13'
export const cell11=60,hoist11=90
// Ring-local metres. Use the original 48 clean sockets. A sealed tank has
// 15 kg net, is never piped through the door, and retains its original slot.
export function stroke11(row){
 const u=socket(row.sector,0,row.bin),bay=bayX(row.sector)
 const x=u.x-.145,y=u.y+.001,z=home11[1],low=-1.107
 const pick=2.6,travel=d=>Math.max(2.5,Math.abs(d)*1.56)
 const arm=pick+travel(x-home11[0]),reach=arm+3.8
 const seat=reach+5,lift=seat+1,back=lift+5,below=back+3.8
 const pull=below+travel(x-bay),ready=pull+travel(z-106)
 const open=ready+travel(bay),cross=open+throat11,close=cross+travel(5.66)
 const turn=close+throat11,away=turn+travel(2.95),end=away*2+2
 function pose(t){
  const rev=t>=away+1,k=rev?end-t:t
  const r=(a,b)=>ease((k-a)/(b-a))
  const roll=clamp((k-open)/throat11)-clamp((k-close)/throat11)
  const down=k>=seat&&k<=back+1
  const loaded=k>=seat
  const px=home11[0]+(x-home11[0])*r(pick,arm)+(bay-x)*r(below,pull)-bay*r(ready,open)+2.95*r(turn,away)
  const pz=z+(106-z)*r(pull,ready)-5.66*r(cross,close)
  const target=px+.145
  // Approach from above. Release occurs only on the socket, never
  // between two stations. Return exactly along the same Cartesian axes.
  const raise=r(arm,reach)-r(back,below)
  const cy=low+(y-low)*raise+.024*(r(arm,reach)-r(seat-.5,seat)+r(seat,lift)-r(back,below))
  const cz=pz+(u.z-z)*(r(reach,seat-.5)-r(lift,back))
  const tank=loaded?[target,cy,cz]:[u.x,y,u.z]
  let phase=k<pick?'W05 退让':k<arm?'空车对位':k<reach?'升降对位':k<seat?'上夹具伸出':
   k<lift?'锁罐提离':k<back?'收臂':k<below?'降至运送位':k<ready?'带载退至库侧':k<open?'库侧横移':
   k<cross?'先开门':k<close?'满载过闸':k<turn?'队尾清空 · 复闭':k<away?'环厅交接':'E02 核封'
  if(rev)phase=k<pick?'W05 归位':k<arm?'空车归位':k<reach?'降臂':k<seat?'夹具撤出':
   k<lift?'原座归罐':k<back?'原封伸入':k<below?'升至原座':k<ready?'原库区对位':k<open?'库侧回送':
   k<cross?'队尾清空 · 复闭':k<close?'满载回库':k<turn?'先开门':k<away?'撤出环厅':'E02 核封'
  return {phase,t,end,k,rev,x:px,z:pz,gate:roll,tank,cap:[target,cy,cz],loaded,down,
   dock:Math.abs(k-seat)<.5,park:-Math.sign(bay)*1.875*r(0,pick),row,tool:k<ready,
   clearance:k>=cross&&k<=close,pivot:.15*r(cross,close),step:rev?'回送':'出库'}
 }
 return {pick,arm,reach,seat,lift,back,below,pull,ready,open,cross,close,turn,away,end,pose}
}
