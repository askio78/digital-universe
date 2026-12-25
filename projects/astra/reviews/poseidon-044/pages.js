import D from './clearances.json'
import {walks,states,stroke} from './plan.js'
export const pages=[
 ['branch','封帽支段'],['line','主线分层'],['station','双端设备'],['neck','短颈剖视'],
 ['walk','通行退路'],['crew','船员空间'],['safety','故障推演'],['ship','全舰定位']
]
const $=id=>document.getElementById(id)
const m=v=>v.toFixed(2)+' m'
export function guide(state,change,go){
 const {id,rise,position,shot,routeMode,cap}=state
 const a=D.arch[rise],c=D.rows,ix=pages.findIndex(p=>p[0]===id)
 const controls=$('controls'), stats=$('stats'),choice=$('choice')
 function el(tag,p,text='',cls=''){
  const o=document.createElement(tag);p.append(o);o.textContent=text;o.className=cls;return o
 }
 function pick(title,key,arr,p=controls){
  const holder=title?el('fieldset',p):p
  if(title)el('legend',holder,title)
  const row=el('div',holder,'','row')
  for(const [v,n] of arr){
   const b=el('button',row)
   b.dataset.pick=key;b.dataset.val=v
   b.textContent=n
   b.setAttribute('aria-pressed',String(v===state[key]))
   b.onclick=()=>change(key,v)
  }
 }
 function toggle(title,key){
  const btn=el('button',controls,title,'option')
  el('i',btn,'','switch');btn.dataset.pick=key
  btn.setAttribute('aria-pressed',String(state[key]));btn.onclick=()=>change(key,!state[key])
 }
 const row=(name,result,cls='')=>{
  const r=el('div',stats,'','stats');el('span',r,name);el('b',r,result,cls||(/ m$/.test(result)?'m':''))
 }
 function head(title,status,text,note='',warning=false){
  $('topic').textContent=title;$('brief').textContent=text
  $('status').textContent=status
  $('status').style.color=warning?'var(--gold)':'var(--mint)'
  $('note').className=warning?'warn':'';$('note').textContent=note
 }
 stats.replaceChildren();controls.replaceChildren();choice.replaceChildren()
 $('shotname').textContent=pages[ix][1];$('shotno').textContent='0'+(ix+1)+' / 08'
 $('serial').textContent=['X02  /  DRY','M02 → LC-01','P1  /  V1–V2','L03  /  K1','G01  /  HX','R01  /  CREW','4 kg  /  DEMO','680 m  /  01'][ix]
 $('prev').onclick=()=>go(pages[(ix+7)%8][0])
 $('next').textContent=(ix===7?'返回':'下一视图')+' · '+pages[(ix+1)%8][1]+'　→'
 $('next').onclick=()=>go(pages[(ix+1)%8][0])
 for(const b of $('views').children)b.setAttribute('aria-current',String(b.dataset.id===id))
 const height=()=>pick('母港弧底上抬', 'rise', [18,24,30].map(v=>[v,v+' m']))
 if(id==='branch'){
  if(cap==='branch')head('X02 保持封帽','设计评审　/　未通液','从主线 T 点向舰腹下引 3.4 米，再向右舷延伸 18.4 米。保留哈迪斯舱壁封帽，本期只留位置。','建议保留可见断口。既有 HAD-01 继续接收已由 LC-01 签收的密封箱。')
  if(cap==='root')head('支根断开','局部放大　/　干式隔离','主线弯头下方拟设可锁盲板，和预留管端之间保留物理断口。主线试压时，X02 不承压。','图中断口为布置意图。盲板、夹具和验压边界待定，不能按此图启用支路。')
  if(cap==='face')head('舱壁封帽不动','右舷接口　/　保留','沿用 HAD-01 的紫色封帽和清洁侧交班空间。仅在舱外对位，避免穿入值班区。','保留接收用双井、原箱轨及廊下通道。远期接通液体前另审介质兼容和双端隔离。')
  pick('','cap',[['branch','支段全貌'],['root','支根断口'],['face','舱壁封帽']],choice)
  row('预留中心线','21.80 m');row('支段至 B1',m(c.branch.B1));row('支段至人员井廊',m(c.branch.people))
  if(cap==='branch'){
   toggle('标出预留中心线','showCap');toggle('叠加 HX-B 人员路线','branchPath')
  }else if(cap==='face'){row('封帽中心 X / Y / Z','322.5 / −10.3 / −42')}
  else row('主线支点 X / Y / Z','322.5 / −6.9 / −23.6')
 }else if(id==='line'){
  head('两线独立，同批互斥','固定段　/　未施工','橙线沿用原九段折线。只考虑成分已知、可泵送的浓液。粉线保留 B1 四座、原吊具和独立签收。','未试压前沿用密封箱。管输不得中途截箱或重复入账，滤芯、高固含物与异常样本不进试验管。')
  row('M02 → LC-01',m(D.lengths.pilot));row('现役 B1',D.lengths.points+' m')
  row('拟装外包至 B1 最小值',c.fit.B1.toFixed(3)+' m')
  toggle('显示 B1 和 HAD-01 箱轨','track');toggle('加亮主线与封帽预留','trace')
  toggle('叠加人员通路','crewLine');toggle('通道与舱体范围','guide')
  toggle('剖切现役结构','back');toggle('1.30 m 检修参考宽度','spaceClaim')
 }else if(id==='station'){
  const old=shot==='receive'&&state.compare
  if(shot==='feed')head('M02 可拆泵组','发送端　/　下抽设计','沿用首阀位置。拟设隔离、止回、闭式取样和冲洗接口。现场操作设在工具水站一侧。','隔离、泄压、排残并封堵后才能下抽。机械导轨与夹具行程仍需校核。')
  if(shot==='receive')head(old?'原宽架占位':'LC-01 紧凑接收盒','接收端　/　方案比较',old?'旧管网在入口中心预留 2.20 米宽的设备，邻近 B1 侧壁。切换紧凑盒，比较同一视角下的间距。':'固定入口不动。接收盒向舰尾偏置 1.24 米，向舰腹抽换。拟借用密封窗侧操作位，不占四个箱座。','接收盒抽换面距废水预留约 0.31 米。全段到再生水出口预留最近约 0.695 米。限设备，分时检修，未来加装另验。',old)
  if(shot==='sleeve')head('M02 穿舱位置','局部剖视　/　待详设','原线首段从工具水站下引，穿过现役舱面。标出的套管是拟开孔位置，需重新核对舱底结构和密封。','只在舱内安全侧操作。窄隙不作人行或抽换口。确认支承、封堵和检漏后才能进入试压。',true)
  pick('','shot',[['feed','发送端'],['receive','接收端'],['sleeve','穿舱处']],choice)
  if(shot==='sleeve'){
   row('舱下横段至舱面',m(c.free.G01),'warn');row('至 W06 占位',m(D.reserved['W06 维修回运']));row('至 O2 巡检范围',m(D.protected.O2))
  }else{
   if(shot==='feed'){
    row('外包长 × 高 × 宽','4.18 × 1.32 × 1.16 m');row('拟下抽行程',m(stroke.feed));row('含抽换至 B1',m(c.feed.B1))
   }else{
    row('原宽架至 B1',m(c.old.B1),'warn');row('紧凑盒含抽换至 B1',m(c.receiver.B1));row('接收盒 / 阀下抽','1.80 / 1.40 m')
    toggle('对照原宽架','compare');toggle('其他介质占位','spare')
   }
   if(!old)pick('检修示意','position',[['in','就位'],['range','抽换范围'],['out','抽出']])
  }
 }else if(id==='neck'){
  head('短颈只通过管线','母港 C　/　局部剖视','从 L03 与后承力架之间通过。保留双侧承力、加强筋、原箱轨和检修层。拟用分段拆卸和工具检修。','两侧均低于 2 米检修参考值。窄距内不设阀组、不设人行道。施工前需复核管夹、工具和热变形。',true)
  pick('','angle',[['angle','斜视'],['aft','沿横向看']],choice)
  row('至母港结构',m(a.neck),'warn');row('至 L03 预留体',m(c.neck.L03),'warn')
  row('短颈段至 B1',m(c.neck.B1))
  height();toggle('1.30 m 检修参考宽度','spaceClaim')
 }else if(id==='walk'){
  const duty=['inspect','return'].includes(routeMode)
  head(duty?'同一人往返核收':'双井与共同退路','现役路网　/　关闭传送',
   duty?'从工具水站经 G01、主轴到 LC-01，再由楼梯折返到 B1 密封窗。拟在窗侧复核管输，无需进入密封间。':'从 G01 中段经 HX-A 或 HX-B 下行至清洁侧。可在交班位检查封帽状态，人员不沿管道通行。',
   duty?'路线按现役路网计算，未增加通道。施工后须实走往返并核对离岗进度。':'两井共用 G01。整段隔离时转至 HX-S 待援，不能把双井当成两条独立逃生通道。',!duty)
  pick('','routeMode',[['inspect','到窗'],['return','返回'],['primary','主井'],['alternate','备用井']],choice)
  row('起点',duty?routeMode==='inspect'?'M02 工具水站':'LC-01 密封窗':'G01 中段')
  row('终点',duty?routeMode==='inspect'?'LC-01 密封窗':'M02 工具水站':'HAD-01 交班位')
  row('路网计程',m(walks[routeMode].cost))
  if(!duty)row('交班位 → HX-S',m(walks.wait.cost))
  toggle('叠加两线与封帽支段','showDry')
 }else if(id==='crew'){
  const jobs=state.space==='work'
  head(jobs?'保留清洁侧岗位':'前环生活区预留',jobs?'工作与退路　/　HAD-01':'环向展开　/　R01',
   jobs?'复用现役双岗。封帽一侧保留换装、交班、工具位和横向通道。设备拆装不借用候梯或避难空间。':'A01 八间样舱保留。另列 A02、餐休、卫浴和洗衣预留，和工业管线分区。图中位置沿环向展开。',
   jobs?'不在隔离侧设置休息或住宿区。四人待援是设计负荷，多人交错和搬运仍待实测。':'V0.48.0 计划加入 12 名船员，男女各 6 名，舰长另计。A02 与公共设施尚未定址，本期不增加床位或船员。')
  pick('','space',[['work','工作区'],['home','生活区']],choice)
  if(jobs){row('岗位 × 2','各 2.4 × 2.2 m');row('交班与换装','4 × 3 m');row('横向通行带','2.40 m');row('原抽换区','2.6 × 2.8 m')}
  else{row('A01 现有样舱','8 间');row('A02 预留','8 床');row('通道参考','3.60 m')}
 }else if(id==='safety'){
  const [,name,brief,kg]=states[state.phase]
  head(name,'静态推演　/　无真实库存',brief,'以下为同一 4 kg 假设批次的不同情景。浓液单列，冲洗介质与样品另计。未试压、未接入能源或库存。',true)
  const opts=states.map(([n],i)=>[i,n])
  pick('','phase',opts.slice(0,4),choice);pick('','phase',opts.slice(4),choice)
  const bar=el('div',stats,'','balance')
  const paints=['#acc9df',hotTint,'#63e2f7','#c59afa','#77e7bd']
  for(const [i,label] of ['源端锁定','管内','待签收','余液回收','已签收'].entries()){
   const q=el('span',bar)
   q.style.width=kg[i]*25+'%';q.style.background=paints[i]
   row(label,kg[i].toFixed(1)+' kg')
   stats.lastChild.lastChild.style.color=paints[i]
  }
  row('浓液合计',kg.reduce((x,y)=>x+y,0).toFixed(1)+' kg')
  toggle('叠加保留的 B1 箱轨','track')
 }else{
  const whole=state.view==='ship'
  head(whole?'从住舱与气闸到岗':'置于现役母舰核对','全舰坐标　/　现役基线',
   whole?'保留前环住舱和双舷出入口。选择起点，查看前往 M02 的实体路网。前环按零相位显示。':'保留上置双舷机库 B、中空弧形母港 C 和 X02 下挂预留。中央 01 居中，两侧舰水平，弧底高度可改。',
   '亮线在此视图中穿透显示。净距按三维静态包络复算。三舰各 46 米冷移与机库直出段只检查空间。')
  pick('','view',[['mid','中段'],['aft','舰尾'],['ship','整舰']],choice)
  if(whole){
   pick('到岗路线','voyage',[['home','A01'],['air','P01'],['off','隐藏']])
   row('母舰长度','680 m');row('至双环预留体',m(D.protected.rings))
  }else{
   row('至三舰冷移范围',m(a.cold));row('至 16 条直出段',m(D.protected.lanes))
   row('至 X02 下挂预留',m(D.protected.addition))
   height();toggle('三舰冷移预留','cold');toggle('X02 下挂扩容','expand')
  }
 }
}
const hotTint='#ffb466'
export function metrics(){
 const c=D.rows
 const box=$('metrics')
 box.innerHTML='<table><thead><tr><th>外包至 B1</th><th>净距</th></tr></thead><tbody>'+
 [['原宽架',c.old],['紧凑接收盒含抽换',c.receiver],['发送端含抽换',c.feed],['X02 单独预留段',c.branch],['试验管、接口及抽换合计最近',c.fit]].map(([k,v])=>'<tr><td>'+k+'</td><td>'+v.B1.toFixed(3)+' m</td></tr>').join('')+'</tbody></table>'
}
