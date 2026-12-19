import * as T from 'three'

// Concept envelopes in ship coordinates. Keep these outside ship so preview
// geometry cannot leak into GLB exports or the first-person simulation.
export const proposals=[
 ['船员外廊',0x52e3ff,'舰轴 238–394 米 · 宽 4 米','已建 290–342 米中段与 313 米联络廊。两端各预留 52 米，另两条联络廊待建。',[
  ...[264,316,368].map(x=>[x,0,-18.5,52,3.6,4]),
  ...[245,313,387].map(x=>[x,0,-8.25,3.6,3.6,16.5])]],
 ['工作间',0xffa452,'两组 20 × 7 米 · 总占地 280 平方米','后组 M02 已建，接入 G01 和 O2。前组待建，供样本分析与任务准备。',[
  [285,0,-24,20,3.6,7],[347,0,-24,20,3.6,7]]],
 ['观景平台',0x93f2a1,'O1 船坞上方 · O2 维修区外侧','O2 已接入 M02，可观察外甲板巡检。O1 坞顶起降观察平台待建。',[
  [313,7.5,0,3.6,15,3.6],[313,15,26,3.6,3.6,52],[313,15,55,12,4,6],[347,0,-30.5,12,4,6]]],
 ['物流',0xff6985,'D01 → K01 → R02 · 115 米','下层保留货运专线。粉色为干线和处理区位置，人员外廊位于另一侧。后环仍需使用同步接驳。',[
  [373.5,-5.61,9.65,115,1.9,7.95],[312.5,-3.92,9.65,7,3.6,8.88]]]
]
export function keelPlan(scene,select,wake){
 const panel=document.getElementById('proposal'),group=new T.Group()
 group.visible=false;scene.add(group)
 const buttons=[],layers=[]
 const finished=new T.MeshBasicMaterial({color:0xe4fbff,depthTest:false,depthWrite:false,transparent:true,toneMapped:false})
 let focus=-1
 function highlight(id){
  focus=id
  finished.opacity=id<=0?.84:.08
  layers.forEach(([fill,edge],i)=>{
   const active=id===-1||id===i
   fill.opacity=active?id<0?.49:.75:.038
   edge.opacity=active?1:.19
  })
  buttons.forEach((b,i)=>b.classList.toggle('on',i-1===id))
  panel.querySelector('strong').textContent=id<0?'船员与物流分层 · 空间提案':proposals[id][2]
  panel.querySelector('p').textContent=id<0?'拖动旋转，滚轮缩放，选择下方图层查看位置。彩色体块可透视，白色为已建的中段、M02 和 O2。前后段、前工作间与 O1 待建。':proposals[id][3]
  wake()
 }
 for(const [i,[,color,,,boxes]] of proposals.entries()){
  const m={color,depthTest:false,depthWrite:false,transparent:true,toneMapped:false}
  const fill=new T.MeshBasicMaterial(m),edge=new T.LineBasicMaterial(m)
  layers.push([fill,edge])
  for(const [x,y,z,w,h,d] of boxes){
   const geo=new T.BoxGeometry(w,h,d)
   const built=i===0&&(x===316||x===313)||(i===1||i===2)&&x===347
   const part=new T.Mesh(geo,built?finished:fill),lines=new T.LineSegments(new T.EdgesGeometry(geo),edge)
   part.position.set(x,y,z);lines.position.copy(part.position)
   part.renderOrder=100;lines.renderOrder=101;group.add(part,lines)
  }
 }
 for(const [i,[name,color]] of [['总览',0xffffff],...proposals].entries()){
  const b=document.createElement('button')
  b.textContent=name;b.style.borderBottom='3px solid #'+color.toString(16)
  b.onclick=()=>highlight(focus===i-1?-1:i-1)
  buttons.push(b);panel.querySelector('div').append(b)
 }
 panel.querySelector('button').onclick=()=>select('mid')
 return on=>{
  panel.hidden=!on;group.visible=on;document.body.classList.toggle('planning',on)
  if(on)highlight(focus)
 }
}
