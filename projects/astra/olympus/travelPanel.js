import {groups,gap} from './passages.js'
import {restriction,changeName} from './pathfinder.js'
import {levels} from './hangars.js'

const $=id=>document.getElementById(id)
const text=(el,t)=>{if(el.textContent!==t)el.textContent=t}
const mark=(el,x,y)=>el.setAttribute('transform','translate('+x+' '+y+')')
const shortList=['bridge','grid','emergency','room1','P01-out','S01','EX-01','safety01','ship0','M02','depot','B1','P3','M01','O1','O2','LC-01','pc-axis']
const code=p=>p.name.replaceAll(' ','').replaceAll('·','').toLowerCase()
function nearestNow(s){
 const {person:p,rail,lock,portOps,boat}=s
 if(lock.outside())return '舱外'
 if(portOps.inside())return '舰腹母港'
 if(rail.offset)return rail.hub===431?'后环 R02':'前环 R01'
 if(boat.car.lower||boat.inWing())return 'LC-01'
 if(levels.includes(p.y))return p.z>0?'左舷机库':'右舷机库'
 if(p.y===30)return '舰桥'
 if(p.y===15)return 'O1'
 if(p.z< -16.5)return '外廊 G01'
 return '舰首起 '+Math.round(p.x)+' m'
}
function marker(x,y,plane){
 const px=Math.max(10,Math.min(331,12+x*.458))
 return [plane==='R01'?104:plane==='R02'?209:px,Math.max(7,Math.min(87,45-y*.42))]
}
function targetMark(t,s){
 const deck=levels.find(y=>t.plane.endsWith(String(y)))
 const height=t.plane==='bridge'?30:t.plane==='roof'?15:t.plane.startsWith('port-')?
  s.portOps.s.fit.sites[t.plane.slice(5)][1]:deck||0
 return marker(t.x,height,t.plane)
}
export function travelPanel(g,s,wake,quick){
 const panel=$('travel'),course=$('course'),find=$('routeFind'),group=$('routeGroup'),list=$('walkDestinations')
 let last=-200,graph,clean=true
 $('allowJump').checked=false
 const options=new Map()
 for(const [i,name] of ['常用目的地',...groups,'全部位置'].entries())group.add(new Option(name,String(i-1)))
 function filter(){
  const term=find.value.toLowerCase().replace(/[\s·]/g,'')
  let shown=0
  for(const [p,b] of options){
   const visible=term?(code(p)+' '+p.id.toLowerCase()+' '+p.tip.toLowerCase()).includes(term):
    group.value==='-1'?shortList.includes(p.id):Number(group.value)===groups.length||p.group===Number(group.value)
   b.hidden=!visible
   b.style.order=group.value==='-1'&&!term?String(shortList.indexOf(p.id)):''
   if(visible)shown++
  }
  $('noStops').hidden=shown>0
  list.scrollTop=0
 }
 function populate(){
  graph=g.current()
  list.replaceChildren();options.clear()
  for(const p of graph.places){
   const b=document.createElement('button')
   b.type='button';b.dataset.destination=p.id
   b.append(document.createTextNode(p.name),document.createElement('span'))
   b.title=p.tip
   b.onclick=()=>{g.select(p.id);wake()}
   list.append(b);options.set(p,b)
  }
  filter()
 }
 find.addEventListener('input',filter)
 find.addEventListener('keydown',e=>{
  if(e.code==='Enter'&&!e.isComposing){
   const choices=list.querySelectorAll('button:not([hidden]):not(:disabled)')
   if(choices.length===1)choices[0].click()
  }
 })
 group.addEventListener('input',()=>{find.value='';filter()})
 $('allowJump').onchange=()=>{g.select();wake()}
 $('routeGo').onclick=()=>{g.toggle();wake()}
 $('routeOff').onclick=()=>{g.select();wake()}
 $('walkReturn').onclick=()=>{g.select(g.previous);wake()}
 function menu(){
  if(graph!==g.current())populate()
  const t=g.target
  const mode=$('routeMode')
  text(mode,quick()?'站点直达已开启':clean?'连续通行 · 直达关闭':'已用快捷入口')
  mode.classList.toggle('warn',quick()||!clean)
  text($('routeVisited'),'本次已到 '+g.visited.size+' 处')
  for(const [p,b] of options){
   const block=restriction(p.id,s)
   const visited=g.visited.has(p.id)
   const label=block||(visited?'已到达 · ':'')+p.type
   text(b.firstElementChild,label)
   b.disabled=!!block;b.classList.toggle('visited',visited)
   if(b.getAttribute('aria-current')!==String(t===p))b.setAttribute('aria-current',String(t===p))
   b.title=block||p.tip
  }
  const at=s.rail.offset?(s.rail.hub===431?'R02':'R01'):''
  const xy=marker(s.person.x,s.person.y+s.lock.s.height,at)
  mark($('navFrom'),...xy)
  text($('routeFrom'),nearestNow(s))
  text($('routeTo'),t?.name||'选择目的地')
  for(const id of ['navGoal','navTransit'])$(id).style.display=t?'':'none'
  if(t){
   const dest=targetMark(t,s)
   mark($('navGoal'),...dest)
   $('navTransit').setAttribute('d','M'+xy.join(' ')+' L'+dest.join(' '))
  }
  const legs=g.outline()
  text($('routeVia'),!t?'侧视定位 · 蓝点为当前位置，橙色为目标':legs.length?legs.join(' → '):'按现场指引通行')
 }
 function refresh(now,yaw){
  if(now-last<85)return
  last=now
  if(!panel.hidden)menu()
  const step=g.view(),t=g.target
  const off=!t||s.boat.pilot()||s.monitor.duty()?.follow
  course.hidden=!!off
  const bearing=$('routeBearing')
  bearing.hidden=!!off||step?.angle==null
  if(off)return
  const {arrived,block,hint,wait,confirm,leg,angle,left}=step
  const state=arrived?'arrived':block||confirm?'hold':wait||step.eva||step.action||leg?.kind!=='walk'?'wait':'walk'
  course.dataset.flag=state
  const remaining=!arrived&&left!=null?'  ·  约 '+Math.ceil(left)+' m':''
  text($('courseGoal'),(arrived?'已到达 · ':'')+t.name+remaining)
  const next=leg&&leg.kind!=='walk'&&changeName(leg)
  text($('courseNote'),next&&!g.walking?'换乘 '+next+' · 按 K 或使用现场按钮':hint)
  const arrow=$('vector')
  if(state==='walk'){
   const turn='rotate('+(angle-yaw)+'rad)'
   arrow.firstElementChild.style.transform=turn
   bearing.firstElementChild.style.transform=turn
   text(bearing.lastElementChild,Math.ceil(gap(step.p,leg.to))+' m')
  }
  arrow.firstElementChild.style.display=state==='walk'?'':'none'
  arrow.dataset.sign=arrived?'✓':state==='hold'?'!':state==='wait'?'⋯':''
  const go=$('routeGo')
  go.hidden=arrived||!!block
  text(go,g.walking?'暂停 K':'沿线行走 K')
  go.classList.toggle('on',!g.walking)
  $('walkReturn').hidden=t.id===g.previous
  $('walkReturn').title='返回 '+g.current().nodes.get(g.previous).name
 }
 $('travelKey').addEventListener('click',menu)
 populate()
 return {refresh,markQuick(){clean=false;g.visited.clear();g.select()}}
}
