// Active components adopted from reviews/flagship-208/design.js (e34c121).
import {seats as baseline} from './stations.js'
export const levels={B:[0,.2,.4,.4],'B+':[0,.2,.2,.6],D:[-1.50,-.85,-.85,0]}
export const band=i=>i<4?0:i<10?1:i<14?2:3
export function seats(k){
 const p=baseline('B')
 if(k==='B')return p
 for(const r of p){
  const i=r.i,d=Math.sign(r.x),left=[0,1,2,3,4,5,6,7,8,9,10,11,11,10,14,14][i]
  r.y=levels[k][band(i)]
  const layout=k==='B+'?{10:[4.57,9.35,.62],11:[2.77,9.88,.39],14:[.94,12.62,.095]}:{
   0:[3.21,4.64,.30],1:[1.33,5.04,.12],2:[1.33,5.04,.12],3:[3.21,4.64,.30],
   4:[4.86,7.86,.19],5:[3.41,7.86,.28],6:[1.61,8.54,.084],
   9:[4.86,7.86,.19],8:[3.41,7.86,.28],7:[1.61,8.54,.084],
   10:[4.57,10.46,.60],11:[2.77,10.99,.30],14:[1.01,13.62,.106]
  }
  const t=layout[left]
  if(t){r.x=t[0]*d;r.z=t[1];r.yaw=t[2]*d}
 }
 return p
}
