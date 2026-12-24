// A removable, non-operational cutaway. Reuse the V0.32 decks below the new intake.
import * as T from 'three'
import {deck} from '../../olympus/hadesModel.js'
import {group,part,ink,navy,steel,white,ice,gold,rust,jade,silver,crimson,sealed} from './structure.js'
import {internal,lifts,railSize,spaces,floor} from './plan.js'

export function tint(p,c,x,y,z,w,h,d,a){
 const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c,opacity:a,transparent:true,depthWrite:false}))
 m.position.set(x,y,z);p.add(m);return m
}
function lamp(p,c,x,y,z,w,h,d){
 const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c}))
 m.position.set(x,y,z);p.add(m)
}
export function worker(b,x,y,z,c){
 // 1.78 m reference only, not a crew model or animated character.
 b.put(white,new T.SphereGeometry(.158,12,8),x,y+1.62,z)
 b.box(navy,x,y+1.64,z-.128,.238,.091,.09)
 b.slab(c,x,y+1.16,z,.486,.6,.316,.11)
 b.box(ink,x,y+.85,z,.423,.12,.284)
 for(const k of [-1,1]){
  b.box(steel,x+k*.12,y+.435,z,.186,.813,.243)
  b.box(ink,x+k*.12,y+.09,z-.05,.203,.18,.356)
  b.beam(c,[x+k*.268,y+1.34,z],[x+k*.31,y+1.05,z-.125],.136)
  b.beam(white,[x+k*.31,y+1.05,z-.125],[x+k*.141,y+1.08,z-.394],.126)
 }
}
function consoleAt(p,b,x,y,z){
 b.slab(navy,x,y+.46,z,2.1,.92,.8,.13)
 b.box(silver,x,y+.95,z,2.18,.09,.9)
 b.box(ink,x,y+1.29,z-.24,1.8,.58,.11)
 lamp(p,ice,x,y+1.3,z-.16,1.62,.42,.07)
 for(let i=0;i<4;i++)b.box(i===0?gold:steel,x-.68+i*.47,y+1.016,z+.12,.3,.045,.22)
}
// Keep the archived planning prop intact. The installed model replaces
// the dummy consignments, figures and solid deck with live equipment.
export function intake(p,live=false) {
 const g=group(p,'HAD-01 · 接收与清洁值班区')
 const f=-10.7
 part(g,'接收层',b=>{
  if(!live){
   b.slab(navy,316,f-.46,-60,39.45,.82,35.65,4.9)
   b.slab(silver,316,f-.083,-60,39.2,.16,35.3,4.91)
   b.slab(0x496b82,316,f,-48.35,34.6,.12,11.2,2.95)
   b.slab(0x634331,316,f,-65.5,36.8,.12,22.25,4.52)
  }
  for(let i=0;i<23;i++){
   const x=300.6+1.4*i
   for(const z of [-50.4,-48.04])b.box(ice,x,f+.091,z,1.29,.022,.078)
   b.box(i%2?gold:ink,x,f+.098,-55.26,1.4,.029,.36)
  }
  for(const s of [-1,1]){
   b.box(steel,316+19.17*s,f+.47,-60,.42,1.1,24.3)
   b.box(white,316+19.17*s,f+1.08,-60,.5,.12,24.3)
   b.box(ink,316+18.83*s,f+.08,-60,.2,.08,24.3)
   if(s<0)b.box(steel,316,f+.4,-77.52,28.6,.9,.35)
  }
  // Clear the 2.56 m personnel portals and separate penetrations for
  // the sealed guide and future capped pipe. Keep a low guard elsewhere.
  if(!live)for(const [a,c] of [[301.7,302.91],[306.09,308.17],[309.47,315.53],[318.71,321.95],[323.05,330.3]]){
   b.box(steel,(a+c)/2,f+.4,-42.48,c-a,.9,.35)
  }
  // Windows on the one continuous pressure partition.
  b.box(navy,316,f+.48,-54,38.16,.92,.32)
  b.box(white,316,f+3.1,-54,38.16,.37,.34)
  for(let i=0;i<=(live?9:10);i++){
   const x=live?297.06+i*4.21:297.06+i*3.789
   b.box(steel,x,f+1.6,-54,.22,3.2,.37)
   b.box(gold,x,f+1.09,-53.8,.136,.13,.1)
  }
  for(const x of lifts){
   for(const d of [-1,1]){
    b.box(white,x+1.41*d,f+1.44,-43.18,.26,2.92,.42)
    b.box(ice,x+1.26*d,f+1.36,-42.95,.084,2.67,.08)
    b.box(ice,x+1.1*d,f+.083,-45.61,.11,.04,4.35)
   }
   b.box(navy,x,f+2.86,-43.18,3.18,.29,.45)
   b.box(ice,x,f+2.85,-42.931,1.8,.097,.04)
  }
  for(const [i,x] of [304.5,317.12].entries()){
   b.box(navy,x,f+.1,-51.72,2.4,.09,2.2)
   if(!live)consoleAt(g,b,x,f+.14,-52.48)
   else{
    b.slab(navy,x,f+.53,-52.48,2.1,.89,.8,.13)
    b.box(silver,x,f+1,-52.48,2.18,.092,.91)
    b.box(ink,x-.23,f+1.29,-52.55,1.35,.437,.148)
    b.box(steel,x+.749,f+1.11,-52.51,.43,.115,.44)
    for(let j=0;j<6;j++){
     b.box(j===0?gold:j===5?ice:steel,x-.78+.206*j,f+1.09,-52.19,.154,.047,.156)
     b.box(j<2?jade:ice,x+.621+.051*j,f+1.175,-52.47,.035,.038,.15)
    }
   }
   if(!live)worker(b,x,f+.16,-51.43,i?rust:white)
  }
  // 4 x 3 m shift handover, and tools/change station on the aft side.
  b.box(steel,325.5,f+.1,-45.59,4,.09,3)
  for(const z of [-44.5,-46.71])b.slab(white,325.5,f+.37,z,3,.56,.52,.12)
  b.slab(navy,325.5,f+.61,-45.6,2.52,1.16,.92,.12)
  for(let i=0;i<5;i++){
   b.box(steel,330.6+i*.64,f+1.19,-52.74,.59,2.3,1.06)
   b.box(i%2?rust:silver,330.6+i*.64,f+1.19,-52.16,.57,2.25,.14)
   b.box(ink,330.7+i*.64,f+1.17,-52.07,.055,.34,.05)
  }
  // Contingency footprint for one two-person shift plus relief.
  // A protected hold would need independent air, power and communications.
  const [rx,rz,rw,rd]=floor.refuge
  b.slab(ink,rx,f+.135,rz,rw,.16,rd,.34)
  b.box(steel,rx,f+.83,rz+1.73,3.86,1.54,.22)
  for(const k of [-1,1]){
   b.box(steel,rx+k*1.89,f+.83,rz,.2,1.56,3.43)
   b.box(jade,rx+k*1.89,f+1.65,rz,.2,.1,3.47)
   b.box(silver,rx+k*1.36,f+.42,rz,.78,.46,2.52)
   b.box(steel,rx+k*1.48,f+.83,rz-1.69,.83,1.54,.21)
   for(const j of [-1,1])b.box(jade,rx+k*1.36,f+.69,rz+j*.61,.65,.1,.87)
  }
  b.box(jade,rx,f+.12,rz-1.71,2,.035,.13)
  // The clean side retains a level route over the sealed passage.
  if(!live)b.slab(ink,308.82,f+1.66,-44.78,2.75,3.35,3.18,.48)
  b.slab(rust,308.82,f+3.38,-44.78,2.16,.18,2.66,.27)
  b.slab(ink,308.82,f+3.52,-44.78,1.13,.16,1.74,.21)
  b.slab(navy,322.5,f+.76,-44,1.18,1.5,1.58,.15)
  b.box(0xc485f0,322.5,f+1.54,-44,1.03,.16,.38)
  if(!live)b.slab(steel,308.82,f+.86,-58.65,3.35,1.74,4.14,.5)
  if(!live)for(const z of [-57.63,-59.63]){
   b.box(ink,308.82,f+1.74,z,3.2,.2,.39)
   b.box(gold,308.82,f+1.84,z,2.97,.1,.19)
  }
  b.box(ink,316,f+(live?.77:.68),-62.75,30,live?1.55:1.31,3.05)
  for(let i=0;i<31;i++)b.box(steel,301.9+i*.94,f+(live?1.60:1.39),-62.75,.48,.14,2.78)
  for(const d of [-1,1])b.box(rust,316,f+1.39,-62.75+d*1.32,29.9,.22,.16)
  // Space allocated for future processing equipment below.
  for(const [n,x] of [304,316,328].entries()){
   const c=[jade,gold,0xd597f9][n]
   b.slab(ink,x,f+.31,-69.14,9.24,.58,8.77,.94)
   for(let k=0;k<3;k++){
    const u=x+(k-1)*2.71
    b.slab(steel,u,f+1.46,-69.55,2.56,1.86,6.3,.41)
    b.slab(white,u,f+2.5,-69.55,2.53,.21,6.25,.45)
    b.slab(c,u,f+2.71,-69.55,1.86,.23,4.2,.21)
    b.box(navy,u,f+2.87,-69.55,1.9,.14,.46)
    b.box(c,u,f+1.43,-66.38,1.56,.24,.15)
   }
   for(const d of [-1,1])b.box(c,x+d*4.91,f+.09,-68.34,.12,.05,10.38)
  }
  if(!live)for(const x of [304.3,308.82,314.1,320.1]){
   b.slab(rust,x,f+1.89,-62.77,1.53,.86,1.46,.13)
   for(const d of [-1,1])b.box(ink,x+d*.5,f+1.99,-62.77,.1,.86,1.5)
  }
 })
 tint(g,0x4ddcfe,316,f+1.968,-54,38,2.12,.14,live?.091:.33)
 if(!live)sealed(g,internal,railSize,gold,'下穿清洁走道')
 return g
}
export function layers(p){
 const g=group(p,'剖开 · 示意层距')
 const first=intake(g),all=[first]
 for(let n=1;n<4;n++){
  const l=group(g,'层 '+(n+1));l.position.set(316,-9-n*7.18,-60);deck(l,n);all.push(l)
 }
 return {g,all}
}
// R01 walk plane is an unrolled local chart, never world X.
export function habitat(p) {
 const g=group(p,'R01 · 局部展开样段')
 for(const [j,[id,s,title,quantity,c]] of spaces.entries()){
  const x=-s
  part(g,id,b=>{
   b.slab(navy,x,-.45,0,11.95,.88,16,.32)
   b.slab(steel,x,.02,0,11.85,.14,15.65,.25)
   b.box(ink,x,.115,0,11.94,.05,3.6)
   for(const q of [-1,1]){
    b.box(c,x,.13,1.7*q,11.92,.065,.08)
    b.box(c,x,1.05,7.54*q,11.77,1.96,.28)
    b.box(white,x,2.08,7.54*q,11.82,.12,.31)
    for(let k=0;k<4;k++){
     const v=x-4.5+k*3
     if(j<2){
      b.box(c,v,.15,4.3*q,2.8,.09,4.8)
      for(const z of [-1,1])b.box(white,v+1.486*z,1.14,4.3*q,.096,2.12,5.08)
      b.box(navy,v+.56,1.14,1.88*q,1.88,2.12,.15)
      if(!j){
       b.slab(white,v+.62,.56,5*q,1.26,.69,2.65,.14)
       b.box(0x7297af,v+.62,.95,4.88*q,1.21,.19,2.08)
       b.box(white,v+.62,1,5.82*q,1.06,.2,.49)
       b.box(steel,v-.85,1.44,6.1*q,1.04,2.48,.87)
       b.box(navy,v-.85,1.46,5.61*q,.76,2.03,.145)
      }
     }else{
      b.box(c,v,.124,4.4*q,2.96,.042,4.99)
      if(k===0)b.box(white,x-5.82,1.06,q*4.56,.16,1.93,5.82)
     }
    }
   }
  })
 }
 return g
}
