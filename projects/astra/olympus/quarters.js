import * as T from 'three'
import {rooms} from './habitat.js'
export function quarters(shell,box,sign){
 const deck=new T.Group()
 shell.add(deck);deck.position.z=100
 const navy=0x182733,slate=0x435768,pearl=0xccd6d2,brass=0xd18346,teal=0x288784,
 glow=0xffebc4,blue=0x91eafa,orange=0xff853d
 const b=(...a)=>box(deck,...a)
 const lamps=new T.Group(),doors=[]
 deck.add(lamps)
 // Continuous finished floor, recessed overhead strips and handrail lighting.
 for(let i=0;i<16;i++){
  const x=-8.5-i,w=i<4?6:13.6
  b(i%2?slate:0x405362,x,-1.77,0,.995,.14,w)
  b(navy,x,1.77,0,1,.14,w)
  for(const s of [-1,1]){
   b(brass,x,-1.69,s*1.28,1,.012,.035)
   box(lamps,glow,x,1.65,s*.88,.96,.045,.12)
  }
 }
 b(navy,-24,0,0,.15,3.5,13.6)
 b(teal,-23.9,0,0,.05,2.7,3.4)
 sign(deck,'A01   /   静休区',-23.85,.24,0,2.6,Math.PI/2)
 sign(deck,'R01   /   接驳大厅',-8.15,1,0,2.45,-Math.PI/2)
 for(const d of [-1,1]){
  b(slate,-12,0,d*4.3,.14,3.5,5)
  b(slate,-18,0,d*6.8,12,3.5,.13)
  b(navy,-10,0,d*3,4,3.5,.12)
  b(teal,-10,-1.41,d*2.62,3.25,.55,.72)
  b(0x357679,-10,-.77,d*2.83,3.25,.78,.24)
  for(let i=-1;i<=1;i++)b(0x579d96,-10+i*1.06,-1.1,d*2.57,1.02,.14,.64)
  b(brass,-10,-.83,d*1.99,1.38,.075,.52)
  b(navy,-10,-1.27,d*2,.25,.88,.31)
  sign(deck,d>0?'A01   /   公共休息区':'前环   ·   生活甲板',-10,.41,d*2.92,2.72,d>0?Math.PI:0)
  box(lamps,glow,-10,1.58,2.56*d,3.4,.07,.18)
 }
 for(const {id,x,side:d} of rooms){
  const accent=d<0?teal:brass
  b(slate,x-1.5,0,d*4.3,.1,3.45,5)
  for(const k of [-1,1]){
   b(0x8699a2,x+k*1.14,0,d*1.8,.74,3.45,.14)
   b(navy,x+k*.79,-.55,d*1.8,.09,2.3,.25)
   b(accent,x+k*.86,-.55,d*1.71,.06,2.25,.04)
  }
  b(navy,x,1.15,d*1.8,3,1.1,.19)
  sign(deck,'A  /  0'+id,x,1,d*1.68,1.84,d>0?Math.PI:0,d>0?'#884122':'#096762')
  box(lamps,glow,x,1.61,d*4.28,.18,.08,3.68)
  // Full single bunk, mattress, pillow, folded duvet and low reading light.
  b(navy,x-.89,-1.46,5.16*d,1.12,.48,2.35)
  b(pearl,x-.89,-1.13,5.16*d,1.04,.2,2.24)
  b(accent,x-.89,-.98,4.88*d,1.06,.12,1.6)
  b(pearl,x-.89,-.92,5.99*d,.77,.19,.39)
  b(slate,x-.89,-.68,6.37*d,1.13,1.42,.1)
  b(glow,x-.89,.16,6.43*d,.78,.055,.14)
  b(navy,x+1.05,-.43,5.86*d,.76,2.54,1.44)
  for(const y of [-1.12,-.52,.08,.67]){
   b(slate,x+.98,y,5.83*d,.7,.048,1.32)
   b(accent,x+.9,y+.17,5.85*d,.46,.28,.92)
  }
  const door=new T.Group();deck.add(door);doors.push(door)
  box(door,0x92a7ad,x+.58,-.43,5.86*d,.09,2.56,1.46)
  box(door,orange,x+.51,-.39,5.35*d,.055,.45,.055)
  sign(door,'0'+id,x+.52,.39,5.86*d,.88,-Math.PI/2)
  sign(deck,'A01   /   0'+id,x,.68,6.71*d,1.9,d>0?Math.PI:0)
  b(blue,x,-1.69,d*2.01,1.34,.035,.04)
 }
 return state=>{
  if(lamps.visible===state.night){
   lamps.visible=!state.night
   deck.traverse(o=>{
    if(o.isInstancedMesh&&o.parent!==lamps){
     const m=o.material
     m.userData.day??=m.color.clone()
     m.color.copy(m.userData.day).multiplyScalar(state.night?.18:1)
    }
   })
  }
  doors.forEach((door,i)=>{
   door.visible=!state.lockers[i]
  })
 }
}
