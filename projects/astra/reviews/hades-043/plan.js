// V0.43.0 site review only. Metres, X aft, Y dorsal, +Z port. No live state.
import { variants, sizes, rack } from '../../olympus/hades.js'
import { points, slot } from '../../olympus/crossLine.js'
import { pipeNetwork } from '../../olympus/poseidon.js'
export const sites = { ...variants, R: { name:'右舷错层 · 改', at: variants.B.at.slice() } }
export {sizes,rack,points}
export const pilot = pipeNetwork().find(p=>p.mode==='pilot').pts
export const outlet = [308.90,-9.18,6.65] // existing cell wall; new replaceable insert required
export const spool = [slot(0),[308.90,-9.18,8.15],outlet]
export const rail = [outlet,[308.9,-9.18,5.85],[308.9,-10.8,5.85],
 [309.08,-10.8,5.85],[309.08,-10.8,-5.55],[308.82,-10.8,-5.55],
 [308.82,-10.8,-6.25],[308.82,-10.10,-6.25],[308.82,-10.10,-42]]
export const internal = [rail.at(-1),[308.82,-10.1,-44.8],[308.82,-12,-44.8],
 [308.82,-12,-59],[308.82,-9.85,-59]]
export const takeoff = [pilot[4],[322.5,-10.3,-23.6],[322.5,-10.3,-42]]
export const lifts = [304.50,317.12]
export const walk = x=>[[313,0,0],[313,0,-18.5],[x,0,-18.5],[x,0,-22],[x,-9,-22],[x,-9,-49],[x,-9,-51.3]]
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
export const railSize=[.78,.72,.78], branchSize=[.56,.56,.56]
export const crewVolumes=x=>[[x,-4.5,-22,3.4,12.6,3],[x,-9,-32.75,3.4,3.6,18.5]]
export const spaces=[
 ['A01',-18,'现役样舱','8 床',0x74beff],
 ['A02',-30,'拟增住舱','8 床',0x80ead6],
 ['公共',-42,'餐厅与休息','单列',0xe9ba74],
 ['卫浴',-54,'卫浴与洗衣','单列',0xd3acff]
]
export function segments(path,size) {
 return path.slice(1).map((b,i)=>{
  const a=path[i]
  return [...b.map((x,j)=>(x+a[j])/2),...b.map((x,j)=>Math.abs(x-a[j])+size[j])]
 })
}
export const length=path=>path.slice(1).reduce((s,b,i)=>s+Math.hypot(...b.map((x,k)=>x-path[i][k])),0)
