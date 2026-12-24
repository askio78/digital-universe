import * as T from 'three'
import {inspectionLayer} from './pressureRig.js'
import {muster,reserve} from './pressureSpec.js'
const $=id=>document.getElementById(id)
const txt=(el,v)=>{if(el.textContent!==v)el.textContent=v}
const v=(...a)=>new T.Vector3(...a)

export function damageView({camera,orbit,pressure,rig,wake,frame,backup},selection,isOpen){
 const buttons=[...document.querySelectorAll('[data-dc-view]')]
 const pins=[...$('dcPins').children].map(el=>{
  const title=document.createElement('b'),value=document.createElement('span')
  el.append(title,value);return {el,title,value}
 })
 const folded=()=>document.body.classList.contains('folded')
 let which=0,index=0,scale=1,span=0,item,active=false,last=0
 function fit(reset=false){
  if(!active)return
  const z=selection(),g=z.gates[which===0?index:0],w=g.width,l=g.length
  const width=innerWidth,height=innerHeight
  const top=height<=500?52:width<=860?148:124,bottom=height<=500?58:114
  const sheet=width>860&&isOpen()&&!folded()
  span=sheet?width-$('dcDock').getBoundingClientRect().left+16:0
  const W=Math.max(200,width-span-46),H=Math.max(112,height-top-bottom)
  const shapes=[
   [[0,-.22,l/2],[1.1,.82,.71],l+4.66+.49*w,6.55+(w+l)*.35],
   [[0,15,0],[.91,.25,1.18],11,37.5],
   [[0,-.1,-1.42],[-.39,.92,1.1],12.45,9.7]
  ]
  const [center,dir,x,y]=shapes[which]
  const distance=Math.max(x*height/W,y*height/H)/(2*Math.tan(camera.fov*Math.PI/360))
  camera.setViewOffset(width,height,span/2,(bottom-top)/2,width,height)
  camera.layers.set(inspectionLayer)
  orbit.minDistance=which===1?5:3.6;orbit.maxDistance=500
  const vector=reset?v(...dir).applyQuaternion(item.quaternion):camera.position.clone().sub(orbit.target)
  const zoom=reset?1:vector.length()/scale
  if(reset)orbit.target.copy(item.localToWorld(v(...center)))
  camera.position.copy(orbit.target).addScaledVector(vector.normalize(),distance*zoom)
  scale=distance;orbit.update();wake()
 }
 function selectView(i,j=0){
  if(!active)return
  which=i;index=j
  item=rig.study(selection().id,which,index)
  fit(true)
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
  buttons[0].textContent=i===0&&selection().gates.length>1?'切至第 '+((j+1)%selection().gates.length+1)+' 组闸':'双闸剖视'
  buttons[2].textContent=i===2?(j?'前集结站':'后集结站'):'集结站'
  last=0
 }
 buttons.forEach((b,i)=>b.onclick=()=>selectView(i,i!==which?0:i===2?1-index:i===0?(index+1)%selection().gates.length:0))
 $('dcPlan').onclick=()=>{frame('shipPlan');document.querySelector('[data-state="crew"]').click()}
 $('dcBack').onclick=()=>frame('all')
 function study(on){
  active=on
  document.body.classList.toggle('dcStudy',on)
  $('dcStudy').hidden=$('dcToggle').hidden=!on
  if(on)selectView(which,index)
  else{
   camera.layers.set(0);camera.clearViewOffset()
   orbit.minDistance=38;orbit.maxDistance=4500
   which=index=0
  }
 }
 function draw(){
  if(!active)return
  if(folded()!==last){last=folded();fit()}
  if(folded())return
  camera.updateMatrixWorld()
  const z=selection(),s=pressure.state(z.id),alarm=z.id===pressure.s.id
  const g=z.gates[which?0:index],c=s.gates[which?0:index]
  const name=which===0?z.name:which===1?'L01-B · 独立应急梯':muster[index].name
  txt($('dcTitle'),name)
  txt($('dcFlag'),which===0?alarm?'隔离中':'气密正常':which===1?backup.moving()?'运行中':'停层':'可集结')
  $('dcFlag').classList.toggle('dcBad',which===0&&alarm)
  txt($('dcNote'),which===0?'净长 '+g.length.toFixed(2)+' m　/　'+s.p.toFixed(1)+' kPa　/　氧分压 '+(s.p*s.frac).toFixed(1)+' kPa':
    which===1?'主轴 100 m　/　右舷 −4.55 m　/　高差 30 m':'人员集结与远程损管　/　'+muster[index].x+' m')
  txt($('dcLegend'),which===0?'A 安全侧　·　B 分区侧　/　拖动旋转，滚轮缩放':
    which===1?'独立平台　·　保安支路供电　·　返回主轴后沿灯带撤离':
    '橙框为 '+reserve[index].id+' 预留空间　·　未装机')
  const open=f=>f===1?'全开':f===0?'关闭':'移动 '+Math.round(f*100)+'%'
  const hints=which===0?[
   [[0,1.73,0],'A　安全侧',open(c.a)],[[0,1.73,g.length],'B　分区侧',open(c.b)],
   [[0,-1.24,g.length/2],'缓冲舱',c.pressure.toFixed(1)+' kPa']
  ]:which===1?[[[0,30,1.8],'指挥甲板','+30 m'],[[0,0,2],'主轴','0 m'],[[0,backup.s.y,0],'平台',backup.s.y.toFixed(1)+' m']]:
   [[[0,.75,0],'损管台','现场按 E'],[[-3,1.38,-2.11],reserve[index].id,'2.6 × 2.9 × 2.4 m'],[[2.39,1.45,-2.8],'DC-G'+(index+1)+' 储气组',(pressure.s.gas/2).toFixed(0)+' m³']]
  const W=innerWidth-span,H=innerHeight,used=[]
  for(const [k,{el,title,value}] of pins.entries()){
   const a=hints[k]
   if(!a||W<490||H<540){el.hidden=true;continue}
   const [pos,name,info]=a
   const p=item.localToWorld(v(...pos)).project(camera)
   const x=(p.x+1)*innerWidth/2,y=(1-p.y)*H/2
   const leg=which===1?12:Math.min(52,Math.max(20,y-187))
   const top=y-leg
   el.hidden=p.z>1||p.z< -1||x<70||x>W-70||top<164||y>H-91||used.some(([u,t])=>Math.abs(x-u)<124&&Math.abs(top-t)<72)
   if(el.hidden)continue
   used.push([x,top]);txt(title,name);txt(value,info)
   el.style.left=x+'px';el.style.top=top+'px';el.style.setProperty('--leg',leg+'px')
  }
 }
 return {study,fit,draw,focus:()=>selectView(0),active:()=>active}
}
