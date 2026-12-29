// Same sill, split and light fittings as the agreed three-part proportion study.
import {box,both,ink,edge,steel} from '../command-207/equipment.js'
import {chrome,amber,ice,iron,midnight,copper,beam} from '../flagship-208/systems.js'
export function front(g,d){
 const p=(material,x,y,z,w,h,t,lit=false)=>box(g,material,d*x,y,z,w,h,t,lit)
 const bar=(x,y,u,v,z,w,t,c,lit=false)=>beam(g,[d*x,y,z],[d*u,v,z],w,t,c,lit)

 // Clear central aperture goes out to 4.5 m, 300 mm posts, lateral wing to 7.2 m.
 p(steel,4.65,1.64,.076,.30,3.32,.252)
 p(ink,4.65,1.65,.219,.23,3.03,.039)
 for(const s of both){
  p(chrome,4.65+s*.114,1.646,.248,.029,3.042,.032)
  p(s<0?amber:ice,4.65+s*.088,1.65,.274,.017,2.94,.02,true)
  for(let j=0;j<5;j++)p(edge,4.65+s*.041,.44+.606*j,.252,.021,.044,.027)
 }
 // Original opening lowered slightly with a continuous sill and header.
 p(iron,2.25,.091,.088,4.5,.094,.211)
 p(edge,2.25,.153,.199,4.496,.045,.122)
 p(ice,2.25,3.174,.15,4.5,.031,.055,true)
 for(let j=0;j<9;j++){
  p(midnight,.25+j*.496,.082,.191,.468,.096,.119)
  p(ice,.25+j*.496,.111,.268,.382,.012,.022,true)
 }
 p(midnight,8.1,1.655,.008,1.80,3.34,.108)
 p(chrome,7.285,1.65,.135,.159,3.194,.229)
 p(ice,7.217,1.65,.258,.022,2.859,.025,true)
 for(let j=0;j<3;j++){
  const x=7.56+.34*j
  p(steel,x,1.641,.225,.26,3.036,.301)
  p(midnight,x,1.641,.392,.18,2.678,.091)
  p(j===1?amber:ice,x,1.642,.449,.036,2.39,.038,true)
  for(let i=0;i<5;i++)p(chrome,x,.55+i*.547,.46,.195,.059,.046)
 }
 for(const s of both){
  const y=s>0?3.065:.205
  p(iron,6,y,.138,2.40,.289,.16)
  p(edge,6,y,.245,2.40,.121,.076)
  p(ice,6,y,.286,2.27,.022,.017,true)
  bar(6.88,y+s*.018,7.248,y-s*.403,.26,.134,.16,steel)
  bar(6.88,y+s*.018,7.248,y-s*.403,.348,.039,.027,copper)
 }
 // Two original wash fittings rest on the posts instead of floating against the sky.
 p(iron,4.65,2.93,.746,.21,.221,1.14)
 p(steel,4.65,2.833,1.303,.43,.137,.243)
 p(ice,4.65,2.734,1.324,.355,.055,.177,true)
 for(const s of both)p(copper,4.65+s*.19,2.783,1.33,.036,.15,.20)
}
