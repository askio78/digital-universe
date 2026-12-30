import {show,act,seek,nearest,fullView,frameAt} from './scene.js'
import {sites} from './sites.js'
import {solve,trips,faults,names} from './routes.js'
const $=id=>document.getElementById(id),N=NET.nodes,P=$('panel')
let tab='issues',selected=-1,plan=true,current=0,condition=true,filter='',start='room1',end='brHolo',fault='ok',kit=false,pick='end',search='',view=null
const num=n=>String(n+1).padStart(2,'0')
const btn=(a,t,c='')=>'<button '+(a==='play'?'id="play" ':'')+'data-action="'+a+'" class="'+c+'">'+t+'</button>'
const option=(v,t,a)=>'<option value="'+v+'" '+(String(v)===String(a)?'selected':'')+'>'+t+'</option>'
const label=(id)=>N[id]?.name||id
const group=id=>NET.groups[N[id]?.group]||N[id].plane
const live=id=>'<a href="https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.4/#walk/'+encodeURIComponent(id)+'" target="_blank" rel="noopener">在现役版预选此站 ↗</a>'
function header(t){
 tab=t
 document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab))
}
function list(){
 header('issues');selected=-1
 P.innerHTML='<div class="kicker">03　/　TRANSIT REVIEW</div><h2>全舰通行评审</h2><p class="desc">沿用现有通路。选择编号，查看建议改造处、复验条件与关联路线。</p>'+
 '<div class="stats"><div><strong>11</strong>通行分区</div><div><strong>136<em> +2</em></strong>常设 / 选装</div><div><strong>322</strong>路网分段</div></div>'+
 '<div class="subrow"><strong>评审点　'+sites.filter(s=>!filter||s.tag===filter).length+' / 12</strong><select id="filter" aria-label="筛选评审点">'+['','共因','净空','分流','联锁'].map(x=>option(x,x||'全部类别',filter)).join('')+'</select></div>'+
 sites.map((s,i)=>filter&&s.tag!==filter?'':'<button class="item" data-site="'+i+'"><span class="num">'+s.n+'</span><span><strong>'+s.name+'</strong><small>'+s.zone+'</small></span><span class="flag '+s.tag+'">'+s.tag+'</span><span class="arr">›</span></button>').join('')+
 '<div class="stamptext">建议 03A 先核实体与联锁，再按区分批改造。共因指多条通路会被同一故障同时切断。编号用于定位，未判定全部需要拆改。</div>'
 P.scrollTop=0;show({filter})
}
function detail(i,switching=false){
 header('issues');selected=i;const s=sites[i]
 const state=switching?P.scrollTop:0
 P.innerHTML='<div class="back">'+btn('all','‹ 全部评审点','ret')+'<div>'+btn('prev','‹')+'　'+s.n+' / 12　'+btn('next','›')+'</div></div>'+
 '<div class="kicker">'+s.zone+'</div><div class="subrow"><h2>'+s.name+'</h2><span class="flag '+s.tag+'">'+s.tag+'</span></div>'+
 '<div class="row">'+btn('existing','现有通路',!plan?'on':'')+btn('proposal','建议布置',plan?'on':'')+'</div><div class="metric">'+s.metric+'</div>'+
 '<p>'+s.now+'</p>'+(plan?'<h3>建议改造</h3><p>'+s.plan+'</p>':'')+
 (i===6?'<div class="card"><h3>收把与过闸　/　单位 m</h3><p>直行总宽 0.81，直行余宽 0.55。回转直径余量约 117 mm。仅核平面外包络。</p><div class="row">'+btn('tight','放大回转净空')+btn('fit','两井全貌')+'</div></div>':'')+
 '<h3>通过条件</h3><p>'+s.check+'</p><div class="row">'+btn('try','推演 · '+trips[s.trip][3]+' ›','primary')+'</div>'+
 (i===0?'<div class="row">'+btn('port','P 接应')+btn('star','S 接应')+'</div>':i===6?'<div class="row">'+btn('jam','原门与共桥双断')+'</div>':'')+
 '<div class="bar"><b>现场定位</b><div class="row">'+s.marks.map(([id,n])=>'<button data-zoom="'+id+'">'+n+'</button>').join('')+'</div></div><div class="stamptext">橙框表示优先核验位置，未划定施工边界。'+(i===6?'放大后金圈为回转扫掠，红框为窄闸。':'')+'点“◎”恢复现场全景。</div>'
 P.scrollTop=state;show({site:s,plan},!switching)
}
function routeInfo(from,to,f,sp,title){
 const q=solve(NET,from,to,f,kit&&tab==='custom',sp),base=solve(NET,from,to,'ok',kit&&tab==='custom',sp)
 const alternate=!q.pass&&f==='g01'&&N[from].plane==='hades'?solve(NET,from,'shelter',f):null
 const selectedRoute=q.pass?q:alternate
 const locked=!q.pass&&!base.pass
 const delta=q.m-base.m
 let txt=q.pass?(from===to?'起终点相同':f==='ok'?'图上连通':Math.abs(delta)>.05?'改道 '+(delta>0?'+':'')+delta.toFixed(1)+' m':'原路可用'):locked?'需启用选装位':alternate?'主轴不可达，去避难位':'通路受限'
 if(q.pass&&sp==='pod')txt='单人接应 · 待人工清点'
 if(q.pass&&sp==='eva')txt='舱外示意 · 非步行'
 view={q,base,alternate,from,to,txt:faults[f]+'　·　'+txt,name:title,kit:kit&&tab==='custom'}
 show(view)
 let h='<div class="card"><div class="rhead"><strong>'+(q.pass?q.m.toFixed(2)+' m':'不可达')+'</strong><span class="flag '+(q.pass?'good':'cut')+'">'+txt+'</span></div>'
 if(f!=='ok'&&base.pass&&sp!=='pod')h+='<p>正常参考 '+base.m.toFixed(2)+' m　·　'+faults[f]+'</p>'
 if(!q.pass){
  h+='<p>'+(locked?'KB1、KB2 属于选装检修点，请先切换配装。':alternate?'到避难位 '+alternate.m.toFixed(1)+' m。仅计避难，未完成撤出。':f==='x100'?'两梯共用 X100。到侧室后需独立申请接应。':'停止放行，留在安全侧，等待条件恢复。')+'</p>'
 }
 if(selectedRoute?.legs.length){
  h+='<input id="seek" type="range" aria-label="路线进度" min="0" max="1000" value="0"><div class="subrow">'+btn('play','播放路线','primary')+'<span id="progress">0.0 m</span>'+btn('fit','适配路线','mini')+'</div>'
 }
 h+='</div>'
 if(selectedRoute?.pass){
  const r=selectedRoute,info=[['起点',label(from)]]
  for(const e of r.legs){
   if(e.k!=='walk')info.push([names[e.k],e.k==='pod'?e.to.slice(2)+' m 接收端':e.k==='eva'?'P01 → S01':(e.k==='ring'?'R0'+(N[e.from].p[0]===201?1:2):'X'+N[e.from].p[0])+' · '+e.m.toFixed(1)+' m'])
   else if(e.to!==to&&e.to!=='shelter'&&(N[e.to].name||['cb','ax321.45','ax100','ax316','ax387','ax313'].includes(e.to)))info.push(['途经',e.to==='cb'?'X321.45 收把位':N[e.to].name||'X'+N[e.to].p[0]])
  }
  info.push([alternate?'待援':'终点',label(alternate?'shelter':to)])
  h+='<h3>主要途经点　<span class="muted">'+r.legs.length+' 段</span></h3>'+info.map(([a,b])=>'<div class="step"><em>'+a+'</em>'+b+'</div>').join('')+
  '<details><summary class="small">逐段核对编号与长度</summary>'+r.legs.map(e=>'<div class="small">'+e.from+' → '+e.to+' · '+e.m.toFixed(2)+' m</div>').join('')+'</details>'
 }
 return h+'<div class="stamptext">按现役寻路代价选路，环廊按弧长，其他段按三维折线估算。只验证路网，未计排队、门机、供气与运载资格。'+(sp==='pod'?'接应轨道不作普通步行捷径。':'')+'</div>'
}
function trip(i=current,change=true){
 if(change)condition=true
 current=i;header('trips')
 const [a,b,f,t,p,sp]=trips[i],faultHere=condition?f:'ok'
 P.innerHTML='<div class="kicker">03　/　ROUTE STUDY</div><h2>路线与失效推演</h2><label class="field" for="trip">选取任务　·　'+trips.length+' 组</label><select class="wide" id="trip">'+trips.map((v,j)=>option(j,num(j)+'　'+v[3],i)).join('')+'</select>'+
 '<div class="row">'+(f==='ok'?'':btn('normal','正常',!condition?'on':'')+btn('testcase',faults[f],condition?'on':''))+'</div>'+
 '<p class="desc">'+p+'</p>'+routeInfo(a,b,faultHere,sp,t)+
 '<div class="row">'+btn('earlier','‹ 上一条')+btn('later','下一条 ›')+'</div>'+(selected>=0?'<div class="row">'+btn('return','返回评审点 '+num(selected))+'</div>':'')
 P.scrollTop=0
}
function selectSet(sel){
 return NET.groups.map((g,i)=>'<optgroup label="'+g+'">'+NET.places.filter(id=>N[id].group===i).map(id=>option(id,id+'　'+label(id)+(id.startsWith('KB')?' [选装]':''),sel)).join('')+'</optgroup>').join('')
}
function custom(scroll=false){
 const y=scroll?P.scrollTop:0
 header('custom')
 P.innerHTML='<div class="kicker">03　/　STATION INDEX</div><div class="subrow"><h2>自选起终点</h2>'+btn('swap','交换 ⇅','mini')+'</div>'+
 '<label class="field" for="start">从</label><select id="start" class="wide">'+selectSet(start)+'</select>'+
 '<label class="field" for="end">到</label><select id="end" class="wide">'+selectSet(end)+'</select>'+
 '<div class="row">'+btn('pickStart','点图选起点',pick==='start'?'on':'')+btn('pickEnd','点图选终点',pick==='end'?'on':'')+'</div>'+
 '<input type="search" autocomplete="off" class="bar" id="search" placeholder="搜编号或站名，选为'+(pick==='end'?'终点':'起点')+'" aria-label="搜索站点"><div id="matches"></div>'+
 '<div class="row"><label class="muted"><input id="kit" type="checkbox" '+(kit?'checked':'')+'> 纳入 KB1 / KB2 两处选装位</label></div>'+
 '<label class="field" for="fault">当前假设</label><select id="fault" class="wide">'+Object.entries(faults).map(([k,t])=>option(k,t,fault)).join('')+'</select>'+
 routeInfo(start,end,fault,'','自选路线')+'<h3>'+label(end)+'</h3><p class="muted">'+group(end)+' · '+N[end].tip+'</p><div class="small">仅查普通通路。换舷及接应舱在专项推演内选取。'+(end.startsWith('KB')?'':live(end))+'</div>'
 P.scrollTop=y
}
function choose(id){
 if(pick==='start'){start=id;pick='end'}else end=id
 custom()
}
function searchFor(str){
 const lower=str.toLowerCase().trim()
 const hits=NET.places.filter(id=>(id+' '+label(id)+' '+group(id)).toLowerCase().includes(lower))
 $('matches').innerHTML=!lower?'':hits.length?hits.slice(0,12).map(id=>'<button class="item" style="grid-template-columns:1fr auto" data-choose="'+id+'"><strong>'+label(id)+'</strong><small>'+id+'</small></button>').join(''):'<p class="muted">未找到对应站点</p>'
}
function process(k){
 switch(k){
 case 'about':$('info').showModal();return
 case 'close':$('info').close();return
 case 'full':if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>act('bare'));else act('bare');return
 case 'all':return list()
 case 'prev':return detail((selected+sites.length-1)%sites.length)
 case 'next':return detail((selected+1)%sites.length)
 case 'existing':case 'proposal':plan=k==='proposal';return detail(selected,true)
 case 'try':return trip(sites[selected].trip)
 case 'port':return trip(2)
 case 'star':return trip(3)
 case 'jam':return trip(6)
 case 'earlier':return trip((current+trips.length-1)%trips.length)
 case 'later':return trip((current+1)%trips.length)
 case 'normal':case 'testcase':condition=k==='testcase';return trip(current,false)
 case 'return':return detail(selected)
 case 'swap':{const a=start;start=end;end=a;return custom()}
 case 'pickStart':case 'pickEnd':pick=k==='pickStart'?'start':'end';return custom(true)
 default:act(k)
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.site!=null){document.body.classList.remove('bare');plan=true;detail(+d.site)}
 if(d.tab==='issues')list()
 if(d.tab==='trips')trip(current)
 if(d.tab==='custom')custom()
 if(d.action)process(d.action)
 if(d.camera)fullView(d.camera)
 if(d.zoom)frameAt(N[d.zoom].p,15)
 if(d.choose)choose(d.choose)
})
document.addEventListener('change',e=>{
 const {id,value,checked}=e.target
 if(id==='filter'){filter=value;list()}
 if(id==='trip')trip(+value)
 if(id==='start'){start=value;custom(true)}
 if(id==='end'){end=value;custom(true)}
 if(id==='fault'){fault=value;custom(true)}
 if(id==='kit'){kit=checked;custom(true)}
})
document.addEventListener('input',e=>{
 if(e.target.id==='search')searchFor(e.target.value)
 if(e.target.id==='seek')seek(e.target.value/1000)
})
let down
$('world').addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]})
$('world').addEventListener('pointerup',e=>{
 if(tab!=='custom'||!down||e.button!==0||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return
 const id=nearest(e.clientX,e.clientY);if(id)choose(id)
})
document.addEventListener('keydown',e=>{
 if($('info').open||['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName))return
 if(e.code==='KeyR')fullView()
 if(e.code==='KeyF')act('fit')
 if(e.code==='Space'&&$('play')&&e.target.tagName!=='BUTTON'){e.preventDefault();act('play')}
 if(e.code==='Escape'){document.body.classList.remove('bare');list()}
})
function open(){
 const [m,num]=location.hash.slice(1).split('/'),n=Number(num)-1
 if(m==='site'&&sites[n])detail(n)
 else if(m==='route'&&trips[n])trip(n)
 else if(m==='custom')custom()
 else list()
}
window.addEventListener('hashchange',open);open()
