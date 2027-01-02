import * as T from 'three'
import {drop} from './cargoDeck.js'
import {depth09,lane09} from './fold09.js'

// Positions relative to the LC-01 centre. The observation floor doubles back
// below the lounge passage. Only the stair landing changes walkable levels.
export function inspection(){
 const w={down:false,depth:0}
 w.inside=(x,z)=>w.down||x< -3.35&&x>=-12.65&&z>=16.76&&z<=26.94
 w.walkable=(x,z)=>{
  // Guard the projecting longitudinal rib on the inboard side. Both
  // landings stay open laterally after clearing the last tread.
  const a=x+316
  if(a<lane09-.026)return false
  if(a<=305.55&&z>=19.1&&z<25.99)return a<=lane09+.063
  if(a<=305.55&&z>=25.99&&z<=26.67)return true
  if(!w.down)return x>=-12.55&&x<=-3.3&&z>=16.85&&z<=19.16
  if(x<=-10.45&&z>=8.86&&z<=18.20)return z>=16.86||a<=lane09+.063
  if(x>=-10.5&&x<=-9.30&&z>=16.86&&z<=18.12)return true
  return x>=-12.55&&x<=-3.06&&z>=25.99&&z<=26.67||
    x>=-9.40&&x<=-4.03&&z>=14.85&&z<=26.67||
    x>=-9.13&&x<=-7.75&&z>=8.89&&z<=15
 }
 w.sync=(x,z)=>{
  if(x<=-10.45&&z>=19.1)w.down=z>22.5
  w.depth=depth09(x+316,z,w.down)
 }
 return w
}
export function processWing(base,box,sign){
 const ink=0x172532,steel=0x526475,grey=0x849399,white=0xcbd1cc,orange=0xf27532,ice=0x89ebff
 const b=(...a)=>box(base,...a)
 const glass=new T.MeshStandardMaterial({color:0x87dbe9,opacity:.06,transparent:true,depthWrite:false})
 function pane(x,z,w,d){
  const m=new T.Mesh(new T.BoxGeometry(w,3.47,d),glass)
  m.position.set(x,-3.81,z);base.add(m)
 }
 // The lounge and upper crossover share their floor with the lower ceiling.
 b(steel,-8.5,-1.82,17.95,9,.24,3.3)
 b(ink,-8.5,1.84,17.95,9,.28,3.3)
 b(steel,-8.5,0,16.3,9,3.6,.15)
 b(steel,-7,0,19.6,6,3.6,.15)
 b(ink,-13,0,17.95,.18,3.6,3.3)
 for(const z of [16.88,19.04]){
  b(ice,-8.48,1.68,z,8.95,.05,.11)
  b(orange,-8.48,-1.689,z,8.95,.02,.052)
 }
 sign(base,'LC-01   /   资源处理翼',-12.88,.01,17.95,2.96,Math.PI/2)
 sign(base,'巡检梯    ↓',-11.5,1.23,19.65,2.25)
 b(ink,-11.5,1.79,23.48,3,.22,7.8)
 b(steel,-13,-1.94,23.53,.18,7.6,7.86)
 b(ink,-10,-1.94,22.52,.18,7.6,5.85)
 b(steel,-11.5,-1.94,27.38,3,7.6,.2)
 for(let i=0;i<22;i++){
  const z=19.6+(i+.5)*5.8/22,y=-1.7-drop*(i+1)/22
  b(steel,-11.5,y-.118,z,3,.236,.266)
  b(ice,lane09-316,y+.005,z,.087,.007,.16)
  b(i%4?grey:orange,-11.5,y+.004,z+.108,2.94,.011,.04)
  for(const x of [-12.86,-10.14])b(ice,x,y+.36,z,.11,.045,.237)
 }
 b(steel,-11.5,-5.73,26.36,3,.24,1.92)
 sign(base,'←    Q01  /  检疫巡检',-11.5,-3.97,27.25,2.64)
 sign(base,'返回调度厅    ↑',-11.5,-.24,16.42,2.62,0)
 // Two sealed viewing fronts, separated from the sweep of the transfer arm.
 b(steel,-6.3,-5.735,20.73,7.4,.25,13.22)
 b(ink,-6.3,-2.025,20.73,7.4,.16,13.22)
 b(ink,-2.6,-3.8,20.73,.18,3.7,13.22)
 b(steel,-6.3,-3.8,27.38,7.4,3.7,.18)
 // B1 branches west from the lower Q01 gallery, below the lounge.
 b(ink,-9.85,-3.8,15.2,.32,3.7,2.08)
 b(ink,-9.85,-3.8,22.13,.32,3.7,6.68)
 b(steel,-11.5,-5.735,17.55,3,.25,2.6)
 b(ink,-11.5,-3.8,18.85,3,3.7,.14)
 b(ink,-13,-6.25,13.41,.16,8.61,10.93)
 b(ink,-11.5,-2.06,13.42,3,.15,10.94)
 b(ink,-10,-7.95,13.44,.15,4.18,5.67)
 b(ink,-11.5,-8.83,7.98,3,3.12,.18)
 sign(base,'B1    /    密封接收间   ↓',-12.89,-3.97,17.53,2.33,Math.PI/2)
 sign(base,'B1    /    回运观察窗',-11.47,-8.85,8.11,2.36,0)
 sign(base,'返回巡检廊    ↑',-11.55,-4.23,18.74,2.27)
 for(let j=0;j<28;j++){
  const z=16.25-(j+.5)*5.65/28,y=-5.61-4.69*(j+1)/28
  b(steel,-11.5,y-.115,z,3,.23,.203)
  b(orange,lane09-316,y+.006,z,.087,.006,.126)
  b(j%4?grey:orange,-11.5,y+.003,z-.074,2.97,.009,.032)
  for(const k of [-1,1])b(ice,-11.5+k*1.37,y+.36,z,.09,.037,.19)
 }
 b(steel,-10.51,-10.425,9.29,5,.25,2.65)
 b(ink,-10.49,-7.62,9.29,5,.12,2.65)
 for(const z of [7.99,10.61])b(steel,-9,-9,z,2,2.7,.12)
 b(ice,-10.45,-7.73,9.43,.11,.05,2.35)
 b(orange,-10.03,-10.294,9.36,.12,.009,2.37)
 b(steel,-8.4,-5.735,11.15,2.7,.25,6.04)
 b(ink,-8.4,-2.04,11.15,2.7,.2,6.04)
 b(steel,-9.77,-3.82,11.15,.18,3.66,6.1)
 b(steel,-8.4,-3.82,8.12,2.7,3.66,.18)
 pane(-4.84,14.14,4.52,.06);pane(-7.06,11.15,.06,6.02)
 for(const y of [-5.48,-2.29]){
  b(steel,-4.84,y,14.14,4.52,.28,.18)
  b(steel,-7.06,y,11.15,.18,.28,6.02)
  b(ice,-4.84,y,14.25,4.52,.045,.05)
  b(ice,-7.17,y,11.15,.05,.045,6.02)
 }
 b(steel,-1.3,-3.85,13.79,2.6,3.6,.12)
 b(orange,-7.06,-3.84,14.14,.12,3.4,.12)
 for(const x of [-8.63,-3.88]){
  b(orange,x,-5.59,22.42,.053,.02,9.68)
  b(ice,x,-2.14,22.42,.16,.06,9.54)
 }
 b(ice,-8.43,-2.17,11.15,.15,.06,5.88)
 for(let i=0;i<6;i++){
  b(ink,-6.3,-5.609,18+i*1.72,7.4,.012,.036)
  b(grey,-2.75,-3.8,18+i*1.72,.23,3.55,.22)
 }
 sign(base,'↑    来料臂    /    C01',-8.4,-3.77,8.27,2.35,0)
 sign(base,'上层调度厅    /    由右侧楼梯返回',-6.3,-3.9,27.24,5.2)
 sign(base,'Q01   /   密封观察廊',-4.84,-2.56,14.29,3.38,0)
 // The production machines themselves belong to the shared cargo cell.
 b(steel,-4.1,-6.24,10.16,12.1,.36,9.88)
 b(ink,-3.54,-5.91,9.65,7.02,.2,8.88)
 b(steel,-3.57,-3.81,5.27,7.1,3.88,.2)
 b(ink,-3.55,-2.07,9.65,7.02,.18,8.88)
 // Continued K01 trunk lining, with no end cap across either rail.
 b(steel,19,-3.81,5.27,38,3.88,.2)
 b(ink,19,-2.07,9.65,38,.18,8.88)
 b(steel,20.5,-3.81,13.87,35,3.88,.14)
 for(let x=1;x<37;x+=4){
  b(ink,x,-3.81,5.46,.19,3.7,.18)
  b(ice,x,-3.01,5.61,3.28,.052,.08)
 }
 b(steel,-7.06,-3.81,6.67,.17,3.76,2.85)
 for(const x of [-6.4,-4.52,-2.32,-.62]){
  b(ice,x,-2.21,9.65,.12,.08,7.72)
  b(ink,x,-3.85,5.46,.18,3.5,.22)
 }
 sign(base,'C   /   隔离',-3.45,-3.52,5.52,1.8,0)
 sign(base,'A   /   水冰',-1.47,-3.52,5.52,1.51,0)
 b(steel,-1.26,-3.38,12.96,1.82,.39,.14)
 b(steel,-1.26,-2.72,12.96,.08,1.1,.08)
 sign(base,'B   /   矿物',-1.26,-3.41,13.08,1.72,0)
 // Local instrument consoles and maintenance bays along the solid partition.
 for(const z of [20.6,23.86]){
  b(steel,-2.92,-5.08,z,.56,1.06,2.6)
  b(ink,-2.95,-4.55,z,.74,.14,2.65)
  b(steel,-2.87,-3.89,z,.23,1.18,2.5)
  b(ink,-3,-3.9,z,.07,.96,2.33)
  for(let i=0;i<7;i++)b(i===4?orange:ice,-3.05,-4.18+.084*i,z-.5,.022,.035,.27+.08*i)
  sign(base,z<22?'Q01   /   检疫':'K01   /   出料',-3.06,-3.91,z+.49,1.07,-Math.PI/2)
 }
}
