// Active components adopted from reviews/poseidon-044/plan.js (e34c121).
import {passages} from '../../passages.js'
import {pathsTo,itinerary} from '../../pathfinder.js'
import {worldPoint} from '../../passagePlot.js'
export const routePoints=(from,to,avoid=[])=>{
 const graph=passages()
 for(const n of graph.nodes.values())n.edges=n.edges.filter(e=>!avoid.includes(e.to.id)&&!avoid.includes(n.id))
 const start=graph.nodes.get(from),path=pathsTo(graph,to)
 if(!path?.costs.has(start))return null
 const steps=itinerary(path,start),list=[start,...steps.map(leg=>leg.to)]
 return {ids:list.map(n=>n.id),pts:list.map(n=>worldPoint(n,graph.fit)),kinds:steps.map(s=>s.kind),cost:+path.costs.get(start).toFixed(2)}
}
