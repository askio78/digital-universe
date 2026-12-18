import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {seats} from './sortie.js'

// The two racks face the same aisle. Rigid life-support hardware stays separate.
export function crewKits(suits,packs,box,sign){
 const shell=0xe3e4d8,ink=0x132332,steel=0x506476,amber=0xfa7d28,cyan=0x89ebff
 const materials=new Map()
 function shape(g,color,geo,x,y,z){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({
   color,metalness:.22,roughness:color===0x092137?.19:.57
  }))
  const m=new T.Mesh(geo,materials.get(color))
  m.position.set(x,y,z);g.add(m);return m
 }
 const round=(g,c,x,y,z,w,h,d)=>shape(g,c,new RoundedBoxGeometry(w,h,d,2,.039),x,y,z)
 const rows=[]
 for(const [i,seat] of seats.entries()){
  const id=seat.name.slice(0,2),accent=[amber,cyan,0xe6c36b][i>>1]
  function tray(parent,type){
   const g=new T.Group()
   g.name=type+' / '+id
   const suit=parent===suits
   const x=(i%2?1:-1)*(suit?.315:.299),y=(suit?.236:.012)-(i>>1)*.769
   g.position.set(x,y,0);parent.add(g)
   box(g,steel,0,.024,0,.558,.048,.486)
   box(g,ink,0,.067,.243,.55,.113,.032)
   box(g,accent,-.205,.07,.263,.086,.069,.01)
   sign(g,"EVA   "+id,.031,.069,.264,.376,0)
   for(const j of [-1,1]){
    box(parent,steel,x+j*.28,y+.02,-.012,.018,.032,.482)
    box(g,steel,j*.262,.082,.012,.026,.093,.443)
    box(g,accent,j*.262,.131,.105,.025,.009,.109)
   }
   return g
  }
  const a=tray(suits,'折叠舱外服'),b=tray(packs,'生命保障背包')
  rows.push([a,b])
  // Folded limbs, harness and separate boot and glove pouches.
  for(const j of [-1,1]){
   round(a,ink,j*.117,.126,-.022,.222,.145,.39)
   round(a,shell,j*.116,.223,-.019,.22,.089,.397)
  }
  round(a,shell,0,.308,-.018,.457,.1,.4)
  for(const j of [-1,1]){
   box(a,steel,j*.151,.243,.189,.049,.246,.017)
   box(a,steel,j*.151,.363,-.004,.049,.011,.391)
   box(a,accent,j*.151,.268,.203,.058,.041,.018)
  }
  box(a,ink,0,.319,.191,.152,.06,.021)
  box(a,cyan,0,.319,.204,.094,.011,.008)
  shape(a,steel,new T.CylinderGeometry(.156,.167,.036,24),0,.382,-.01)
  shape(a,shell,new T.SphereGeometry(.181,24,16),0,.536,-.01)
  const visor=shape(a,0x092137,new T.SphereGeometry(.187,28,14,.47,Math.PI-.94,.92,1.29),0,.536,-.01)
  visor.name='密封面罩 '+id
  for(const j of [-1,1]){
   shape(a,steel,new T.CylinderGeometry(.072,.072,.04,16).rotateZ(Math.PI/2),j*.18,.53,-.01)
   box(a,accent,j*.205,.53,-.01,.016,.045,.059)
  }
  round(b,steel,0,.391,-.108,.435,.665,.241)
  round(b,shell,0,.393,.072,.316,.606,.187)
  for(const j of [-1,1]){
   shape(b,shell,new T.CapsuleGeometry(.063,.445,5,14),j*.184,.387,.043)
   for(const y of [.233,.553])shape(b,ink,new T.CylinderGeometry(.067,.067,.049,16),j*.184,y,.043)
   box(b,ink,j*.12,.396,.164,.036,.534,.037)
   box(b,accent,j*.12,.298,.188,.049,.078,.023)
  }
  box(b,ink,0,.516,.174,.188,.156,.043)
  box(b,cyan,0,.549,.198,.135,.032,.007)
  for(let n=0;n<4;n++)box(b,steel,0,.301+.03*n,.173,.147,.015,.018)
 }
 for(const j of [-1,1]){
  box(suits,steel,j*.306,-1.622,0,.568,.032,.458)
  for(const z of [-.15,0,.15]){
   const tank=shape(suits,shell,new T.CylinderGeometry(.068,.068,.428,16).rotateZ(Math.PI/2),j*.306,-1.537,z)
   tank.name='备用氧气瓶'
   box(suits,amber,j*.306+.232,-1.537,z,.036,.078,.082)
   for(const x of [-.136,.136])box(suits,steel,j*.306+x,-1.53,z,.031,.163,.145)
  }
  box(suits,ink,j*.306,-1.534,.232,.559,.19,.02)
  sign(suits,'O₂  /  备用',j*.306,-1.514,.213,.44,0)
 }
 let current=-1,target=-1,slide=0
 function draw(dt){
  if(current<0)current=target
  slide=T.MathUtils.clamp(slide+(current===target?1:-1)*dt*2.4,0,1)
  if(current<0){slide=0;return}
  for(const g of rows[current])g.position.z=.383*slide*slide*(3-2*slide)
  if(!slide)current=-1
 }
 function reset(){
  current=target=-1;slide=0
  for(const pair of rows)for(const g of pair)g.position.z=0
 }
 return {draw,reset,rows,select(i){target=target===i?-1:i;return target}}
}
