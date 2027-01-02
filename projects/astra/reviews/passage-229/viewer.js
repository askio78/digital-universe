import {stage} from './graphics.js'
import {duration,sample} from './motion.js'
import {trips,faults} from '../transit-219/routes.js'
import {sites} from '../transit-219/sites.js'
import {atlasFrame,routeFrame,jointFrame,mission,pad,href} from './network.js'
import {names,batches,policy,cases,order,zones,constraints,jobs,keys} from './program.js'
const $=id=>document.getElementById(id)
const {data,checks,blob}=JSON.parse($('source').textContent)
$('source').remove()
let near=false,gfx,view='map',id=4,k='in',i=0,fail=false,playing=false,rate=1,show=true,t=0,total=40,dirty=true,reset=true,frame,last=0
const opt={bad:false,rise:24}
let state={blocked:[],owner:-1,aboard:false,ack:false}
const go=(path,title,c='',attr='')=>'<button class="'+c+'" data-go="'+path+'" '+attr+'>'+title+'</button>'
const row=(path,num,title,hint='',on=false)=>go(path,'<em>'+pad(num)+'</em><span>'+title+'</span><small>'+hint+'</small>','row'+(on?' on':''))
const title=(a,b,c='')=>'<div class="kicker">'+a+'</div><h1>'+b+'</h1>'+(c?'<p class="muted">'+c+'</p>':'')
const note=(a,b,c='')=>'<div class="callout '+c+'"><b>'+a+'</b><p>'+b+'</p></div>'
const header=a=>'<h2>'+a+'</h2>'
const dir=n=>batches.findIndex(b=>b[1].includes(pad(n)))+1
function overview(){
 return title('PHASE 03　 /　 V0.52.3','全舰实体通行工程','12 处接口　·　8 处待确认　·　4 处已实装')+
 header('待建区域　/　按施工批次')+'<div class="list">'+order.map(n=>row(href(n),n,names[n],'B0'+dir(n))).join('')+'</div>'+
 header('现役接口　/　查看绕行与中断')+'<div class="grid">'+[5,6,7,8].map(n=>row(href(n),n,names[n])).join('')+'</div>'+
 note('先看 04 号前环','选数字定位现场。金线是当前任务，蓝色编号为实装接口。各段按比例示意，亮点不表示调度授权。')+
 '<div class="rule"></div>'+go('site/04/bed','查看 710 mm 床位偏差　›','primary stretch')
}
function panel(){
 const current=sites[id-1],modes=cases[id]
 let s='<select aria-label="工程区域" id="select">'+order.map(n=>'<option value="'+n+'" '+(id===n?'selected':'')+'>'+pad(n)+'　'+names[n]+'</option>').join('')+'</select><div class="rule"></div>'+
 title('BATCH 0'+dir(id)+'　 /　 '+zones[id],current.name)+
 '<div class="options">'+modes.map(([m,b])=>go('site/'+pad(id)+'/'+m,b,k===m?'on':'')).join('')+'</div>'
 if([2,9,10,12].includes(id))s+='<button id="near" class="stretch outline '+(near?'on':'')+'" style="margin-top:8px">'+(near?'返回区域全景':'跟随人员或载具　＋')+'</button>'
 if(id===4){
  if(['back','room'].includes(k))s+=header('末段停位对照')+'<div class="options"><button data-compare="0" class="'+(!opt.bad?'on':'')+'">左移 160 mm</button><button data-compare="1" class="'+(opt.bad?'on':'')+'">原中线干涉</button></div>'
  s+=['room','back'].includes(k)?note('原线侵入 75 mm','床架纵向交叠 195 mm。左移后距床架 85 mm，门框侧余 180 mm。红框为原终点，黄框为候选停位。','yellow'):['gate','air','pin','fit'].includes(k)?note('净门 1.60 m · 侧握超宽 600 mm','只允许前后端握。缓冲段 4.40 m，居中前后各余 400 mm，仍须复核门扇与停车误差。','red'):note('床位横向偏差 710 mm','通行轴 3.65 m，实装中心 4.36 m。保留原床，末段横移。靠柜侧仅余 10 mm，正式施工前必须消除风险。','yellow')
 }else if(id===10)s+=header('弧底上抬 · 轨迹对照')+'<div class="options tiny">'+[18,24,30].map(v=>'<button data-rise="'+v+'" class="'+(v===opt.rise?'on':'')+'">'+v+' m</button>').join('')+'</div>'
 else if(id===3)s+=note('舱外半径差 80 mm','仅比较外门参考点与外形包络。尚未扣除服装、姿态和摆动，禁作安全结论。','yellow')
 else if(id===1)s+=note('单列门净宽 1.06 m','双人并排的假设保护范围需先拦截。门槛未清场不得复闭。','red')
 s+=header('通行条件')+'<p>'+constraints[id]+'</p>'+header('施工前核验')+'<p>'+current.check+'</p><div class="rule"></div>'+
 '<div class="grid">'+go('route/'+(current.trip+1)+'/fault','查看关联路线','outline')+go('site/'+pad(order[(order.indexOf(id)+1)%8]),'下一处　→','outline')+'</div>'+
 '<div class="details">局部剖切与展开示意。动态速度按演示编排，未完成实舰制动和全程碰撞验收。</div>'
 return s
}
function routes(){
 const [a,b,key,name]=trips[i],r=mission(data,i,fail)
 const s=title('ROUTE　 /　 '+pad(i+1)+' OF 17',name,data.nodes[a].name+' → '+data.nodes[b].name)
 const opts=key==='ok'?'<p class="details">该组核对正常路径。故障见关联现场。</p>':'<div class="options" style="margin-top:12px">'+go('route/'+(i+1),'正常对照',!fail?'on':'')+go('route/'+(i+1)+'/fault',faults[key],fail?'on':'')+'</div>'
 const l=r.pass?r.ids.filter((x,j)=>!j||j===r.ids.length-1||r.legs[j-1].k!==r.legs[j]?.k).join(' → '):'原目标不可达。紫线仅为原路参考，红线为被禁用的路段。'
 return s+opts+'<p class="details">'+l+'</p>'+go('site/'+pad([1,1,2,2,12,4,4,4,4,4,3,3,11,9,10,12,4][i]),'转至关联现场　↗','outline stretch')+
 header('原总图任务　/　17 组')+'<div class="list route-list">'+trips.map((m,n)=>row('route/'+(n+1)+(m[2]!=='ok'?'/fault':''),n+1,m[3],m[2]!=='ok'?'故障':'原路',i===n)).join('')+'</div>'
}
function joint(){
 const j=jobs[i]
 let s=title('INTERLOCK  /  09','跨区联锁试派','独立推演，不写入现役任务、库存或航次。')+
 header('申请任务')+'<select id="task" aria-label="申请任务">'+jobs.map((z,n)=>'<option value="'+n+'" '+(n===i?'selected':'')+'>'+z[1]+'　'+z[2]+'</option>').join('')+'</select>'+
 '<p class="details">占用　'+j[6].join(' · ')+'</p>'+
 header('试验条件')+'<div class="options"><button data-flight="0" class="'+(!state.aboard?'on':'')+'">发车前试派</button><button data-flight="1" class="'+(state.aboard?'on':'')+'">在途故障</button></div>'
 if(!state.aboard)s+=header('已有工单')+'<select id="owner" aria-label="已有工单"><option value="-1">无占用</option>'+jobs.map((z,n)=>'<option value="'+n+'" '+(state.owner===n?'selected':'')+'>'+z[1]+'　'+z[2]+'</option>').join('')+'</select>'
 s+=header('叠加故障　/　可多选')+'<div class="options">'+j[5].map(r=>'<button data-block="'+r+'" class="'+(state.blocked.includes(r)?'red on':'')+'">'+keys[r]+'</button>').join('')+'</div><div class="rule"></div>'+
 '<div class="options"><button id="undo">解除故障</button><button id="ack" '+(state.aboard&&!state.blocked.length&&!state.ack?'':'disabled')+'>人工复核</button></div>'+
 note('恢复顺序','在途例固定在 47% 处模拟制动。排障后保持占用，人工确认接应后再续行。切换任务会重置试验。')+
 '<details class="details"><summary>现役实测 '+checks.linked.length+' 项与拟议规则</summary><ol>'+checks.linked.map(x=>'<li>'+x+'</li>').join('')+'</ol>以上在原模块复测。试派矩阵为方案规则，其他工单与放行均属模拟。</details>'
 return s
}
function plan(){
 $('plan').innerHTML=title('OLYMPUS  /  ENGINEERING PLAN　 2.29','八处工程，六批实施','现役 V0.52.3　·　施工档案 2.28　·　二级方案待舰长确认')+
 '<p class="note">以一份方案协调，按六批独立验收和回退，最终统一交付。跨区安全联锁等条件一经触发，当批立即全检。无论中途检查多少次，最终候选仍须完整验收。</p>'+
 '<section>'+batches.map(([name,ids,work,test],n)=>'<div><span class="kicker">BATCH '+pad(n+1)+'　 /　 '+ids+'</span><h2>'+name+'</h2><p>'+work+'</p><div class="rule"></div><p>'+test+'</p>'+ids.split(' / ').map(a=>go('site/'+a,a+' 现场　↗','outline')).join(' ')+'</div>').join('')+'</section>'+
 '<h3>增量验收、备份与回退</h3><section>'+policy.map(([a,b])=>'<div><h2>'+a+'</h2><p>'+b+'</p></div>').join('')+'</section><h3>读图边界</h3><p class="note">蓝色编号为实装接口。红色表示干涉或故障闭锁，黄色为临界或待复核，青色表示本段演示条件满足。净距小于 100 mm 的已测位置加黄提示，该提示不替代原安全标准。未测位置没有净空结论。模型壳体只供定位，现场尺寸另取原始构件和通行定义。路线时长经压缩。现役实测 '+checks.linked.length+' 项，方案冲突检查 '+checks.conflicts+' 项，推演采样 '+checks.frames+' 帧。首批应先解决床侧 10 mm 余量和返舱停位。</p>'
}
function paintSide(){
 const y=$('side').scrollTop
 $('side').innerHTML=({map:overview,site:panel,route:routes,joint})[view]()
 $('side').scrollTop=y
}
function calculate(){
 if(view==='site'){
  const f=sample(id,k,t,data,opt);f.rise=opt.rise
  if(near&&[2,9,10,12].includes(id)&&f.actors.length){const a=f.actors.find(q=>q.kind==='pod'&&q.n===1)||f.actors[0];f.aim=a.p.map((v,i)=>v+(i===1?.83:0));f.span=id===10?21:10;f.eye=[.4,.86,1]}
  if(f.ring){
   const q=f.actors[0].p,a=-f.ring.angle
   f.path([[201,0,0],[201,100*Math.sin(a),100*Math.cos(a)]],f.level==='red'?'red':'teal',.96)
   f.label('同步车　'+f.ring.offset.toFixed(1)+' m',q,f.level)
  }
  return f
 }
 if(view==='map')return atlasFrame(t,data)
 if(view==='route')return routeFrame(t,data,i,fail)
 return jointFrame(t,data,i,state)
}
function render(){
 if(!gfx||view==='plan')return
 dirty=false;frame=calculate();gfx.draw(frame,reset,show);reset=false
 const f=frame
 $('phase').textContent=f.title;$('explain').textContent=f.note
 $('gauge').textContent=f.gauge;$('gauge').className=f.level
 $('time').value=t;$('time').style.setProperty('--pt',t/total*100+'%')
 $('clock').textContent=t.toFixed(1)+' / '+total+' s'
 $('play').textContent=playing?'暂停':t>=total?'重播':'播放'
 const ch=f.markers.findLastIndex(([a])=>t>=a)
 for(const [n,b]of Array.from($('chapters').children).entries()){
  if(n===ch&&!b.classList.contains('on'))$('chapters').scrollLeft=b.offsetLeft-$('chapters').offsetLeft-30
  b.classList.toggle('on',n===ch)
 }
}
function configure(start=0,recenter=true,autoplay=!matchMedia('(prefers-reduced-motion: reduce)').matches){
 total=view==='map'?40:view==='site'?duration(id,k):18
 t=Math.max(0,Math.min(total,start));playing=autoplay;reset=recenter
 $('time').max=total
 $('scene').textContent=view==='map'?'全舰视图　/　680 m':view==='site'?pad(id)+'　'+names[id]+'　/　'+cases[id].find(x=>x[0]===k)[1]:view==='route'?'任务　/　'+pad(i+1):'试派　/　'+jobs[i][1]
 paintSide()
 const a=calculate()
 $('chapters').innerHTML=a.markers.map(([v,s])=>'<button data-t="'+v+'">'+s+'</button>').join('')
 $('ticks').innerHTML=a.markers.map(([v])=>'<i style="left:'+v/total*100+'%"></i>').join('')
 if((view==='joint'||view==='route')&&a.markers.length===1)playing=false
 render()
}
function navigate(path){
 const [mode,num,m]=path.split('/')
 near=false;const prev=id;view=['site','route','joint','plan'].includes(mode)?mode:'map'
 if(view==='site'){
  id=order.includes(+num)?+num:4
  k=cases[id].some(v=>v[0]===m)?m:'in'
  opt.bad=false;if(prev!==id)opt.rise=24
 }else if(view==='route'){i=trips[+num-1]?+num-1:0;fail=m==='fault'&&trips[i][2]!=='ok'}
 else if(view==='joint'){
  i=jobs[+num-1]?+num-1:0
  state={owner:m==='conflict'?1:-1,blocked:m==='loss'?[jobs[i][5].at(-1)]:[],aboard:m==='loss',ack:false}
 }
 $('plan').hidden=view!=='plan';$('app').hidden=view==='plan'
 for(const b of document.querySelectorAll('nav button'))b.classList.toggle('on',b.dataset.go===view)
 if(view==='plan'){playing=false;plan()}else{configure();$('side').scrollTop=0}
 window.scrollTo(0,0)
}
function jump(path){
 if(path==='site')path='site/'+pad(id)
 if(path==='joint')path='joint/1/conflict'
 if(location.hash==='#'+path)navigate(path)
 else location.hash=path
}
function seek(v){playing=false;t=Math.min(total,Math.max(0,+v));render()}
function toggle(){if(t>=total)t=0;playing=!playing;render()}
function click(e){
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.go)return jump(d.go)
 if(d.v){
  const s=gfx.controls(d.v)
  if(d.v==='shell')$('skin').textContent=({normal:'透视',xray:'隐壳',hide:'显壳'})[s]
  render();return
 }
 if(d.t!=null)return seek(d.t)
 if(d.compare!=null){opt.bad=d.compare==='1';configure(Math.max(t,k==='room'?12.5:60),false,false);return}
 if(d.rise){opt.rise=+d.rise;configure(t,false,playing);return}
 if(d.flight!=null){state.aboard=d.flight==='1';state.owner=-1;state.blocked=state.aboard?[jobs[i][5].at(-1)]:[];state.ack=false;configure(0,false);return}
 if(d.block){
  state.blocked=state.blocked.includes(d.block)?state.blocked.filter(a=>a!==d.block):[...state.blocked,d.block]
  state.ack=false;configure(0,false);return
 }
 switch(b.id){
  case 'near':near=!near;configure(t,true,playing);break
  case 'play':toggle();break
  case 'rewind':seek(0);break
  case 'speed':rate=({1:2,2:4,4:.5,.5:1})[rate];b.textContent=rate+'×';break
  case 'tags':show=!show;b.classList.toggle('on',!show);b.textContent=show?'标注':'无标';render();break
  case 'expand':document.body.classList.toggle('wide');dirty=true;break
  case 'ack':state.ack=true;configure(0,false,true);break
  case 'undo':state.blocked=[];state.ack=false;configure(0,false);break
 }
}
function loop(now){
 const d=last?Math.min(.24,(now-last)/1000):0
 if(playing&&view!=='plan'&&!document.hidden&&d>=.03){
  t+=d*rate
  if(t>=total){t=total;playing=false}
  dirty=true
 }
 if(!playing||d>=.03||!last)last=now
 if(dirty&&view!=='plan')render()
 requestAnimationFrame(loop)
}
async function init(){
 gfx=await stage($('ship'),blob,data,()=>{dirty=true})
 $('time').oninput=e=>seek(e.target.value)
 document.addEventListener('click',click)
 document.addEventListener('change',e=>{
  if(e.target.id==='select')jump('site/'+pad(e.target.value))
  if(e.target.id==='task')jump('joint/'+(+e.target.value+1))
  if(e.target.id==='owner'){state.owner=+e.target.value;configure(0,false)}
 })
 document.addEventListener('keydown',e=>{
  if(view==='plan'||['INPUT','BUTTON','SELECT'].includes(e.target.tagName))return
  if(e.code==='Space'){e.preventDefault();toggle()}
  if(e.key==='Escape'){document.body.classList.remove('wide');dirty=true}
 })
 addEventListener('hashchange',()=>navigate(location.hash.slice(1)))
 new ResizeObserver(()=>{dirty=true}).observe($('viewport'))
 navigate(location.hash.slice(1));$('loading').hidden=true;requestAnimationFrame(loop)
 window.review={navigate,seek,read:()=>({id,k,i,t,total,playing,view,title:frame?.title,level:frame?.level,gauge:frame?.gauge})}
}
init().catch(err=>{$('loading').textContent='三维页未完成装载，请使用开启 WebGL 2 的新版浏览器。 '+err.message;console.error(err)})
