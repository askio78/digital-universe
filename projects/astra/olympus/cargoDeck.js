// Coordinates relative to the LC-01 centreline. The pressure window is at x=3.2.
export const drop=3.91
export function cargoDeck(){
 const car={depth:0,lower:false,moving:false,time:0,gate:1}
 car.inside=(x,z)=>x>=10.66&&x<=12.38&&Math.abs(z-32.5)<=.92
 car.canWalk=(x,z)=>{
  if(car.moving)return false
  if(x>=9.5&&x<=12.38&&Math.abs(z-32.5)<=.92)return true
  if(!car.lower)return false
  return x>=3.66&&x<=9.55&&z>=14.88&&z<=41.53||
   x>=9.5&&x<=14.5&&z>=36.6&&z<=39.4||
   x>=13.62&&x<=21.36&&z>=30.6&&z<=49.4&&!(x>15.15&&z<37.5)
 }
 car.start=(x,z)=>{
  if(car.moving||!car.inside(x,z))return false
  car.moving=true;car.time=0;return true
 }
 car.step=dt=>{
  if(!car.moving)return
  car.time=Math.min(4,car.time+dt)
  car.gate=Math.max(0,1-2*car.time,2*car.time-7)
  const t=Math.max(0,Math.min(1,(car.time-.5)/3))
  const q=t*t*(3-2*t)
  car.depth=drop*(car.lower?1-q:q)
  if(car.time===4){car.lower=!car.lower;car.moving=false}
 }
 return car
}
