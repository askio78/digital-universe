// Read the active topology and existing pressure rules in a separate Node process.
import {survey} from '../transit-219/survey.mjs'
import {solve} from '../transit-219/routes.js'
import {passages} from '../../olympus/passages.js'
import {compartments,gatePoint,muster,reserve} from '../../olympus/pressureSpec.js'
import {links,gates,seams,span} from '../../olympus/crewWay.js'
import {strict as assert} from 'node:assert'

export function capture(){
 const graph=passages(undefined,undefined,true,true,true),d=survey(graph)
 const zones=compartments(graph.fit,true)
 const zone=id=>zones.find(z=>z.id===id)
 const points=t=>t.legs.flatMap(e=>e.p.slice(0,-1)).concat([d.nodes[t.ids.at(-1)].p]).map(([x,y,z])=>{
  assert.equal(y,0);return [x,z]
 })
 const path=(data,from,to,mode)=>{
  const t=solve(data,from,to,mode)
  assert(t.pass&&t.legs.every(e=>e.k==='walk'))
  return points(t)
 }
 const go=(a,b,f='ax')=>path(d,a,b,f)
 const closed={...d,edges:d.edges.filter(e=>!e.off.includes('g01')&&!e.off.includes('ax'))}
 const cut=solve(closed,'ax316','engine')
 assert(!cut.pass&&!solve(closed,'engine','ax316').pass)
 const primary=go('ax316','engine','ok'),alt=go('ax316','engine')
 const join=(a,b)=>[...a,...b.slice(1)]
 const front=join(go('ax316','ax245'),join(go('ax245','g245'),go('g245','engine')))
 const refuge=path(closed,'ax316','dc1','ok')
 const cart=[[379,0],[383,0],...go('ax387','g387'),...go('g387','g313').slice(1),...go('g313','ax313').slice(1),[308,0]]
 return {primary,alt,front,refuge,cart,
  nodes:graph.nodes.size,cutCount:d.edges.length-closed.edges.length,through:cut.pass,
  ax:zone('AX').gates.flatMap(g=>[g.x,gatePoint(g,g.length)[0]]).sort((a,b)=>a-b),
  links,gates,span,seams,muster,reserve,clear:2.13,nominal:zone('G01').gates[0].width,
  pm:zone('PM').gates[0]}
}
