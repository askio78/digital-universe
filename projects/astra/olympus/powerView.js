import * as T from 'three'
import {plantLayer} from './powerDeck.js'
import {ratings as R} from './powerSpec.js'

const $=id=>document.getElementById(id)
const v=(...q)=>new T.Vector3(...q)
const shots=[
 // Installed coordinates, direction from target, width, height, legend.
 [[561,-9,0],[-.48,1,.74],100,83,'密封设备层　·　拖动旋转，滚轮缩放　·　配电台在 P3 廊入口对面'],
 [[541,-9,0],[-.14,1,.36],42,36,'中央橙色机组为独立应急机　·　两侧为主燃料舱及发电机'],
 [[587,-10,0],[.28,1,.46],53,48,'X1 / X2 各预留 9 × 8 × 8 米　·　封闭接头，共用 3 MW 试载'],
 [[552,-2,37],[-.33,.22,1],145,92,'左舷 A 与右舷 B 共用监控　·　下排为 E 应急散热指示带'],
 [[552,-2,-37],[.33,.22,-1],145,92,'右舷 B　·　亮绿排热，红色隔离　·　下排为 E 应急散热指示带']
]
export function powerView({camera,orbit,grid,wake},isOpen){
 const s=grid.s,study=$('pmStudy'),buttons=[...study.querySelectorAll('[data-pm-shot]')]
 let active=false,index=0,offset=0,scale=1
 const wide=()=>innerWidth>860
 const pins=[]
 const power=i=>s.online[i]?(s.generated/grid.main()).toFixed(3)+' MW':'解列'
 const heat=i=>!s.coolers[i]?'泵隔离':s.banks[i]>.01?s.banks[i].toFixed(2)+' MW':'待命'
 function mark(shots,x,y,z,up,name,value){
  const el=document.createElement('div'),title=document.createElement('b'),detail=document.createElement('span')
  title.textContent=name;el.append(title,detail)
  $('pmPins').append(el)
  pins.push({shots,pos:v(x,y,z),up,value,el,detail})
 }
 mark([0,1],553,-4,-11,true,'G2　发电机',()=>power(1))
 mark([0,1],553,-4,11,false,'G1　发电机',()=>power(0))
 mark([0,1],533,-6,0,true,'E　应急机',()=>s.aux?s.aux.toFixed(2)+' MW':grid.main()?'独立待命':grid.bus())
 mark([0,2],593,-11,-11,true,'X2　改装位',()=>s.spare?'总线试载中':'预留')
 mark([0,2],577,-4.5,11,false,'主储能',()=>Math.round(100*s.battery/R.batteryMJ)+' %')
 mark([0,2],577,-6,0,true,'UPS',()=>Math.round(100*s.ups/R.upsMJ)+' %')
 mark([0,2],593,-11,11,false,'X1　改装位',()=>s.spare?'总线试载中':'预留')
 mark([1],534,-5,-11,true,'F2　燃料舱',()=>'共余 '+(100*s.fuel/R.fuelMJ).toFixed(1)+' %')
 mark([1],534,-5,11,false,'F1　燃料舱',()=>'共余 '+(100*s.fuel/R.fuelMJ).toFixed(1)+' %')
 for(const i of [0,1]){
  const d=i?-1:1
  mark([i+3],553,-18,46.22*d,false,(i?'B':'A')+'　主散热',()=>heat(i))
  mark([i+3],531,-19.38,46.22*d,false,'E　应急散热',()=>s.banks[2]?s.banks[2].toFixed(2)+' MW 合计':'独立待命')
  mark([i+3],576,22,40*d,true,'散热阵列',()=>Math.round(s.temperature)+' K')
 }
 function place(){
  if(!active)return
  const span=wide()&&isOpen()?innerWidth-$('pmDock').getBoundingClientRect().left+14:0
  const top=innerHeight>490?118:45,bottom=innerHeight>490?115:56
  const [target,dir,w,h,legend]=shots[index]
  offset=span/2
  camera.setViewOffset(innerWidth,innerHeight,offset,(bottom-top)/2,innerWidth,innerHeight)
  camera.layers.set(index>=3?0:plantLayer)
  orbit.minDistance=index>=3?56:10;orbit.maxDistance=1200
  const viewWidth=Math.max(200,innerWidth-span-38)
  const viewHeight=Math.max(120,innerHeight-top-bottom)
  const next=Math.max(w*innerHeight/viewWidth,h*innerHeight/viewHeight)/(.49866)
  const zoom=orbit.target.distanceTo(camera.position)/scale
  if(scale===1){
   orbit.target.set(...target)
   camera.position.copy(orbit.target).addScaledVector(v(...dir).normalize(),next)
  }else{
   camera.position.sub(orbit.target).normalize().multiplyScalar(next*zoom).add(orbit.target)
  }
  scale=next
  orbit.update();wake()
  $('pmLegend').textContent=legend
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index||j===3&&index===4)))
  buttons[3].textContent=index===3?'换右舷':index===4?'换左舷':'舷外散热'
 }
 function shot(i){index=i;scale=1;place()}
 buttons.forEach((b,i)=>b.onclick=()=>shot(i===3&&index===3?4:i))
 function activate(){
  const start=!active
  document.body.classList.add('pmStudy')
  study.hidden=false;$('pmToggle').hidden=false;active=true
  shot(start?0:index)
 }
 function close(){
  active=false;study.hidden=true;$('pmToggle').hidden=true
  document.body.classList.remove('pmStudy')
  camera.layers.set(0);camera.clearViewOffset()
  orbit.minDistance=38;orbit.maxDistance=4500
 }
 function draw(){
  if(!active||document.body.classList.contains('folded'))return
  camera.updateMatrixWorld()
  const seen=[]
  const W=innerWidth,H=innerHeight
  const top=H>490?112:50,bottom=H>490?114:56
  for(const {el,detail,shots,pos,value,up} of pins){
   const p=pos.clone().project(camera),x=Math.round((1+p.x)*W/2),y=Math.round((1-p.y)*H/2)
   if(!shots.includes(index)||p.z>1||p.z< -1||x<40||y<6||y>H-6||x>W-2*offset-30){el.hidden=true;continue}
   const t=value()
   if(detail.textContent!==t)detail.textContent=t
   const small=W<=570||H<=490,w=small?78:99,h=small?(H<=490?38:40):48
   const below=up?y>H*.59:y>H*.41
   const step=H>550?33:15
   const desired=below?Math.max(y+step,H*.74):Math.min(y-step-h,H*.25-h)
   const a=Math.round(below?Math.min(desired,H-bottom-h):Math.max(desired,top))
   const leg=below?a-y:y-a-h
   const left=[Math.round(x-w/2),x-w+10,x-10].find(l=>l>=8&&l+w<=W-2*offset-8&&
    !seen.some(q=>l<q.x+q.w+5&&l+w+5>q.x&&a<q.y+q.h+5&&a+h+5>q.y))
   if(leg<10||left===undefined){
    el.hidden=true;continue
   }
   el.hidden=false
   seen.push({x:left,y:a,w,h})
   el.style.setProperty('--peg',(x-left)+'px')
   el.classList.toggle('down',below)
   el.style.setProperty('--leg',leg+'px')
   el.style.transform='translate('+Math.round(left)+'px,'+a+'px)'
  }
 }
 return {activate,close,place,draw,shot,active:()=>active}
}
