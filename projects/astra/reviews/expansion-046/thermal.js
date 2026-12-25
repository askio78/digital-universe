import {C,group,cam,pin,volume,mark} from '../flow-045/kit.js'
import {fitted} from './section.js'
import {simulate} from './budget.js'
import {ratings} from '../../olympus/powerSpec.js'

export function drawGrid(scene){
 const root=group(scene),support=group(root),store=new Map(),plot=document.querySelector('#plot svg')
 const indicator=group(root)
 fitted(root,[568,0,0,129,62,139],['body'],.6)
 for(const z of [11,-11]){
  volume(root,[553,-9,z,12,8,8],C.lab,.25,true)
  volume(support,[593,-9,z,9,8,8],C.violet,.44,true)
  volume(support,[577,-9,z,7,5,6],C.clean,.15,true)
 }
 mark(indicator,C.drain,[553,-9,11],4)
 const x=t=>39+t/900*427,y=t=>87-(t-340)*.467
 let graph
 const frame=s=>{
  const t=Math.round(s.time),a=graph.records[t],off=t>=graph.off&&graph.off!==null
  indicator.visible=off
  plot.querySelector('#cross').setAttribute('transform','translate('+x(t)+' '+y(a[1])+')')
  document.getElementById('readings').innerHTML='<span>'+t+' s</span><span>'+a[2].toFixed(2)+' MW</span><strong>'+a[1].toFixed(1)+' K</strong><span>'+(off?'已卸载':t?'试载中':'起点')+'</span>'
 }
 return {root,frame,set(s){
  support.visible=s.extra
  if(!store.has(s.mode))store.set(s.mode,simulate(s.mode))
  graph=store.get(s.mode)
  const pts=graph.records.map(a=>x(a[0]).toFixed(1)+','+y(a[1]).toFixed(2)).join(' ')
  plot.innerHTML=[ratings.tripK,ratings.warnK,405,345].map(k=>'<path stroke="'+(k===493?'#ed6b55':'#446885')+'" stroke-dasharray="3 4" d="M39 '+y(k)+'h427"/><text x="3" y="'+(y(k)+3)+'">'+k+'</text>').join('')+
   '<polyline points="'+pts+'" fill="none" stroke="#63e4de" stroke-width="2.4"/><text x="39" y="104">0</text><text x="431" y="104">900 s</text>'+
   (graph.off?'<text x="101" y="19" class="event">▼ '+graph.off+' s　卸载</text>':'')+
   '<g id="cross"><path stroke="#f4f1dc" stroke-dasharray="3 3" d="M0 -8v16"/><circle r="4.4" fill="#ffb568" stroke="#070f18"/></g>'
  return cam([560,-26,0],[.41,.55,1],199,114,[
   pin('PM-G1 / G2',[553,-9,11],-50,-66,C.lab,1),
   pin('PM-X · 共用 3 MW',[593,-9,11],75,-55,C.violet,1),
   pin('配电台',[523.3,0,8],-50,-35,C.clean)])
 }}
}
