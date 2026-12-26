import {handling} from './flowSpec.js'
import {socket} from './receiving.js'
// Hull metres. The service strip, future cassette and industrial envelope stay empty.
export const envelopes={
 frame:[323.39,-11.5,3.1,3.35,2.36,2],
 port:[322.60,-9.9475,3.1,.72,.745,.72],
 service:[323.39,-11.50,4.525,3.35,2.36,.85],
 spare:[320.45,-11.50,1.5,2,2.36,2],
 industrial:[316,-16,64,36,16,26]
}
export const terminals=['EX-01','window','freight','C01','Q01','B1','LC-01','E02','depot','rack4']
export function orePath(slot,k){
 if(!slot||slot.sector!==4||!['metal','tail'].includes(k))throw Error('只核准 S04 固体后抽')
 const [x,y,z]=socket(4,k==='metal'?1:2,k==='metal'?slot.m:slot.r).toArray()
 const [roof,...end]=handling.residue.slice(3)
 return [[x,y,z],[x,y+.045,z],[x,y+.045,111.53],[roof[0],y+.045,roof[2]],roof,...end]
}
// Telescoping leaves retract within the collar. The captive sleeve seals around a held load.
export const jaw=[.46,.39,.4],throat=.60
export const u=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)))
export function transfer(t){
 const first=u(t,64,64.5)-u(t,66,66.5),second=u(t,67,67.5)-u(t,69.5,70)
 const y=2.6-1.0475*u(t,64.5,66)-1.6985*u(t,67.5,69.5)
 return {first,second,y}
}
export const gateY=[1.865,1.225]
export const axial=[[316,-5.61,9.65],[316,-8.9,9.65],[322.6,-8.9,9.65],[322.6,-8.9,3.1]]
