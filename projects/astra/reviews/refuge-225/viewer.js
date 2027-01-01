import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {assemble} from './scene.js'
import {simulation,titles,clamp,widths} from './motion.js'
const $=k=>document.getElementById(k),all=s=>[...document.querySelectorAll(s)]
const text=(k,v)=>{if($(k).textContent!==String(v))$(k).textContent=v}
const d=RECORD,clip=$('viewport'),rc=$('world')
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,4200)
let renderer
try{renderer=new T.WebGLRenderer({canvas:rc,alpha:true,antialias:true,powerPreference:'high-performance'})}
catch(e){text('loading','请使用支持 WebGL 2 的浏览器。');throw e}
renderer.localClippingEnabled=true
const controls=new OrbitControls(cam,$('touch'))
controls.minZoom=.35;controls.maxZoom=60;controls.zoomToCursor=true;controls.maxPolarAngle=1.55
scene.add(new T.HemisphereLight(0xe3f6ff,0x729dbb,1.92))
for(const [x,y,z,c,p] of [[-6,9,-4,0xffeed9,2.25],[7,6,5,0x7deaff,1.88]]){
 const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
}
const gfx=assemble(scene,d,HULL)
let id,sim,s,t=0,view='home',tab='cases',w,h,playing=false,rate=2,dirty=true,last=0,follow=false,manual=false
const opt={heat:true,route:true,labels:true,xray:false,gaps:widths(d)}
const modes=['normal','single','dual','full','rescue']
const subs=['HX-A 下行，查箱岗接收','主井停用，换乘 HX-B','共用上口隔离，四人避难','第五人止于上层','复压、检漏、逐人接回']
const icons=['M5 4h14v16H5zM12 7v10m-4-4 4 4 4-4','M4 18V6m5 12V7m-3 3 3-3 3 3m3 2h6m-3-3v6','M3 5h18M6 5v6m12-6v6M4 15l5 5m-5 0 5-5m6 0 5 5m-5 0 5-5','M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z','M12 3v18m-9-9h18M5 6l-2-1v3m16 10 2 1v-3']
$('switches').innerHTML=modes.map((k,i)=>'<button class="item" data-case="'+k+'"><i><svg viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg></i><div><strong>'+titles[k]+'</strong><small>'+subs[i]+'</small></div><b>0'+(i+1)+'</b></button>').join('')
$('locks').innerHTML=[['在途人员占用','拒绝停派','有人经过时，拒绝封闭 G01'],['外廊交通停用','双井锁止','禁止上下行，独立气源待机'],['保安电源中断','保持闭锁','恢复供电仍须人工解锁'],['AX 与 G01 同断','前站待援','05 停在 DC-01，08 禁止派入']].map(a=>'<div class="test"><b>'+a[1]+'</b>'+a[0]+'<small>'+a[2]+'</small></div>').join('')
const preset={
 home:[[315,-5.5,-31],[-.4,.94,-1],58,48],plan:[[315,-6,-33],[0,1,.0001],50,48],
 lift:[[311,-4.5,-23],[-.42,.53,-1],29,22],seat:[[329.65,-9.37,-46.1],[.18,1.03,-1],9.1,7.8],
 ship:[[340,0,0],[.31,.46,1],792,380],lane:[[320,-9,-49.18],[-.21,1,-.4],14,10],door:[[313,0,-15],[-.38,.6,-1],12,10]
}
function lenses(){
 const [,,a,b]=preset[view],r=w/h
 const height=Math.max(a/r,b)*(w<540&&view==='home'?1.04:1)
 cam.left=-height*r/2;cam.right=-cam.left;cam.top=height/2;cam.bottom=-cam.top;cam.updateProjectionMatrix();dirty=true
}
function size(){
 w=clip.clientWidth;h=clip.clientHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(w,h,false)
 lenses()
}
const press=(k,v)=>$(k).setAttribute('aria-pressed',String(v))
const mark=(group,v)=>all('[data-'+group+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[group]===v)))
function camera(name){
 view=name;gfx.setShip(name==='ship')
 const [p,n]=preset[view]
 controls.target.fromArray(p);cam.position.copy(controls.target).addScaledVector(new T.Vector3(...n).normalize(),name==='ship'?1400:120)
 cam.zoom=1;follow=false;press('follow',false);mark('view',view);controls.update();lenses();dirty=true
}
function pan(){
 if(!follow||!s.lead)return
 const a=new T.Vector3(...s.lead.p).sub(controls.target)
 controls.target.add(a);cam.position.add(a);controls.update()
}
const fmt=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(Math.floor(n%60)).padStart(2,'0')
function setPlay(yes){
 playing=yes;last=performance.now();dirty=true
 $('play').innerHTML='<svg viewBox="0 0 18 18"><path d="'+(yes?'M4 2h4v14H4zM11 2h4v14h-4z':'M4 1l13 8-13 8z')+'"/></svg>'
 $('play').setAttribute('aria-label',yes?'暂停':'播放')
}
function pickTab(which){
 tab=which;mark('tab',tab)
 for(const k of ['cases','check','link'])$(k).hidden=k!==tab
 dirty=true
}
function seek(a,play=false){
 t=clamp(a,0,sim.duration);setPlay(play)
}
function scenario(k,play,loc='home'){
 id=k;sim=simulation(d,k);gfx.select(sim)
 rate=id==='rescue'?6:id==='single'?3:id==='link'||id==='full'?1:2
 manual=false;pickTab(k==='link'?'link':'cases')
 mark('case',k);text('current',titles[k]);$('time').max=sim.duration
 $('marks').innerHTML=sim.stages.map(([a,b],i)=>'<button title="'+b+'" aria-label="'+b+'" style="left:'+a/sim.duration*100+'%" data-step="'+i+'"></button>').join('')
 all('[data-step]').forEach(b=>b.onclick=()=>seek(sim.stages[b.dataset.step][0]))
 camera(loc);seek(0,play)
}
const mm=n=>(n<-.00001?'−':'+')+Math.round(Math.abs(n)*1000)+' mm'
function audit(){
 const a=+$('gauge').value
 const arr=opt.gaps=widths(d,a/1000)
 text('body',(a/1000).toFixed(2)+' m')
 $('gauge').style.setProperty('--fill',(a-760)/4+'%')
 text('risk',arr.filter(q=>q.margin<-.00001).length+' 处并行受限　查看净空')
 $('widths').innerHTML=arr.map((q,i)=>'<button class="test" data-spot="'+i+'"><b class="'+(q.margin<-.00001?'bad':'')+'">'+mm(q.margin)+'</b>'+q.name+' · '+q.type+'<small>净宽 '+q.w.toFixed(2)+' m　单人余 '+mm(q.single)+'</small></button>').join('')
 all('[data-spot]').forEach(b=>b.onclick=()=>camera(['seat','lane','door'][+b.dataset.spot]))
 dirty=true
}
const pins=[]
function pin(i,p,key,label,tone,lens,lift=27,alert=false){
 if(!opt.labels&&!alert)return
 const q=new T.Vector3(...p).project(cam)
 const X=(q.x*.5+.5)*w,Y=(.5-q.y*.5)*h
 if(X<14||X>w-17||Y<54||Y>h-17)return
 const small=w<540
 let e=pins[i]
 if(!e){
  e=document.createElement('button');e.className='pin';$('pins').appendChild(e);pins[i]=e
 }
 const body='<b>'+key+'</b>'+label+'<span class="dot"></span>'
 if(body!==e.innerHTML)e.innerHTML=body
 e.classList.toggle('alert',alert)
 e.style.setProperty('--c',tone)
 e.style.left=X+'px'
 e.hidden=false
 let len=small?lift*.58:lift
 const width=e.offsetWidth
 if(X<width*.5+3||X>w-width*.5-3){e.hidden=true;return}
 for(let j=0;j<i;j++){
  const other=pins[j]
  if(!other||other.hidden)continue
  if(Math.abs(X-parseFloat(other.style.left))<(width+other.offsetWidth)/2+3&&Math.abs(Y-len-parseFloat(other.style.top))<e.offsetHeight+3)len=Y-parseFloat(other.style.top)+e.offsetHeight+5
 }
 if(Y-len<82||len>110){e.hidden=true;return}
 e.style.top=(Y-len)+'px';e.style.setProperty('--lift',len+'px')
 e.onclick=()=>camera(lens)
}
function overlay(){
 pins.forEach(p=>p.hidden=true)
 const mint='#66f2bb',ice='#89e5ff',red='#ff6877',gold='#ffbb60'
 if(view==='ship'){pin(0,[316,0,-35],'08','下层避难区',gold,'home',76);return}
 let i=0
 if(opt.heat)opt.gaps.forEach((g,j)=>{
  if(g.margin<-.00001&&(tab==='check'||view===['seat','lane','door'][j]))
   pin(i++,g.point,mm(g.margin),w<540?'':g.name,red,['seat','lane','door'][j],52,true)
 })
 if(view==='seat'){
  pin(i++,[329.85,-8.1,-44.25],'HX-S',s.beacon?'信标已发':'四人避难位',mint,'home',30)
  return
 }
 if(view==='door'||view==='lane')return
 for(const [j,x]of d.lifts.entries()){
  const hold=s.denial&&j===1,c=hold?gold:s.enable[j]?ice:red
  pin(i++,[x,1.45,-22],j?'HX-B':'HX-A',hold?'满员止步':s.enable[j]?(j?'备用井':'主井'):'停用',c,'lift',28)
 }
 if(view!=='lift'){
  pin(i++,[329.85,-7.92,-45.6],'HX-S',s.seatCount+' / 4 席',mint,'seat',32)
  if(w>590)pin(i++,[304.5,-9.28,-51.22],'01','查箱岗',ice,'plan',26)
  if(w>680)pin(i++,[330,-1,-18.5],'05',s.isolated?'G01 隔离':s.locked?'交通停用':'共用外廊',s.isolated||s.locked?red:gold,'door',24)
 }
 if(s.lead&&w>510&&(follow||view==='lift'||id==='full'))pin(i++,s.lead.p,'●',s.denial?'停止下行':'跟随对象',gold,'home',32)
}
function update(){
 s=sim.sample(t);pan();gfx.render(s,opt);cam.updateMatrixWorld()
 text('event',s.event);text('speed',rate+'×')
 text('timer',fmt(t)+' / '+fmt(sim.duration))
 $('time').value=t;$('time').style.setProperty('--fill',t/sim.duration*100+'%')
 all('[data-step]').forEach((b,i)=>b.classList.toggle('active',i===s.step))
 const n=(k,v)=>{const val=v+' <span>/ 4</span>';if($(k).innerHTML!==val)$(k).innerHTML=val}
 n('count',s.reserved);n('seated',s.seatCount);n('out',s.received)
 all('#berths i').forEach((b,i)=>b.style.background=i<s.seatCount?'var(--mint)':i<s.reserved?'var(--gold)':'')
 text('beacon',s.beacon?'已发出':'待机');$('beacon').style.color=s.beacon?'var(--mint)':''
 text('pressure',s.kpa.toFixed(1)+' kPa');text('air',fmt(s.air));text('power',s.battery.toFixed(2)+' MJ')
 text('mode',s.denial?'满员 · 禁下行':s.phase|| (s.locked?'停派':'名额试算'))
 $('approve').hidden=!(id==='rescue'&&t>=d.rescue.ready&&t<d.rescue.ready+4&&!manual)
 text('region',view==='ship'?'母舰定位 · 右舷下层':view==='seat'?'座间实测 / 管制净宽':id==='dual'?'查箱岗至避难位中心':id==='link'?'05 联锁 · 独立试例':id==='rescue'?'复通后逐人接回':id==='full'?'名额在下行前预留':'查箱岗 · 路线全长')
 text('distance',view==='ship'?'X02 / HAD-01':view==='seat'?'1.94 / 1.84 m':id==='dual'?'30.52 m':id==='link'?'AX · G01':id==='rescue'?s.received+' / 4':id==='full'?'4 / 4':sim.down.length.toFixed(2)+' m')
 $('legend').hidden=view==='ship';$('legend').firstElementChild.firstElementChild.style.background=id==='dual'?'var(--mint)':'var(--gold)'
 overlay();renderer.render(scene,cam);dirty=false
}
function tick(now){
 if(playing){
  const prior=t
  t=Math.min(t+Math.min(.25,Math.max(0,(now-last)/1000))*rate,sim.duration)
  if(id==='rescue'&&!manual&&prior<d.rescue.ready&&t>=d.rescue.ready){t=d.rescue.ready;setPlay(false)}
  if(t>=sim.duration)setPlay(false)
  dirty=true
 }
 last=now
 if(dirty)update()
 requestAnimationFrame(tick)
}
function play(){
 if(playing){setPlay(false);return}
 if(t>=sim.duration){t=0;manual=false}
 if(!$('approve').hidden){$('approve').focus();return}
 setPlay(true)
}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
function open(k){
 if(k==='ship'){scenario('dual',false,'ship');return}
 if(k==='seat'){scenario('dual',false,'seat');seek(sim.duration);pickTab('check');return}
 if(k==='clearance'){scenario('dual',false,'plan');pickTab('check');return}
 scenario(Object.hasOwn(titles,k)?k:'dual',!reduce)
}
all('[data-case]').forEach(b=>b.onclick=()=>{open(b.dataset.case);history.replaceState(null,'','#'+id)})
all('[data-view]').forEach(b=>b.onclick=()=>camera(b.dataset.view))
all('[data-tab]').forEach(b=>b.onclick=()=>{
 const k=b.dataset.tab
 if(k==='link'){scenario('link',!reduce);history.replaceState(null,'','#link');return}
 if(k==='cases'&&id==='link'){scenario('dual',false);history.replaceState(null,'','#dual')}
 if(k==='check'){camera('plan');setPlay(false)}
 pickTab(k)
})
$('hazards').onclick=()=>{camera('plan');pickTab('check');setPlay(false)}
$('gauge').oninput=audit;$('standard').onclick=()=>{$('gauge').value=900;audit()}
$('retest').onclick=()=>scenario('link',true)
$('time').oninput=e=>{manual=false;seek(+e.target.value)}
$('approve').onclick=()=>{manual=true;seek(d.rescue.ready+4,true)}
$('play').onclick=play;$('again').onclick=()=>{manual=false;seek(0,true)}
$('speed').onclick=()=>{const a=[1,2,3,4,6,8];rate=a[(a.indexOf(rate)+1)%a.length];dirty=true}
$('reset').onclick=()=>camera('home')
for(const k of ['zoomIn','zoomOut'])$(k).onclick=()=>{cam.zoom=clamp(cam.zoom*(k==='zoomIn'?1.3:1/1.3),.35,60);cam.updateProjectionMatrix();dirty=true}
$('follow').onclick=()=>{const on=!follow;if(on){camera('home');cam.zoom=2.8;cam.updateProjectionMatrix()}follow=on;press('follow',on);dirty=true}
for(const [k,varname] of [['tag','labels'],['cut','xray'],['route','route']]){
 press(k,opt[varname]);$(k).onclick=()=>{
  opt[varname]=!opt[varname];press(k,opt[varname]);if(k==='cut')gfx.section(opt.xray);dirty=true
 }
}
$('touch').ondblclick=()=>camera('home')
controls.addEventListener('change',()=>dirty=true)
window.addEventListener('keydown',e=>{
 if(e.code==='Space'&&!['INPUT','BUTTON'].includes(e.target.tagName)){e.preventDefault();play()}
 if(e.code==='Escape')camera('home')
})
window.addEventListener('hashchange',()=>open(location.hash.slice(1)))
new ResizeObserver(size).observe(clip)
size();audit();open(location.hash.slice(1));update();$('loading').hidden=true;requestAnimationFrame(tick)
