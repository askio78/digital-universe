import {group,part,pane,board} from './hangarModel.js'
const navy=0x152636,ink=0x25384b,steel=0x52677a,white=0xbccad2,ice=0x83e3e8,orange=0xd95924
// LC-01 is a cargo annex, with no flight aperture. Coordinates are relative
// to the legacy logistics datum at X=316 m. The middle well is kept open
// for the sample tube. The existing B1, K01 and stair wells stay in place.
export function logisticsHull(parent){
 const root=group(parent,'LC-01 / 物流区独立承力壳')
 const shell=part(root,'连续肋与密封外板',p=>{
  for(const k of [-1,1]){
   p.beam(steel,[12*k,1.68,12.84],[12*k,4.84,30],1.22,1.46)
   p.beam(ink,[12*k,-4.61,13.7],[12*k,-6.04,29],1.28,1.36)
   p.box(steel,k*12.72,0,21.14,.49,11.87,15.72)
   p.box(white,k*13,0,21.67,.23,10.17,12.73)
   p.box(orange,k*13.18,0,24.85,.16,10.4,1.24)
   p.box(steel,k*11.54,4.2,14.58,1.79,2.45,2.94)
  }
  for(const v of [-9.4,-3.18,3.13,9.36]){
   p.slab(white,v,5.38,21.14,6.16,1.1,15.94,.56)
   for(let n=-3;n<=3;n++)p.box(ink,v,5.96,21+n*.86,4.35,.11,.43)
  }
  // Protected floor is offset around the B1 descent and the processing staircase.
  p.slab(steel,5.46,-6.61,22,13.58,1.1,14.39,.4)
  p.slab(steel,4.82,-6.54,40,36.2,1.02,22.3,.84)
  for(const x of [-12.24,-5.74,6.12,13.08,21.68]){
   p.box(ink,x,-6.85,39.78,1.16,.85,23.73)
   for(const z of [32,37,42,47])p.box(orange,x,-7.28,z,1.18,.096,1.24)
  }
  for(const x of [-13.1,22.84]){
   p.box(ink,x,-.3,39.82,.72,12.44,22.9)
   for(let k=0;k<4;k++){
    const z=31+k*5.77
    p.box(white,x+Math.sign(x)*.4,-.3,z,.36,10.93,5.45)
    for(const y of [-3.63,3.48])p.box(steel,x+Math.sign(x)*.61,y,z,.11,1.34,3.29)
    p.box(ice,x+Math.sign(x)*.68,.86,z,.095,.15,1.44)
   }
  }
  p.box(steel,17.58,-.34,28.96,10.64,12.03,.67)
  for(const [lo,hi] of [[-13.17,.88],[2.96,22.91]]){
   const x=(lo+hi)/2,w=hi-lo
   p.slab(steel,x,5.13,40.27,w,1.44,22.56,.62)
   for(let k=0;k<4;k++)p.slab(white,x,5.99,31.87+k*5.56,w-.29,.39,5.39,.53)
   for(const n of [30.3,49.41])p.box(orange,x,6.23,n,w-.09,.1,.91)
  }
  for(const [a,b] of [[29,40.01],[42.07,51.48]])p.box(steel,1.92,5.65,(a+b)/2,2.1,1.14,b-a)
  for(const k of [-1,1])p.box(orange,1.92+k*.99,6.35,41.04,.29,.34,2.42)
  for(const x of [-9.95,-2.44,10.8,18.22]){
   p.box(ink,x,6.26,39.84,3.71,.44,13.93)
   for(let n=-6;n<=6;n++)p.box(steel,x,6.54,40+n,3.59,.31,.69)
  }
  // Outboard observation pane is fixed and too narrow for an airframe.
  p.box(navy,4.82,-3.96,51.29,36.07,4.74,.82)
  p.box(ink,4.82,3.84,51.29,36.07,4.27,.82)
  p.box(steel,-3.28,0,51.29,19.9,3.65,.75)
  p.box(steel,16.82,0,51.29,12.04,3.65,.75)
  for(const x of [-12.17,6.7,10.61,21.79]){
   p.box(orange,x,0,51.75,.98,11.89,.53)
   for(const k of [1,-1])p.box(ice,x,k*4.02,52.04,.34,1.78,.11)
  }
  p.box(navy,-3.23,.14,51.8,14.8,4.16,.47)
  for(let j=0;j<8;j++)p.box(ink,13.52+.8*j,-.24,51.8,.51,6.88,.42)
  for(const h of [-4.47,4.42]){
   p.box(white,-3.01,h,51.87,15.37,1.29,.4)
   p.box(white,16.14,h,51.88,7.55,1.26,.41)
  }
  // Carry the old O1 walkway at its existing feet, independently of the upper hangars.
  for(const z of [30.917,42.417]){
   p.box(ink,-6.5,6.61,z,5.78,.83,1.84)
   for(const k of [-1,1]){
    p.beam(steel,[-6.5+k*2.12,6.86,z],[-6.5+k*1.35,9.98,z],.69,.73)
    p.box(orange,-6.5+k*1.35,9.73,z,.91,.37,1.14)
   }
  }
  for(const x of [-8.64,2.64]){
   p.beam(steel,[x,5.96,49.9],[x,9.38,52.15],.95,1.18)
   p.box(ink,x,9.15,52.15,1.26,.42,1.28)
  }
 })
 pane(root,8.72,.01,51.53,4.31,3.9,.085)
 board(root,'LC-01   /   物流',-3.23,.21,52.07,13.25)
 board(root,'H01 / H02',16.39,-3.03,52.21,5.9)
 return {root,shell}
}
