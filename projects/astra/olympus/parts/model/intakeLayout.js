// Active components adopted from reviews/hades-043/plan.js (e34c121).
import {variants,rack} from '../../hades.js'
import {pipeNetwork} from '../../poseidon.js'
export const sites = { ...variants, R: { name:'右舷错层 · 改', at: variants.B.at.slice() } }
export const pilot = pipeNetwork().find(p=>p.mode==='pilot').pts
export const outlet = [308.90,-9.18,6.65]
export const rail = [outlet,[308.9,-9.18,5.85],[308.9,-10.8,5.85],
 [309.08,-10.8,5.85],[309.08,-10.8,-5.55],[308.82,-10.8,-5.55],
 [308.82,-10.8,-6.25],[308.82,-10.10,-6.25],[308.82,-10.10,-42]]
export const internal = [rail.at(-1),[308.82,-10.1,-44.8],[308.82,-12,-44.8],
 [308.82,-12,-59],[308.82,-9.85,-59]]
export const takeoff = [pilot[4],[322.5,-10.3,-23.6],[322.5,-10.3,-42]]
export const lifts = [304.50,317.12]
export const legs = [[300.25,-14],[331.75,-12.71]]
export const lockLevels = [-34,-39]
// X, Z, ΔX, ΔZ on the clean side. These are proposed free areas.
export const floor={
 hand:[325.5,-45.59,4,3],refuge:[329.85,-45.76,4,3.7],pull:[311.56,-45.35,2.6,2.8],equipment:[331.88,-51.29,3.4,1.4],
 aisle:[316,-49.22,34.4,2.4],turn:lifts.map(x=>[x,-49.15,2.6,2.6]),
 gates:lifts.map(x=>[x,-45.43,2.42,6.66]),wait:lifts.map(x=>[x-2.62,-45.68,1.8,2.2]),
 jobs:lifts.map(x=>[x,-51.72,2.4,2.2])
}
export const shell = [316,-16,-60,40,22,36]
export const auxiliary = [316,-30.5,-60,...rack]
// Port sizes describe the outside of the cassette guides, NOT a human passage.
export const railSize=[.78,.72,.78]
export const crewVolumes=x=>[[x,-4.5,-22,3.4,12.6,3],[x,-9,-32.75,3.4,3.6,18.5]]
export function segments(path,size) {
 return path.slice(1).map((b,i)=>{
  const a=path[i]
  return [...b.map((x,j)=>(x+a[j])/2),...b.map((x,j)=>Math.abs(x-a[j])+size[j])]
 })
}
