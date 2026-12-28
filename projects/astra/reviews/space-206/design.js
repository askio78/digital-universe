// Planning inputs only. Hull metres. Count each resident and reserve exactly once.
export const area=192, crew=320
export const fit=[[90.5,18,0,23,4,18],[88.5,26,0,13,4,16],[88.5,17,0,13,4,16]]
export const inflate=(b,r)=>b.map((v,i)=>i<3?v:v+2*r)
export const category={
 H:['住宅',0x2bc5d5],D:['餐饮与活动',0xffb650],M:['医疗卫生',0xf28c99],
 S:['物资',0x82a8df],L:['生命保障',0x6eda99],F:['机动',0xbc9afa],
 G:['种植',0x5ce5a0],W:['水气循环',0x28b8f0],B:['食品储备',0xe4ae57],
 I:['生产维修',0xe57749],T:['交通检修',0x536981],Q:['周转替补',0xf2df90]
}
// One quadrant, two levels. Each level has two transfer sectors, ten program sectors.
// Sector IDs describe a capacity allocation, not as-built boundaries of A01 / A02.
export function allocation(aft,level,i){
 const k=i%12,zone=Math.floor(i/12)
 if(k%6===0)return 'T'
 const j=k-1-(k>6?1:0)
 if(aft)return (level?'GGGGGWWBIF':'GGGGWWBBIF')[j]
 return (level?'HHHHHDDMSL':zone===0?'HHHHHDMSLQ':'HHHHHDMSLF')[j]
}
export const zones=['A','B','C','D']
export const shift=[['舰桥与通讯',12,4,4,4,8],['动力与维修',42,14,14,14,28],['航空与机务',36,12,12,12,24],['生态与循环',54,18,18,18,36],['工业与物流',48,16,16,16,32],['医疗与损管',30,10,10,10,20],['生活服务',42,14,14,14,28],['科研与任务',54,18,18,18,36]]
// 318 rotating positions + captain and one floating relief. Off-watch staff cannot be counted twice.
export const households=[13,40,80,160,320]
export function supply(n,recovery=.8){
 const gross=12*n,net=gross*(1-recovery)
 const k=x=>+x.toFixed(2)
 return {n,gross,net:k(net),oxygen:k(.84*n),food:k(.72*n),waste:k(.38*n),first7:k(gross+net*6),dry2:gross*2}
}
export const loads=[['前环社区',28],['后环生产',26],['舰首值守',4],['轴线及工业',22],['机库及母港',12],['医疗及机动',14]]
export const travel=(n,cars,cap,cycle)=>({n,cars,cap,cycle,capacity:Math.floor(900/cycle)*cars*cap,minutes:Math.ceil(n/(cars*cap))*cycle/60})
export const transit=[travel(78,1,1,24),travel(78,2,6,60),travel(78,1,6,60)]
export const plan=[
 ['全舰空间总体规划','复核双环、320 人日常及岗位、分区撤离与改装空间。先选剖面，保留原壳。'],
 ['舰首综合指挥中心','先修复 L01 穿门并复验，再评审双层分舱、专业操作台和紧急实体控制。'],
 ['全舰实体通行','统一舰长、舰员、工蚁、担架和货运的门禁、排队、占用、到站与绕行。'],
 ['室内建筑与照明','灯具有模型和供电，核昼夜、检修、应急、间接光和断电状态。'],
 ['舰员与工蚁协作','复用十二名国际舰员与五型工蚁，验证接班、进餐、休息、工单、避让与签收。'],
 ['阿波罗与全舰能源','重算满编与失效负荷。核内置双舱、十二瓣帆、普罗米修斯并网与排热。'],
 ['生活保障与分批扩编','按 13、40、80、160、320 人逐级核床位、工位、交通、物资、医疗、热控与撤离。'],
 ['自主检查与综合验收','自第二阶段持续接入。宙斯调度、雅典娜独立复核、舰长裁决，完成全检和恢复。']
]
