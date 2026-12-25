import {depotHall} from '../../olympus/depotHall.js'

// Position idle valves, rail, doors and shutters. Never touch the live stock or local storage.
// Park W03–W05 outside the cutaway. Both handling stations require a separate motion interlock.
export function idleHall(g){
 const draw=depotHall(g,()=>{})
 draw({hub:431,offset:90,inDepot:true,gate:1,
  liveStock:{rows:()=>[]},patrols:[{x:12,scan:-1},{x:-12,scan:-1}]},0)
 g.traverse(o=>{if(/W0[345]\s*\//.test(o.name))o.visible=false})
 return g
}
