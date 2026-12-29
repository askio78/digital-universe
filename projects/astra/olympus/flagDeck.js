// Physical D++ deck, X measured aft, +Z port. Reference walking plane at eye Y=30.
import {clearFloor,surfaceLevel} from './flagFloor.js'
export const pmStop={x:94.12,z:3.42}
export function joinBridge({add,line,link,place}){
 const station=(id,x,z)=>add(id,x,z,'bridge')
 line('bridgeCar',station('upper',100,0),station('brRear',98.25,0))
 station('brFront',94.16,0)
 for(const d of [1,-1]){
  const label=d===1?'P':'S',tag='br'+label
  const spot=(name,x,z)=>station(tag+name,x,z*d)
  line('brRear',spot('aft',98.25,.62),spot('lock',96.03,.62),spot('in',94.16,.62),'brFront')
  link(tag+'lock',spot('hold',96.03,4.19))
  place(0,tag+'hold',label+' · 气密待援室','Shift+B · 申请独立接应，抵达后人工清点')
  let before=tag+'in'
  if(d===1){
   line(before,station('bridge',93.86,1.01))
   line(before,station('emergency',pmStop.x,pmStop.z))
   before='emergency'
  }
  line(before,spot('ramp',94.16,6.42),spot('toe',82.68,6.42),spot('branch',82.68,5.03),
   spot('elbow',85.065,5.03),spot('systems',85.065,3.31))
  place(0,tag+'systems',label+' · 综合值更席','沿侧坡返回，舷壁为态势屏')
  if(d===1)line(tag+'toe',spot('fore',80.36,6.42),station('brCross',80.36,-4.90),
   station('brFlight',81.69,-4.90),station('bow',81.69,0))
 }
}
export const height=(x,z)=>surfaceLevel(-z,x-79)
export const eyeHeight=(x,z)=>surfaceLevel(-z,x-79,true)
export function walkable(x,z,locks,id){
 if(x>101.5||x<79.82||Math.abs(z)>6.94)return false
 if(x>=97.815)return Math.abs(z)<=.93||
  Math.abs(x-100)<=.59&&z>=-2.10&&z<=1.20
 if(x>=94.245)return locks.valid(x,z,id)
 return clearFloor(-z,x-79)
}
