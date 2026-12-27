// 1.97 • Review data and scripted illustrations only. No commands or clock binding.
export const decks=[
 {id:'Z',label:'宙斯',x:118,d:1,kw:42,hold:6,battery:4,buffer:12,cool:50,tons:4.8},
 {id:'A',label:'雅典娜',x:146,d:-1,kw:24,hold:4,battery:3,buffer:9,cool:30,tons:3.6}
]
export const study={
 length:14,breadth:6,height:3.6,floor:-1.7,lo:5,hi:11,centre:8,axis:1.2,
 hatch:1.6,door:2.32,lock:2.6,portal:2.2,wall:2.4,pitch:4,radius:.32,
 inner:4.88,outer:2.48,deckway:6.5,bank:9.5,depth:1.2,stroke:1.1,aisle:1.6,
 backup:.8,force:1.5,uneven:1.25
}
export const gates=b=>[b.x-study.pitch,b.x+study.pitch]
export const volumes=()=>{
 const h={}
 for(const b of decks){
  const {d,x,id}=b
  h[id]=[x,0,d*study.centre,study.length,study.height,study.breadth]
  h[id+'-BR']=[92,30.63,d*5,3,.62,.42]
  for(const [i,j] of gates(b).entries()){
   h[id+(i+1)]=[j,0,d*(study.wall+study.lock/2),study.portal,study.height,study.lock]
   h[id+'-CUT'+(i+1)]=[j,-.49,d*1.91,2,2.38,.95]
  }
 }
 h['C-link']=[118,0,22,2.2,3,24]
 return h
}
export function power(b){
 const minutes=60*b.battery*study.backup/b.hold
 return {minutes,heatMJ:b.hold*minutes*.06,thermalMinutes:b.buffer/(.06*b.hold),
         coolMargin:b.cool-b.kw,kN:b.tons*9.81*study.force*study.uneven/4,moment:b.tons*b.d*study.centre}
}
export const factor=(a,u,v)=>Math.max(0,Math.min(1,(a-u)/(v-u)))
export const lerp=(u,v,k)=>u+(v-u)*k
export function cycle(t){
 // Two door leaves set moves independently. Walk outward, wait at the interlocked chamber.
 const ramp=(a,b,c,d)=>factor(t,a,b)-factor(t,c,d)
 const inner=ramp(3,4,6,7),outer=ramp(9,10,12,13)
 const offset=4*factor(t,0,3)
 const z=study.deckway-2.85*factor(t,4,6)-2.85*factor(t,10,12)-.8*factor(t,13,14)
 return {inner,outer,offset,z,caption:t<3?'到内门前':t<4?'内门解锁':t<6?'进入前室':t<7?'关闭内门':t<9?'两门闭锁 · 核验压差':t<10?'外门解锁':t<12?'返回主轴':t<13?'关闭外门':'完成撤离'}
}
export const docket=[
 ['工蚁例巡','一级','授权内安排日常巡检','现场核实空闲与路线，工蚁回执。','准予排班'],
 ['备用冷却','二级','核对额度、对象和时限','在预案内启用并报舰长。超额时转请示。','执行并报告'],
 ['01 离泊','三级','任务须经舰长逐项批准','本例无批件。保持锁定，中央泊位试验不代表已具备出航能力。','保持锁定'],
 ['核心权限','四级','仅舰长本人可操作','宙斯不得以失联为由修改权限。雅典娜保留独立记录。','拒绝代签']
]
// The review produces dispositions, never real dispatches or a simulator command.
export function disposition({local,hard,actor='ZEUS',rank=1,rule=true,fresh=true,signed=false,
 veto=false,expires=60,now=10,scope=true,revoked=false,received=false,manual=false}={}){
 if(local)return '现场保护'
 if(received)return '仅查回执'
 if(hard||!fresh)return '现场保持'
 if(actor==='ATHENA')return '独立直报'
 if(rank===4)return actor==='舰长'?'本人操作':'拒绝代签'
 if(actor!=='ZEUS'||![1,2,3].includes(rank))return '拒绝'
 if(manual)return '人工接管'
 if(veto)return '暂停争议动作'
 if(!rule||!scope||revoked||now>=expires||rank===3&&!signed)return '保持锁定'
 return ['','准予排班','执行并报告','按批准范围执行'][rank]
}
export const scenarios=[
 ['02 号护盖','复用 V0.47.0 首件','雅典娜定位压线风险','宙斯核资质、余料及工位','现场更换，旧件单独回收','复扫后由人员签发复通'],
 ['医疗接收','复用 V0.49.0 单床','双人护送，先核通路','G11 未获 G08 核准','暂停自动接收，保护待援','不得代替腕带、床锁和双签'],
 ['B1 回运','保留原密封箱轨','核对原批与已入柜清单','掉线后收到同一回执','只查已签数量，不重复扣料','X02、P-01 仍按原工单接收']
]
