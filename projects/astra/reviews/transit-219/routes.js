// Standalone review. No run-time navigator, save or crew state is mutated.
export const faults={
 ok:'正常通行',lift:'L01 主梯停用',x100:'X100 两井共断',ax:'AX 中段隔离',g01:'G01 全段隔离',
 jam:'M02／O2 原门封闭',both:'原门与共桥双断',hl:'左舷主梯停用',hr:'右舷主梯停用',r01:'R01 同步车停运',hot:'P3 热态闭锁',dock:'中央 01 离泊'
}
export const names={walk:'步行',lift:'L01',rescue:'L01-B',cross:'短井',hades:'HX 井',ring:'同步车',car:'货区梯',hangar:'机库梯',port:'母港接驳',roof:'L02',eva:'舱外换舷',pod:'接应舱'}
export function solve(data,from,to,fault='ok',kit=false,special=''){
 const {edges,nodes}=data
 const allow=id=>kit||!['KB1','KB2'].includes(id)
 const blocked=[],next={}
 for(const id in nodes)next[id]=[]
 for(const [i,e] of edges.entries()){
  const {a,b,k,c,off}=e
  if(special==='main'&&fault==='ok'&&k==='hangar'&&[a,b].some(x=>x.startsWith('HL')&&x.endsWith('1')))continue
  if(special==='pod'&&k==='pod'&&b!==to)continue
  if(special==='eva'&&k!=='eva')continue
  if(k==='pod'&&special!=='pod'||k==='eva'&&special!=='eva')continue
  if(!allow(a)||!allow(b))continue
  if(off.includes(fault)){blocked.push(i);continue}
  next[a].push([b,c,i,1])
  if(k!=='pod')next[b].push([a,c,i,-1])
 }
 const dist={[from]:0},prev={},open=new Set([from])
 while(open.size){
  let a
  for(const n of open)if(!a||dist[n]<dist[a])a=n
  open.delete(a)
  for(const [b,c,i,d] of next[a]){
   if(dist[a]+c>=(dist[b]??Infinity)-1e-9)continue
   dist[b]=dist[a]+c;prev[b]=[a,i,d];open.add(b)
  }
 }
 const legs=[],ids=[to]
 if(dist[to]!=null&&allow(from)&&allow(to)){
  for(let x=to;x!==from;){
   const [a,i,d]=prev[x],e=edges[i]
   legs.unshift({i,d,k:e.k,from:a,to:x,m:e.m,p:d>0?e.p:[...e.p].reverse()});x=a;ids.unshift(x)
  }
 }else return {pass:false,blocked,legs:[],ids:[],m:0,reach:Object.keys(dist)}
 const m=legs.reduce((s,e)=>s+e.m,0)
 return {pass:true,blocked,legs,ids,m,c:dist[to],reach:Object.keys(dist)}
}
export const trips=[
 ['room1','brHolo','lift','住舱去圆台','L01 停用后查右舷应急梯。抵达后观察，原路离开。'],
 ['bridge','dc1','x100','舰桥两井共断','检查普通撤离何处中断。另选下两条查看逐人接应。'],
 ['bridge','ax154','x100','左列接应至 X154','只计接应舱的去程，逐人核压力、动力、接收信号和清点。','pod'],
 ['bridge','ax158','x100','右列接应至 X158','两端同属一段主轴。若两端都失去接收条件，留在侧室待援。','pod'],
 ['ax316','engine','ax','主轴绕行 G01','隔离 X341–359 后经右舷外廊绕回主轴。不得进入隔离段。'],
 ['O2','asBed','jam','O2 护送至医务段','原门封闭后使用两座短井。X321.45 分三轮通过，R01 必须能接驳。'],
 ['O2','dc1','both','两处出口同时失效','两舱共用桥与原门同时中断。六岗就地待援，按 1,800 舰秒供氧上限管理。'],
 ['had1','dc1','g01','下层双井失去上口','双井共同受阻时改去四人避难位，不能记作抵达主轴。'],
 ['HL28.5shop','asBed','hl','左舷机务医疗转运','正常按指定主梯走，停梯后改用备用梯。这里只核路线，未批准新增病患来源。','main'],
 ['HR-08','dc1','hr','右舷上层撤离','核同舷备用梯、互锁双闸及到站接应。'],
 ['room1','P01-out','ok','A01 至左舷外门','到闸后分步开门、确认抽气，留意主电、飞行、主推与调度联锁。'],
 ['P01-out','S01-out','ok','舱外换舷','沿 X161 上半周作定半径示意。须自主换舷、对准、等外门并复压。','eva'],
 ['S01-out','rack4','ok','右舷回舰至后环','通过 S01 复压，沿主轴乘 R02 同步车抵达 S04 货区。'],
 ['shopWater','B1','ok','工位至密封接收窗','人员沿 G01 或短井返回主轴，再经 LC-01 折返下行。箱轨和固定管不载人。'],
 ['pc-axis','ship0','dock','母港至探索舰','只到接收舱。离泊期间禁止登舰，正常时仍需双锁、均压。'],
 ['bridge','P3','hot','舰桥至 P3 检修','热态时停在控制端，停机、冷却并解除联锁后再申请进入。'],
 ['HL-01','asRx','r01','前环接驳中断','同步车停运时，医务侧救援口不能替代辐条车。原区监护，不能记为接诊。']
]