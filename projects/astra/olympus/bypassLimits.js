// 05. Metres and ship seconds. The forward light is 14.5 mm proud of the tray.
export const van=Object.freeze({half:.62,nose:.8345,rear:.82,height:1.148,
 speed:.45,decel:1.1,lag:.2,tolerance:.06,stop:383,line:384.18,home:391.8})
export const limits=Object.freeze({clear:2.13,halfLane:1.25,person:.9,gap:.1,release:3.35,
 pace:1.15,branch:-18.5,spacing:1.65})
export function budget(v=van){
 const {half,nose,rear,height,speed,decel,lag,tolerance,stop,line}=v
 if(![half,nose,rear,height,speed,decel,lag,tolerance,stop,line].every(Number.isFinite)||
  Math.min(half,nose,rear,height,speed,decel)<=0||Math.min(tolerance,lag)<0)return {ok:false}
 const brake=speed*lag+speed*speed/(2*decel)+tolerance
 const residual=line-stop-nose-brake,sweep=Math.hypot(half,Math.max(nose,rear))
 const corner=limits.halfLane-sweep-tolerance
 const door=limits.clear/2-half-tolerance
 const pair=limits.clear-2*half-limits.person-3*limits.gap
 return {brake,residual,sweep,corner,door,pair,ok:residual>=0&&door>=limits.gap&&corner>=limits.gap&&height+tolerance<2.6&&speed<=van.speed}
}
export const margin=budget()
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const split=(x,z)=>({x,z,plane:'axis'})
export const safeLine=()=>van.stop+van.nose+margin.brake<=van.line
// Integrate a bounded acceleration, leaving room for the next frame. Each
// pivot and each service stop is a zero-speed endpoint.
export function roll(speed,left,dt){
 if(!(left>0&&dt>0))return {step:0,speed:0}
 const a=van.decel
 const top=Math.sqrt((a*dt/2)**2+Math.max(0,2*a*left-a*speed*dt))-a*dt/2
 const next=Math.max(0,speed-a*dt,Math.min(van.speed,speed+a*dt,top))
 const step=Math.min(left,(speed+next)*dt/2)
 return {step,speed:step>=left-1e-9?0:next}
}
