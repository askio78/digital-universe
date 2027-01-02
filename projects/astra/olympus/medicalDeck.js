import * as T from 'three'
import {ward as w,supports} from './medicalSpec.js'
// Same tangent deck, shader, floor level and moving leaves as R01.
export function medicalDeck(shell,box,sign){
 const g=new T.Group();g.name='AS / R01 医务段';g.position.z=100;shell.add(g)
 const b=(c,s,y,z,...size)=>box(g,c,-s,y,z,...size)
 const ink=0x102639,blue=0x305064,sea=0x177678,mint=0x80ffdb,ice=0xd8efef,amber=0xff923d,red=0xdb514b
 const tag=(text,s,z,width=3,bg='#115960',h=.57)=>sign(g,text,-s,h,z,width,z<0?0:Math.PI,bg)
 for(let i=37;i<60;i++){
  const d=i+.5,L=i<40?4.2:11
  b(i%2?blue:0x34495c,d,-1.77,0,.999,.14,L)
  b(ink,d,1.77,0,.999,.14,L)
  for(const k of [-1,1]){
   b(blue,d,0,k*L/2,1,3.5,.12)
   b(mint,d,-1.687,k*1.35,.8,.015,.05)
   b(ice,d,1.64,k*.89,.84,.06,.14)
   if(i<40)continue
   b(ice,d,1.63,k*3.7,.87,.08,.22)
   b(k<0?amber:mint,d,-1.685,k*3.65,.84,.018,.05)
   b(k<0?sea:ink,d,0,k*5.36,.98,2.63,.13)
   b(k<0?amber:mint,d,.99,k*5.26,.96,.08,.06)
   b(k<0?blue:sea,d,1.46,k*4.9,1,.32,.49)
  }
 }
 for(const {s,trim} of supports)for(const k of [-1,1]){
  b(blue,s,-1.95,k*2.5,5,.22,.38)
  b(blue,s,-1.93,k*3.25,.34,.22,4.35)
  b(blue,s,0,k*5.24,.24,3.42,.29)
  b(blue,trim,-1.96,k*1.33,3.2,.24,.73)
 }
 for(const k of [-1,1]){
  for(const s of [40,60])b(blue,s,0,k*3.65,.14,3.4,3.7)
  for(const [l,r] of [[40,41.35],[43.85,k<0?57.7:60],...(k<0?[[59.3,60]]:[])]){
   b(ink,(l+r)/2,0,k*1.86,r-l,3.4,.12)
   b(k<0?sea:blue,(l+r)/2,-.27,k*1.86,r-l-.05,2.1,.17)
   b(k<0?amber:mint,(l+r)/2,-1.21,k*1.86,r-l-.07,.06,.19)
  }
  b(sea,42.6,1.21,k*1.86,2.5,.98,.14)
 }
 tag('AS–R    /    医疗接收',42.6,-1.77,2.47,'#115960',1.03)
 tag('AS–S    /    清洁补给',42.6,1.77,2.47,'#115960',1.03)
 tag('AS–I      隔离监护     /     经接收区进入',51,-1.735,6)
 tag('AS–E    保护等待   ·   禁止逆行',55.5,1.735,4,'#904318')
 tag('阿斯克勒庇俄斯     /     核对腕带',43.85,-5.23,4.6)
 tag('AS–I    /    单床隔离',55.6,-5.23)
 tag('净水止回   ·   单向封存',50.1,-5.23,3.5,'#904318')
 tag('封包签收     /     清洁侧',43.8,5.23,4)
 tag('保安供电    /    监护  ·  轮值',53.5,5.23,4)
 for(const s of [41,43,45,47,49,51,53,55,57,59]){
  for(const z of [5.06,-5.06]){
   // Recess only the three drawer fronts along the existing bed.
   const inset=z<0&&s>=55,edge=w.cabinetEdge
   if(inset){
    b(blue,s,-1.16,-(edge+.18),1.86,.99,.25)
    b(ice,s,-.635,-(edge+.155),1.92,.08,.31)
    for(const y of [-1.36,-.95]){
     b(sea,s,y,-(edge+.048),1.72,.33,.042)
     b(mint,s,y,-(edge+.017),.32,.04,.026)
    }
   }else{
    b(blue,s,-1.16,z,1.86,.99,.48);b(ice,s,-.635,z,1.92,.08,.57)
    for(const y of [-1.36,-.95]){b(sea,s,y,z*.95,1.72,.33,.05);b(mint,s,y,z*.94,.32,.04,.03)}
   }
  }
 }
 for(const s of [45.6,55.7,52])for(const z of [-5.1,5.1]){
  b(ink,s,-.2,z,1.16,.69,.12)
  for(let i=0;i<18;i++)b(i<12?mint:amber,s-.45+.05*i,-.2+.14*Math.sin(i*.98),z*.984,.04,.083,.025)
 }
 // A single restrained cot, retracted while on the road.
 const cot=new T.Group();g.add(cot);cot.name='AS-I / 锁床'
 for(const k of [-1,1]){
  box(cot,blue,k*.74,-1.36,0,.15,.68,.55)
  box(cot,amber,k*.53,-.845,0,.09,.025,.68)
  box(cot,ice,0,-.88,k*.36,1.9,.08,.05)
 }
 box(cot,sea,0,-1.02,0,2,.22,.65);box(cot,ice,.76,-.86,0,.41,.14,.55)
 cot.position.set(-w.bed,-.02,-w.dock)
 for(const s of [w.bed-.74,w.bed+.74]){
  b(ink,s,-1.684,-(w.dock+w.z)/2,.112,.026,w.dock-w.z+.19)
  b(amber,s,-1.666,-w.dock,.105,.021,.17)
 }
 for(let i=0;i<8;i++)b(mint,42.6,-1.673,-.24-i*.43,.046,.017,.23)
 const leaves=[]
 function seal(id,s,z,axis){
  for(const k of [-1,1]){
   const leaf=new T.Group();g.add(leaf);leaves.push({leaf,id,k,s,z,axis})
   if(axis){
    b(blue,s,0,z+k*1.33,.2,3.4,1.06)
    b(amber,s,0,z+k*.844,.25,3.4,.08)
   }
   box(leaf,id.length===1?ice:amber,0,-.43,0,axis?.12:.8,2.55,axis?.8:.12)
   box(leaf,sea,0,-.25,0,axis?.15:.78,.65,axis?.78:.15)
   box(leaf,ink,0,-.25,0,axis?.16:.46,.41,axis?.46:.16)
  }
  b(blue,s,1.27,z,axis?.23:1.6,.86,axis?1.69:.19)
  if(axis)for(const d of [-1,1])sign(g,'AS   /   '+id,-s+d*.135,1.07,z,1.42,d*Math.PI/2,'#994720')
 }
 seal('A',w.A,-w.z,true);seal('B',w.B,-w.z,true)
 b(blue,57.65,0,-2.48,.1,3.4,1.26);b(blue,59.65,0,-3.1,.7,3.4,.14)
 seal('inner',w.exit,-3.1,false);seal('outer',w.exit,-1.86,false)
 tag('脱卸  /  撤出',w.exit,-3.21,1.53,'#94421f',1.12)
 return rail=>{
  const state=rail.clinic?.state
  cot.visible=!state?.mobile
  for(const {leaf,id,s,z,axis,k} of leaves){
   const d=k*(.4+.82*(state?.[id]||0))
   leaf.position.set(-s+(axis?0:d),0,z+(axis?d:0))
  }
 }
}
