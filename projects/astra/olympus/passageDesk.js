import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {trafficStyle} from './trafficStyle.js'
import {displayTime} from './gaiaCrew.js'
import {station01,station02} from './bridgeStation.js'
import {station03} from './evaStation.js'
import {station10} from './harbourStation.js'
import {station12} from './serviceStation.js'
import {station11} from './stockStation.js'
import {station09} from './inspectionStation.js'
import {station04} from './frontStation.js'
// A single shared instrument for the passage stations. It never drives the
// ship clock; a scenario's private clock runs only while the desk is visible.
const stations={'01':station01,'02':station02,'03':station03,'04':station04,'09':station09,'10':station10,'11':station11,'12':station12}
const v=(...p)=>new T.Vector3(...p)
const mark=(node,x)=>{if(node.textContent!==String(x))node.textContent=x}
const html=(node,s)=>{if(node._last!==s){node.innerHTML=s;node._last=s}}
const attr=(a,b)=>'data-'+a+'="'+b+'"'
const btn=(a,b,name,c='')=>'<button class="'+c+'" '+attr(a,b)+'>'+name+'</button>'
const options=(k,items)=>Object.entries(items).map(([a,n])=>btn(k,a,n)).join('')
export function passageDesk(env){
 const {renderer,guide,release,wake,available,homeWatch}=env
 const css=document.createElement('style')
 css.textContent=trafficStyle('ps','passageOn')+`
 #psPanel b{font-weight:600}
 #psDesk #psPanel select{width:100%;font:600 15px system-ui;padding:9px;background:#132e40;border:1px solid #39536a;color:#d8f4ff;border-radius:8px}
 #psDesk #psModes{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}
 #psDesk #psModes button{padding:6px 3px;font-size:12px}
 #psDesk .row05{gap:8px}
 #psMetric{font:600 23px system-ui;letter-spacing:0}
 #psDesk small{color:#8fb9c9}
 #psRows .row05{border-bottom:1px solid #244053;padding:6px 0;gap:10px;line-height:1.55}
 #psRows b{font-size:13px;text-align:right;overflow-wrap:anywhere}
 #psPanel #psFeedback{color:#ffce84}
 #psDesk .lit04{color:#75f2cf}#psDesk .hold04{color:#ffce86}#psDesk .fault04{color:#ff8896}
 #psDesk .line button{min-width:42px}#psBar p{min-height:1.5em}
 #psDesk #psHead button{font-size:12px;padding:6px 8px}
 #psPanel #psBadge{color:#fcb561}
 #psPanel #psBadge.ship{color:#70efcd}
 #psDesk #psModes button:first-child{color:#7be5d1}
 #psPanel .line button.go{background:#ffb255}
 #psPanel #psOrders:empty{display:none}
 #psPins span{max-width:min(180px,90%);overflow:hidden;text-overflow:ellipsis}
 @media(max-width:730px){#psDesk #psRun button,#psDesk #psHead button{padding:4px 6px;min-width:30px;font-size:11px}#psHead small{font-size:10px}#psHead h2{max-width:51vw}#psBar p{max-height:3.3em;overflow:auto;pointer-events:auto}#psPanel select{max-width:100%}}
 `
 document.head.append(css)
 const host=document.createElement('div');host.id='psDesk';host.hidden=true
 host.innerHTML=`<div id="psStage" aria-label="实体通行三维视图"></div><div id="psPins"></div>
 <div id="psHead"><div class="row05"><div><small id="psZone"></small><h2 id="psTitle"></h2></div>
 <div class="line"><button id="psFold">收起</button><button id="psClose">返回母舰 ×</button></div></div>
 <div class="line" id="psViews"></div></div>
 <div id="psBar"><div class="row05"><strong id="psPhase"></strong><b id="psPct"></b></div>
 <div id="psProgress"><i></i></div><p id="psNote"></p>
 <div class="line" id="psRun"><button id="psPlay"></button><button id="psRate"></button><button id="psNext">下一步</button><button id="psRestart">重演</button></div></div>
 <aside id="psPanel"><div class="row05"><b id="psBadge"></b><small id="psClock"></small></div>
 <section><select id="psSite" aria-label="选择通行区域"></select><div class="line" id="psModes"></div></section>
 <section><strong id="psMetric"></strong><p id="psHint"></p><div id="psRows"></div>
 <div class="line" id="psOrders"></div><p id="psFeedback" role="status"></p></section>
 <section><b>现场与联锁</b><p id="psRules"></p><div class="line" id="psLink"></div></section>
 <section><small>拖动旋转 · 双指或滚轮缩放 · 双击归位<br>F2 收起 · Esc 原位返回。演练有独立时钟和人员，现役随舰时运行。</small></section></aside>
 <button id="psShow" hidden>展开通行台</button>`
 document.body.append(host)
 const $=key=>document.getElementById('ps'+key)
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.02,2200)
 scene.add(new T.HemisphereLight(0xe9f9ff,0x738ca6,1.94))
 for(const [p,c,l] of [[[-3,7,6],0xfff8de,1.9],[[3,2,-4],0x7dcfff,1.55]]){
  const d=new T.DirectionalLight(c,l);d.position.set(...p);scene.add(d)
 }
 const orbit=new OrbitControls(cam,$('Stage'))
 orbit.minZoom=.27;orbit.maxZoom=50;orbit.enabled=false
 const cache=new Map()
 let site='04',mode='live',view,active,source,play=false,rate=1,message='',fresh=true,origin=v(),last=-1
 const open=()=>!host.hidden
 const pick=(key,val)=>host.querySelectorAll('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',b.dataset[key]===val))
 const follow=()=>{fresh=true}
 const original={'05':{name:'主轴故障绕行'},'06':{name:'机库医疗转运'},'07':{name:'短井出口'},'08':{name:'下层避难'}}
 $('Site').innerHTML=Object.entries({...stations,...original}).sort().map(([i,r])=>'<option value="'+i+'">'+i+'　'+r.name+'</option>').join('')
 $('Site').onchange=()=>show($('Site').value,'live')
 function choose(id){
  view=id;fresh=true;pick('pv',view)
 }
 function show(key=site,m='live'){
  if(Object.hasOwn(original,key)){
   if(open())close()
   env.link(key,m);return
  }
  if(!Object.hasOwn(stations,key))key='04'
  if(!open()){release();guide.stop();host.hidden=false;document.body.classList.add('passageOn');orbit.enabled=true}
  for(const item of cache.values())item.root.visible=false
  const spec=stations[key]
  if(!cache.has(key)){
   const root=new T.Group();scene.add(root);cache.set(key,{root,body:spec.create(root,env)})
  }
  const cur=cache.get(key)
  cur.root.visible=true;active=cur.body
  site=key;mode=Object.hasOwn(active.modes,m)?m:'live';message=''
  source=active.open(mode);rate=source.rate||1;play=mode!=='live'&&!source.paused
  mark($('Zone'),spec.zone);mark($('Title'),key+'　'+spec.name)
  $('Site').value=site;html($('Modes'),options('pm',active.modes));pick('pm',mode)
  html($('Views'),options('pv',active.views))
  choose(source.view||Object.keys(active.views)[0])
  $('Run').hidden=mode==='live';$('Badge').classList.toggle('ship',mode==='live')
  mark($('Badge'),mode==='live'?'现役 · 母舰时钟':'独立演练 · 不写航次')
  $('Panel').scrollTop=0;last=-1;update()
 }
 function fold(b){host.classList.toggle('clean',b);$('Show').hidden=!b}
 function close(){
  fold(false);host.hidden=true;orbit.enabled=false;play=false
  document.body.classList.remove('passageOn');release();wake()
 }
 function update(){
  const q=source.read()
  mark($('Phase'),q.phase);mark($('Note'),q.note);mark($('Clock'),displayTime(mode==='live'?homeWatch.s.seconds:source.clock()))
  const f=Math.max(0,Math.min(1,q.progress||0))
  mark($('Pct'),q.badge??Math.round(f*100)+'%')
  $('Progress').firstElementChild.style.width=(100*f)+'%'
  $('Progress').firstElementChild.style.background=q.fault?'#ff627b':q.wait?'#ffba60':'#67f3d1'
  $('Phase').className=$('Metric').className=q.fault?'fault04':q.wait?'hold04':'lit04'
  mark($('Metric'),q.metric);mark($('Hint'),q.hint);mark($('Rules'),q.rules)
  mark($('Play'),play?'暂停':'播放');mark($('Rate'),rate+'×')
  const rows=q.rows.map(([key,value,color])=>'<div class="row05"><small>'+key+'</small><b class="'+(color||'')+'">'+value+'</b></div>')
  html($('Rows'),rows.join(''))
  html($('Orders'),(q.orders||[]).map(([k,n,c])=>btn('pa',k,n,c)).join(''))
  html($('Link'),(q.links||[]).map(([k,n])=>btn('pl',k,n)).join(''))
  mark($('Feedback'),message||q.alert||'')
 }
 function draw(now){
  const r=$('Stage').getBoundingClientRect()
  if(!r.width||!r.height)return
  const q=source.frame(view),target=v(...q.aim)
  if(fresh){
   orbit.target.copy(target)
   const eye=view==='top'?[0,1,.0001]:q.eye||[.47,1.15,1]
   cam.position.copy(orbit.target).addScaledVector(v(...eye).normalize(),800);cam.zoom=1
   fresh=false
  }else{
   const delta=target.clone().sub(origin);cam.position.add(delta);orbit.target.add(delta)
  }
  origin.copy(target)
  const aspect=r.width/r.height
  cam.top=Math.max(q.height||q.width*.63,q.width/aspect)/2
  cam.bottom=-cam.top;cam.right=aspect*cam.top;cam.left=-cam.right
  cam.updateProjectionMatrix();orbit.update()
  renderer.setViewport(r.left,innerHeight-r.bottom,r.width,r.height)
  try{renderer.render(scene,cam)}finally{renderer.setViewport(0,0,innerWidth,innerHeight)}
  const pins=$('Pins'),marks=[]
  for(const [label,x,y,z,style='']of q.pins||[]){
   const p=v(x,y,z).project(cam),left=(1+p.x)*r.width/2,top=(1-p.y)*r.height/2
   if(left<1||left>r.width-1||top<74||top>r.height-114)continue
   if(marks.some(([u,h])=>Math.abs(u-left)<105&&Math.abs(top-h)<27))continue
   const el=pins.children[marks.length]||pins.appendChild(document.createElement('span'))
   el.hidden=false;mark(el,label);el.className=style
   el.style.left=Math.max(5,Math.min(left-label.length*5,r.width-label.length*12-20))+'px'
   el.style.top=top+'px';marks.push([left,top])
  }
  for(let n=marks.length;n<pins.children.length;n++)pins.children[n].hidden=true
  if(now-last>110||last<0){update();last=now}
 }
 host.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {pv,pm,pa,pl}=b.dataset
  if(pm)return show(site,pm)
  if(pv)return choose(pv)
  if(pl){close();env.link(pl);return}
  if(pa){message=source.action(pa)||'';if(source.play!=null){play=source.play;source.play=null}}
  switch(b.id.slice(2)){
   case 'Fold':return fold(true)
   case 'Show':return fold(false)
   case 'Close':return close()
   case 'Play':play=!play;break
   case 'Rate':rate=rate===1?4:rate===4?12:rate===12?.5:1;break
   case 'Restart':return show(site,mode)
   case 'Next':play=false;source.next();break
  }
  update()
 })
 $('Stage').ondblclick=follow
 window.addEventListener('keydown',e=>{
  if(!open()){
   if(e.shiftKey&&e.code==='KeyY'&&!e.repeat&&available()){
    e.preventDefault();e.stopImmediatePropagation();show(site,'live')
   }
   return
  }
  e.stopImmediatePropagation()
  if(e.code==='Escape'){e.preventDefault();if(host.classList.contains('clean'))fold(false);else close()}
  if(e.code==='F2'){e.preventDefault();fold(!host.classList.contains('clean'))}
 },true)
 return {open,show,draw,advance(dt){
  if(open()&&mode!=='live'&&play&&source.tick(dt*rate)===false)play=false
 }}
}
