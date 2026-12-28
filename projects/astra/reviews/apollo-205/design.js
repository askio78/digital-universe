// Temporary proposal. Units are m, MW, K and GJ of delivered electricity.
import {service,net,stock,eachMW,minFeed,solar as oldSolar,area as oldWing,sides} from '../apollo-204/design.js'
import {radiation} from '../../olympus/powerSpec.js'
export {service,net,stock,eachMW,minFeed,oldSolar,oldWing,sides}
export const centre=566, elevation=13, lateral=12.5, mast=516, hub=12, tip=60
export const count=12, width=27, area=Math.PI*(tip**2-hub**2)*width*count/360
export const span=96, strip=15, viewFactor=.85, deck=12
export const fmt=(n,p=2)=>Number(n).toFixed(p)
export const pod=(d,p=0,z=lateral)=>[centre,elevation,d*z,46+2*p,18+2*p,20+2*p]
export const candidate=(d,k)=>[pod(d),pod(d,0,32),[555,30,d*18,46,18,20]][k]
export const cutout=d=>[590.5,25,d*lateral,4,36,5]
export const pmHall=[570.6,0,8,88.1,3.7,3.6]
export const pair=[0,6]
export const shafts=[524,510]
export const trunk=x=>[x,7,0,3.6,11,3.6]
export const paths=d=>[[534,12,d*12.5,7,5,13],[529,12,d*9,11,4,3],[521.5,12,d*16,25,4,3],[510,12,d*8,3,4,19],[524,12,d*4.5,3,4,12]]
export function walk(d,k){
 if(k===2)return [[534,12,d*12.5],[532,12,d*12.5]]
 const z=(k?16:9)*d,x=shafts[k]
 return [[534,12,d*12.5],[534,12,z],[x,12,z],[x,12,0],[x,0,0],[500,0,0]]
}
// Flats of the two nested octagonal housings already in workbench/ship.js.
export function inside(x){return [22+12*(x-450)/166,27+11*(x-450)/166]}
export function outer(x){
 const h=x<540?27+5*(x-487)/52:32+3*(x-540)/53
 return [h,h*1.15]
}
export function outline(x,shell=outer){
 const [h,w]=shell(x)
 return [[1,.62],[.57,1],[-.57,1],[-1,.62],[-1,-.62],[-.57,-1],[.57,-1],[1,-.62]].map(([y,z])=>[x,h*y,w*z])
}
export const panel=(d,j)=>{
 const x=500+8*j
 return [x,-outer(x)[0]-1.65,d*8.5,8,.99,strip]
}
export const rising=[516,48,0,24,33,24],swept=[516,64,0,122,11,122]
export const clamp=n=>Math.max(0,Math.min(1,n))
export function deploy(t,k=0){
 const f=clamp((t-35)/65),q=clamp(t/35)
 const r=hub+(tip-hub)*(k===2?Math.min(.32,f):f)
 return {y:35+29*q,r,lock:t===100&&k!==2,active:t===100?(k===2?0:k===1?10:12):0,
  jam:k===2&&f>.32,jamR:hub+(tip-hub)*Math.min(.32,f)}
}
export function sunlight(au=1,angle=0,shade=0,n=count){
 const flux=1361/au**2*Math.max(0,Math.cos(angle*Math.PI/180))*(1-shade)
 const newMW=flux*area*net*n/count/1e6,oldMW=oldSolar(au,angle,shade)
 return {flux,newMW,oldMW,gap:Math.max(0,service-newMW),surplus:Math.max(0,newMW-service),
  incident:flux*area/1e6}
}
export const compare=(k,t)=>sunlight(...[[t],[1,t],[1,0,t/100]][k])
export const windW=5e6*1.67262e-27*(4e5)**3*area*.5
export const cooling=(t=405)=>radiation(t,span*strip)*viewFactor
export function heat(k,t=405){
 const supply=Math.min(eachMW,cooling(t)),n=k===0?2:1,load=k===2?eachMW:service
 return {supply,n,load,unmet:Math.max(0,load-n*supply),free:n*supply-load}
}
export const toAU=()=>Math.sqrt(sunlight().newMW/service)
