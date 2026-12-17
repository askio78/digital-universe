import {locker} from './locker.js'
// Unrolled ring deck, measured from the R01 landing centre.
export const rooms=Array.from({length:8},(_,i)=>({
 id:i+1,x:-13.5-3*(i%4),side:i<4?-1:1
}))
export function roomAt(x,z){
 return rooms.find(r=>Math.abs(x-r.x)<1.5&&z*r.side>1.8)
}
export function clearDeck(x,z){
 const d=Math.abs(z)
 if(x>=-7.5)return x<=7.5&&z>=-2.85&&z<=2.5
 if(x>=-8.48)return d<=.8
 if(x< -23.58)return d<=1.4
 if(d<=1.46)return true
 if(x> -12)return false
 const room=roomAt(x,Math.sign(z)*3)
 if(!room)return false
 const u=x-room.x
 if(d<2.26)return Math.abs(u)<=.41
 if(Math.abs(u)>1.1||d>6.36)return false
 if(u<-.08&&d>=3.6)return false // bed
 if(u>locker.x-locker.width/2-.32&&d>=locker.front-.45)return false // locker
 return true
}
