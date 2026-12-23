import * as T from 'three'
import {balance} from './warehouse.js'

export const inLab=p=>p.y===0&&p.x>=275&&p.x<=295&&p.z< -20.5&&p.z>=-27.5
export const atLabScreen=p=>inLab(p)&&Math.abs(p.x-285)<2.9&&p.z<=-22.4
export function clearLab(x,z,opening){
 if(Math.abs(z+20.5)<=.54)return Math.abs(x-285)+.32<=opening*1.38
 if(x>284.47&&x<289.41&&z< -24.57)return false
 if(x<275.6||x>294.4||z< -25.68)return false
 if(z> -22.15&&Math.abs(x-285)>1.64)return false
 if(Math.hypot(x-279,z+24)<1.63)return false
 return !(x>289.25&&x<293.5&&z< -23.35)
}
export function report(rows){
 const [water,,waste]=balance(rows)
 return {water,waste,counts:Array.from({length:8},(_,i)=>rows.filter(r=>r.sector===i+1).length)}
}
export function analysisRoom(root,b,sign){
 const navy=0x122233,slate=0x304356,steel=0x526a7e,white=0xc8d2d1,amber=0xfb833a,ice=0x78edff
 for(const s of [-1,1]){
  b(navy,285,s*1.8,-24,20,.2,7)
  b(steel,285+s*9.9,0,-24,.2,3.6,7)
  b(slate,285+s*5.69,0,-20.5,8.62,3.6,.19)
  b(amber,285+s*1.03,-1.65,-22.04,.06,.016,3.24)
  for(let j=0;j<10;j++){
   const x=276+2*j
   b(steel,x,-1.696,-24+s*1.72,1.97,.04,3.39)
   b(slate,x,1.64,-24+s*1.72,1.94,.14,3.39)
   b(navy,x,1.5,-24+s*1.62,1.99,.14,.64)
   b(ice,x,1.41,-24+s*1.62,1.83,.052,.21)
  }
  for(let i=0;i<5;i++){
   const x=285+s*(2.69+i*1.48)
   b(steel,x,-.06,-21.04,1.44,3.21,.84)
   b(white,x,.05,-21.49,1.37,2.74,.09)
   b(navy,x,.27,-21.56,1.34,.48,.06)
   b(ice,x-.46,.27,-21.6,.22,.055,.015)
   b(amber,x,-1.22,-21.55,1.3,.085,.03)
   b(slate,x+.51,-.28,-21.61,.08,.34,.11)
  }
  sign(s<0?'01   /   数据阵列':'02   /   任务装备',285+6*s,.27,-21.61,2.18,Math.PI)
 }
 b(slate,285,0,-27.4,20,3.6,.2)
 for(let i=0;i<10;i++){
  const x=276+2*i
  b(steel,x,.05,-27.21,1.96,3.23,.16)
  b(navy,x,-1.12,-26.82,1.96,1.05,.97)
  b(white,x,-.64,-26.7,1.98,.12,1.23)
  b(ice,x,-.76,-26.29,1.8,.035,.03)
  b(slate,x,-.56,-26.48,1.12,.046,.45)
  for(let k=0;k<6;k++)b(k===5?amber:ice,x-.42+k*.17,-.532,-26.47,.12,.016,.09)
 }
 for(const x of [277,280,290,293]){
  b(navy,x,.24,-27,2.66,1.45,.25)
  b(slate,x,.24,-26.86,2.45,1.28,.06)
  for(let i=0;i<12;i++){
   b(i%4?steel:ice,x-1.08+.196*i,.16,-26.81,.105,.39+.3*Math.sin(i*1.7),.03)
   b(ice,x-1.08+.196*i,-.23,-26.81,.12,.022,.03)
  }
  sign(x<285?'I–01    /    冰体模型':'EX–01    /    任务准备',x,.68,-26.8,1.93)
 }
 // Six briefing seats, bolted to the deck, with a recessed table.
 b(navy,291.35,-1.15,-24.68,3.2,1,.42)
 b(steel,291.35,-.74,-24.68,3.43,.12,.82)
 b(ice,291.35,-.67,-24.68,3.24,.024,.038)
 for(const x of [290.23,291.35,292.47])for(const s of [-1,1]){
  const z=-24.68+s*.78
  b(slate,x,-1.43,z,.28,.54,.32)
  b(navy,x,-1.16,z,.68,.16,.52)
  b(white,x,-.87,z+s*.24,.65,.69,.13)
  b(amber,x,-.62,z+s*.24,.66,.095,.16)
 }
 // A projected ice model, never a physical specimen from quarantine.
 function add(geo,mat,x,y,z){
  const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);root.add(obj);return obj
 }
 for(const [y,r,h,c] of [[-1.55,1.24,.27,navy],[-1.17,.94,.63,steel],[-.87,1.1,.09,amber],[-.78,1.19,.15,navy],[-.69,.89,.024,ice]]){
  add(new T.CylinderGeometry(r,r,h,48),c===ice?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c}),279,y,-24)
 }
 const geo=new T.IcosahedronGeometry(.64,1)
 const crystal=add(geo,new T.MeshPhongMaterial({color:0x15759d,flatShading:true,transparent:true,opacity:.7}),279,.19,-24)
 crystal.scale.set(1.22,.85,1)
 crystal.add(new T.Mesh(geo,new T.MeshBasicMaterial({color:ice,wireframe:true})))
 for(const a of [-.38,.49]){
  const orbit=add(new T.TorusGeometry(.97,.012,6,72),new T.MeshBasicMaterial({color:a<0?amber:ice}),279,.19,-24)
  orbit.rotation.x=Math.PI/2+a
 }
 sign('M01   /   样本数据分析',275.13,.29,-24,3.91,Math.PI/2)
 sign('EX–01   /   航前简报',294.87,.29,-24,3.91,-Math.PI/2)
 b(navy,285,.29,-27,6.3,2.14,.25)
 const cv=document.createElement('canvas');cv.width=1440;cv.height=450
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 add(new T.PlaneGeometry(6,1.875),new T.MeshBasicMaterial({map:tex}),285,.29,-26.85)
 const c=cv.getContext('2d')
 let last=''
 return (rows,stock,state,detail,now)=>{
  crystal.rotation.y=now*.00033
  const key=[rows.length,rows.filter(r=>r.retired).length,rows.at(-1)?.id,stock.stockWater,stock.ice,stock.cargo,state,detail].join('/')
  if(key===last)return
  last=key
  const {water,waste,counts}=report(rows)
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  const blue='#85ebf8',orange='#ffac71'
  function text(t,x,y,size=36,color=blue,width=1330){
   c.fillStyle=color;c.font='500 '+size+'px sans-serif';c.fillText(t,x,y,width)
  }
  rect(0,0,1440,450,'#081828')
  text('M01    /    '+(detail?'总仓分布    ·    实采水冰':'任务准备    ·    信使号'),50,65,43,'#edf6fa')
  text('R02    '+rows.filter(r=>!r.retired).length+' / 48 罐',1030,64,35,orange)
  rect(50,94,1340,3,'#38647a')
  if(detail){
   for(let i=0;i<8;i++){
    const x=60+i*169
    for(let k=0;k<6;k++)rect(x,271-k*28,128,21,k<counts[i]?blue:'#1d384d')
    text('S0'+(i+1)+'  '+counts[i],x,342,32)
   }
   text('净水  '+water+' kg       残料  '+waste+' kg      ·      仅计已签收批次',50,413,34,orange)
  }else{
   text(state,50,170,48,blue)
   for(const [i,label] of ['艇载水冰','低温仓','入库净水','回收残料'].entries()){
    const x=50+i*340
    rect(x,215,318,128,'#122e43')
    text(label,x+22,260,31)
    text([stock.cargo,stock.ice,water,waste][i]+' kg',x+22,319,43,'#f4fbff')
   }
   text('EX–01    →    LC-01 检疫    →    K01 干线    →    R02 总仓',50,412,34,orange)
  }
  tex.needsUpdate=true
 }
}
