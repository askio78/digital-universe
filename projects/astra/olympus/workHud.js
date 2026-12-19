// Controls stay mounted so closing a drawer never changes simulation state.
const $=id=>document.getElementById(id)
const panels={antPanel:'工蚁检视',forgePanel:'底盘换装',loadPanel:'物流控制',kitPick:'六人配装',voyagePanel:'航次跟踪'}
export function timeline(value,max){
 const ratio=Math.min(1,Math.max(0,max>0?value/max:0))
 return {ratio,label:Math.floor(ratio*100)+'%'}
}
export function workHud(){
 const dock=$('workDock'),toggle=$('workToggle'),areas=$('areaTabs'),screen=$('cargoView')
 let active='',group='chassis'
 const tabs=[...$('antModes').children]
 function select(name){
  group=name
  for(const b of tabs){
   const on=b.dataset.group===name
   $(b.dataset.group).hidden=!on
   b.setAttribute('aria-pressed',String(on))
  }
 }
 for(const b of tabs)b.onclick=()=>select(b.dataset.group)
 function open(show){
  dock.hidden=!show
  toggle.setAttribute('aria-expanded',String(show))
  if(show)dock.scrollTop=0
 }
 toggle.onclick=()=>open(dock.hidden)
 $('workClose').onclick=()=>{open(false);toggle.focus()}
 function update(){
  const next=screen.hidden?'':Object.keys(panels).find(id=>!$(id).hidden)||''
  if(active!==next){
   active=next
   toggle.hidden=!active
   $('workName').textContent=panels[active]||''
   open(!!active)
   if(active==='antPanel')select(group==='gestures'||!$('digits').hidden?'gestures':$('portrait').classList.contains('on')?'expression':'chassis')
  }
  const arm=tabs[2]
  arm.disabled=$('handTools').hidden
  arm.title=arm.disabled?'合上接口并退出演练后可调试手臂':''
  if(arm.disabled&&group==='gestures')select('chassis')
 }
 const watcher=new MutationObserver(update)
 for(const id of ['cargoView','handTools',...Object.keys(panels)])
  watcher.observe($(id),{attributes:true,attributeFilter:['hidden']})
 update()
 function list(show){
  areas.hidden=!show
  $('areaMenu').setAttribute('aria-expanded',String(show))
 }
 $('areaMenu').onclick=()=>list(areas.hidden)
 areas.addEventListener('click',e=>{if(e.target.closest('button'))list(false)})
 document.addEventListener('pointerdown',e=>{
  if(!areas.hidden&&!e.target.closest('#areaTabs,#areaMenu'))list(false)
 },true)
 window.addEventListener('keydown',e=>{
  if(e.code!=='Escape'||document.querySelector('dialog[open]'))return
  if(!areas.hidden&&!$('atlas').hidden)list(false)
  else if(!dock.hidden&&!screen.hidden&&!document.body.classList.contains('folded'))open(false)
  else return
  e.stopImmediatePropagation();e.preventDefault()
 },true)
 return ()=>{
  if(!active||screen.hidden)return
  let t
  if(active==='antPanel'&&!$('freeze').disabled)t=$('antStep')
  if(active==='forgePanel')t=$('forgeTime')
  if(active==='loadPanel'&&!$('loadTime').hidden)t=$('loadTime')
  const auto=active==='loadPanel'&&!$('runBar').hidden
  const track=active==='voyagePanel'&&!$('duty').hidden
  const bar=$('workProgress')
  if(!t&&!auto&&!track){if(!bar.hidden)bar.hidden=true;return}
  const q=t?timeline(+t.value,+t.max):timeline(parseFloat($(auto?'runFill':'jobFill').style.width)||0,100)
  if(bar.hidden)bar.hidden=false
  $('workMeter').value=q.ratio
  const label=(auto?'全程 ':track?'航次 ':active==='loadPanel'?'本段 ':'')+q.label
  if($('workValue').textContent!==label)$('workValue').textContent=label
 }
}
