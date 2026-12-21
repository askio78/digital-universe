import {depotClear} from './stockWalk.js'
// Unrolled centreline of the 100 m deck. Wrap opposite the lift.
export const radius=100,length=2*Math.PI*radius
export const wrap=x=>x>length/2?x-length:x< -length/2?x+length:x
export const gravity=(omega,r=radius)=>omega*omega*r/9.80665
export function clearLoop(x,z,aft,gate=0){
 const a=Math.abs(x),d=Math.abs(z)
 if(aft&&Math.abs(x-4)<.83&&z< -1.85)return false
 if(aft&&z>2.5)return depotClear(a,z,gate)
 if(a<=7.5)return z>=-2.85&&z<=2.5
 if(a<=8.48)return d<=.8
 if(!aft&&x<0&&a<24)return null
 return d<=1.4
}
