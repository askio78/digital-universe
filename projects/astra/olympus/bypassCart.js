// 2.23 approved G01 trolley. Its separate L01 vacuum carrier remains on its own track.
import {box,group,ball,pack} from './parts/model/primitives.js'
const amber=0xffba46,ink=0x0d2134,steel=0x52728b,white=0xc5d6e3
export function trolley05(p){
 const root=group(p)
 box(root,ink,0,.27,0,1.1,.25,1.64)
 box(root,amber,0,.44,0,1.24,.16,1.64)
 for(const s of [-1,1]){
  for(const j of [-1,1]){
   const m=ball(root,ink,[s*.47,.155,j*.56],.155);m.scale.x=.11
   box(root,steel,s*.536,.75,j*.7,.09,.6,.09)
  }
  box(root,0x9c5d27,0,.79,s*.348,1.06,.59,.65)
  box(root,0xffad45,0,1.104,s*.348,1.06,.058,.65)
  box(root,ink,s*.284,.795,0,.083,.706,1.42)
  box(root,white,s*.376,.266,.827,.25,.046,.015,true)
  box(root,amber,s*.56,1.1,0,.059,.05,1.58,true)
 }
 pack(root);return root
}
