// Active components adopted from reviews/safety-211/spec.js (e34c121).
import {bays} from './panes.js'
export {bays}
export const pressure=101
export const rnd=(x,p=4)=>+x.toFixed(p)
export const boxCases=[
 {key:'shallow',name:'浅箱梁',h:.54,d:.46,t:.024,z:.11,top:3.51,low:-.18},
 {key:'deep',name:'外绕深箱梁',h:.42,d:.84,t:.020,z:-.14,top:4.12,low:-.795}
]
export const steel={E:200e9,rho:7850,length:14.92,postAxis:4.65}
// Transverse bending about the vertical axis. Include post centre spacing as the conservative span.
export function flexure(c,p=pressure,L=9.3){
 const {h,d,t}=c,q=p*1000*bays[1].h/2
 const I=(h*d**3-(h-2*t)*(d-2*t)**3)/12
 const M=q*L*L/8
 const mass=(h*d-(h-2*t)*(d-2*t))*steel.length*2*steel.rho
 return {span:L,I:rnd(I,8),momentKNm:rnd(M/1e3),stressMPa:rnd(M*d/2/I/1e6),deflectionMM:rnd(5000*q*L**4/(384*steel.E*I)),pairT:rnd(mass/1e3)}
}
export const gate={near:15.68,far:18.38,start:14.86,mid:17.03,axis:.62,clear:1.06,wall:.20,
 side:2.44,sideGap:1.08,cabinW:2.30,depth:2.50,height:2.20,refugeW:3.7,radius:.265}
