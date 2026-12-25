// Coordinates in metres, from the approved 1.81 layout. X02 remains dry.
// The nominal sweep includes the clamps. There is no personnel route here.
import {fixed} from './pilotLedger.js'
export const pilot=fixed.pts
export const join=pilot[4]
export const takeoff=[join,[322.5,-10.3,-23.6],[322.5,-10.3,-42]]
export const volumes={
 feed:[341.63,-6.90,-23.60,4.18,1.32,1.16],
 drain:[317.40,-8.90,2.80,.56,.72,.86],
 inlet:[317.62,-8.90,4.80,.80,.36,.36],
 receiver:[318.64,-8.90,4.80,1.60,.94,.94],
 blind:[322.50,-7.64,-23.60,.88,2.34,.88]
}
export const stroke={feed:1.70,drain:1.40,receiver:1.80}
export const swept=k=>volumes[k].map((x,i)=>x+(i===1?-stroke[k]/2:i===4?stroke[k]:0))
export const personnel=['shopWater','B1']
export const serviceGap=.20
export const spoolLength=67.19
export function routePoint(m){
 for(let i=1;i<pilot.length;i++){
  const a=pilot[i-1],b=pilot[i],n=Math.hypot(...b.map((x,k)=>x-a[k]))
  if(m<=n)return a.map((x,k)=>x+(b[k]-x)*Math.max(0,m)/n)
  m-=n
 }
 return pilot.at(-1)
}
// Four plates around a pressure sleeve. Leave a removable centre insert
// in the historical dry configuration, so both original surveys still run.
export function borePanel(plate,blank,c,x,y,z,w,h,d,cx,cz,r){
 const left=x-w/2,right=x+w/2,front=z-d/2,back=z+d/2
 const u=cx-r,v=cx+r,a=cz-r,b=cz+r
 if(left>u||right<v||front>a||back<b)throw Error('M02 开孔越界')
 plate(c,(left+u)/2,y,z,u-left,h,d)
 plate(c,(right+v)/2,y,z,right-v,h,d)
 plate(c,cx,y,(front+a)/2,2*r,h,a-front)
 plate(c,cx,y,(back+b)/2,2*r,h,back-b)
 blank(c,cx,y,cz,2*r,h,2*r)
}
