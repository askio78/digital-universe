import D from './clearances.json'
import {sites} from './plan.js'
export const pages=[
 ['fit','安装位置'],['stern','舰尾正视'],['routes','通路分层'],['handover','交接细部'],
 ['work','接收工位'],['decks','分层扩容'],['habitat','生活预留'],['ship','全舰定位']
]
const $=id=>document.getElementById(id)
const m=v=>v.toFixed(2)+' m'
export function guide(state,change,go){
 const {id,site,extra,rise}=state, natural=id==='fit'||id==='stern', R=site==='R'
 const a=D.arch[rise],c=D.routes,ix=pages.findIndex(p=>p[0]===id)
 const controls=$('controls'), stats=$('stats'),choice=$('choice')
 const list=[['A','左舷'],['B','右舷'],['C','中挂'],['R','修订']]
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
   if(key==='site'){el('strong',b,v==='R'?'B 改':v);el('span',b,n)}
   else b.textContent=n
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
 $('serial').textContent=['X02 / SITE','X02 / AFT','FLOW / 01','LC-01 / B1','HAD-01','HAD-01—05','R01 / CREW','680 M / AXIS'][ix]
 $('prev').onclick=()=>go(pages[(ix+7)%8][0])
 $('next').textContent=(ix===7?'返回':'下一视图')+' · '+pages[(ix+1)%8][1]+'　→'
 $('next').onclick=()=>go(pages[(ix+1)%8][0])
 for(const b of $('views').children)b.setAttribute('aria-current',String(b.dataset.id===id))
 if(natural){
  const variant=sites[site]
  const notes={
   A:['左舷下叠','主体与左肩弧框相交。原 D01 已退役，左侧仍有 LC-01 物流设备。','建议排除。不能通过移动母港或拆除 B1 腾出位置。'],
   B:['右舷错层 · 原案','主体可以放下，旧货道和试验管却穿过母港短颈。原人员支路也需重做。','原 B 与 B 改同址。请切换至 B 改，对照支架与交接路线。'],
   C:['舰腹中挂','主体占用母港弧顶和接驳空间，也与部分 K1 后腹挂件冲突。','建议排除。保留中央 01、L03 和三艘子舰的冷移通道。'],
   R:['右舷错层 · B 改','保持原 B 中心，在右舷机库与 03 工程资源舰之间，用前后双桁架接龙骨。人员与密封箱分路。','推荐位置，尚未定址。首期只评审 HAD-01 接收分类，余下各层预留。']
  }[site]
  head(notes[0],R?'建议方案　/　待确认':site==='B'?'旧案　/　接线干涉':'旧案　/　主体干涉',notes[1],notes[2],!R)
  pick('','site',list,choice)
  row('中心 X / Y / Z',variant.at.map(x=>x<0?'−'+Math.abs(x):x).join(' / ')+' m')
  row('长 × 宽 × 高','40 × 36 × 22 m')
  const gap=site==='R'||site==='B'?(extra?a.add:a.B):0
  row(extra?'含扩容层至母港':'主体至母港',gap?m(gap):'相交 · 0 m',gap?'m':'warn')
  if(R)row(id==='stern'?'桁架至母港':'主体至右舷机库',m(id==='stern'?a.support:c.hull.HR))
  else row('旧连接件','需重做','warn')
  pick('母港弧底上抬','rise',[[18,'18 m'],[24,'24 m'],[30,'30 m']])
  toggle('显示下挂扩容层　＋7 m','extra')
  toggle(R?'查看人员与物流路线':'叠加旧连接件','lines')
  if(id==='fit')toggle('显示双环与前后舰体','full')
  else toggle('标出三舰冷移范围','lanes')
 }else if(id==='routes'){
  head('人、箱、管分路','B 改　/　连接方式','从主轴经 G01 到两座独立接驳井，下降 9 米后穿过各自的双闸。货箱先在原 LC-01 签收，再送往 HAD-01。','透视线仅表示路线。紫色管路保留封帽，波塞冬试验管尚未通液。同一批料只走一种方式。')
  pick('','trace',[['all','全部'],['crew','人员'],['box','箱运'],['pipe','预留管']],choice)
  row('B1 原轨迹',m(D.lengths.B1));row('新箱轨 · 侧壁到舱口',m(D.lengths.rail))
  row('箱轨至 L03 及检修层',m(c.cargo.L03));row('人员通道至 B1',m(c.staff.B1));row('远期管位至 B1',m(c.pilot.B1))
  toggle('显示前后桁架','frame')
  toggle('显示通道外壳','corridors')
  toggle('标出分段方向','arrows')
 }else if(id==='handover'){
  head('签收后再转交','LC-01　/　接口待评审','原轨、下送井和四个接收座保留。先签收，空车返航。待原吊具停妥，拟由侧取机构从对应座位转交密封箱。','输出盒邻近观察窗结构，仅约 1.03 m。此处不设人行道，拟由清洁侧隔离后抽换。开口、拆换行程和密封须另验。',true)
  pick('','detail',[['cell','接收座'],['span','跨短颈'],['lock','停机等待']],choice)
  row('新导轨外截面','0.78 × 0.72 m')
  row('舱外新轨至原轨',m(c.cargo.track));row('新箱轨至龙骨',m(c.cargo.lattice))
  row('新箱轨至母港',m(a.guide))
  row('侧取机构收回时',m(D.cell.fork));row('局部接口至窗侧结构',m(c.cargo.LC),'warn')
  toggle('显示接收间外壳','cellSkin')
 }else if(id==='work'){
  if(state.work==='escape')head('检修与担架退路','HAD-01　/　平面预留','主井停用时，从双岗前的横向通道转向备用井。检修抽换、工具取放与候梯区分开。','两井共用 G01。为整段失压预留 4 人临时避难位，4 × 3.7 m。独立供气、应急电源、救援时限与门梯净空仍待核。',true)
  else head('HAD-01 接收分类','首期范围　/　剖面示意','两名样员面向密封观察窗。交班、换装、工具取放都在清洁侧。箱轨由廊下进入接收双闸，人员不进入危险侧。','样员仅作 1.78 m 尺度参照。工作点须经实体路线抵达，人员离开后设备仍按舰上时间与联锁运行。')
  pick('','work',[['plan','全层'],['desk','清洁侧'],['under','箱轨'],['escape','退路']],choice)
  if(state.work==='escape'){
   row('候梯让行 · 各','1.8 × 2.2 m');row('设备抽换面','2.6 × 2.8 m');row('转身区 · 每处','2.6 × 2.6 m');row('担架占位','2.15 × 0.68 m')
  }else{row('值班位 · 每处','2.4 × 2.2 m');row('交班位置','4 × 3 m')
  row('横向通行带','2.4 m');row('两组双闸间距','各 5 m')}
  toggle('标出清洁侧与隔离侧','zones')
 }else if(id==='decks'){
  head('分层与扩容','预留方案　/　层距拉开','上层接收。中层分开有机、拆解和隔离。底层为塔尔塔罗斯，第二组封存架向下加装，保留快拆接口。','12 位和 24 位均为规划容量。分层图只拉开层距。净距按装配位置与三维预留体核算。')
  pick('','extra',[[false,'基础 · 12 位'],[true,'扩容 · 24 位']],choice)
  row('HAD-01','接收分类');row('HAD-02 / 03 / 04','有机 / 工业 / 隔离')
  row('HAD-05',extra?'12 ＋ 12 位':'12 位')
  row('下挂预留 · 长宽高','26 × 26 × 7 m')
  row('装配后至母港',m(extra?a.add:a.B))
  toggle('合拢各层查看外形','closed')
 }else if(id==='habitat'){
  head('R01 船员生活空间','V0.48.0　/　入驻计划','居住和餐饮留在前环。沿用 A01 八间样舱，邻段拟留 A02、餐厅休息和卫浴洗衣。生活与危险处理区分离。','局部展开示意。A02 与公共段尚待独立评审，预留给排水、换气和检修接口。医务与隔离另选址。')
  row('A01 现役样舱','8 间');row('A02 拟增','8 间')
  row('住舱段 · 每段','12 × 16 m');row('连续走道','3.6 m')
  row('目标在舰','12 名船员 ＋ 舰长');row('扩舱后空床','3 床')
  toggle('标出通往 R01 的走道','aisle')
 }else{
  head('全舰中的哈迪斯','V0.42.0　/　叠加方案','X02 位于双环之间的右舷下方。前环生活区经 R01 和主轴到 G01，停工时人员原路或从备用井撤回。','右舷每增载 1 吨，横向质量矩增加 60 吨·米。须复核整舰重心、承力和热控。保留左舷下方与舰背的后续布局空间。')
  row('母舰全长','680 m');row('双环中心 X','201 / 431 m');row('两环扫掠预留至方案',m(D.rings));row('三舰冷移包络至方案',m(a.sweep))
  row('O2 及巡检区至方案',m(c.hull.O2));row('K1 腹挂单件最小值',m(Math.min(...Object.values(D.K1))))
  toggle('标出前环到岗路线','tour')
  toggle('显示双环扫掠预留','rotors')
 }
}
export function metrics(){
 $('metrics').innerHTML='<table><thead><tr><th>弧高</th><th>主体至母港</th><th>扩容后</th><th>桁架至母港</th></tr></thead><tbody>'+Object.entries(D.arch).map(([r,o])=>'<tr><td>'+r+' m</td><td>'+m(o.B)+'</td><td>'+m(o.add)+'</td><td>'+m(o.support)+'</td></tr>').join('')+'</tbody></table>'
}
