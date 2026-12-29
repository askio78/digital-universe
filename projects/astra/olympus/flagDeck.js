// Physical D++ deck, X measured aft, +Z port. Reference walking plane at eye Y=30.
import {seats} from '../reviews/flagship-208/design.js'
const desks=seats('D')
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
export function height(x,z){
 const a=x-79,u=Math.abs(z)
 if(a>=14.5)return 0
 if(u>=5.59)return -.85*Math.min(1,(14.5-a)/10.2)
 if(a>12.92||a>=11.64&&u<2.47)return 0
 if(a>=11.33&&Math.abs(u-3.94)<.82)return -.85*(12.92-a)/1.59
 if(a<2.2)return -.85-.65*Math.min(1,Math.max(0,(3.9-z)/7.8))
 if(a<5.6)return u>4.51&&!(z<0&&a<=3)?-.85:-1.5
 if(a<6.33&&u<.79)return -1.5+.65*(a-5.6)/.73
 return -.85
}
export function walkable(x,z,locks,id){
 const a=x-79,u=Math.abs(z)
 if(x<79.82||x>101.5||u>6.94)return false
 if(x>=97.816)return z>=-2.1&&z<=1.2
 if(x>94.24)return locks.valid(x,z,id)
 if(a>14.53)return true
 if(u>5.86)return true
 if(a>=4.03&&u>5.33)return false
 if(a<3.3&&z< -5.31)return false
 if(a<1.92)return z> -5.3
 if(a<2.46&&u<4.2)return false
 if(a<5.77&&u>4.23&&u<4.78&&a>2.99)return false
 if(a>=5.32&&a<=5.91&&u>.64&&u<4.75)return false
 if(a>11.34&&a<12.05&&u<2.65)return false
 if(a>11.15&&a<13.20&&u>2.48&&Math.abs(u-3.94)>.54)return false
 if(Math.hypot(a-8.25,z)<1.24)return false
 return desks.every(r=>{
  const dx=-z-r.x,dz=a-r.z,c=Math.cos(r.yaw),s=Math.sin(r.yaw)
  const l=dx*c-dz*s,b=dx*s+dz*c
  return Math.abs(l)>.87||b< -1.57||b>.73
 })
}
