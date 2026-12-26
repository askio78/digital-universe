// Review-only, hull metres. No instantiated ship controls, saves or true crew.
export const S=332.4,X=335.35,N=321.45,Z=-9.25,Y=4.6
export const base=[S,0,-23.95]
export const boxes={
 inletM:[335.5,-.10,-23.95,3,3.20,2.66],
 inletO:[337.5,-.10,-30.50,7,3.20,2.66],
 spur:[S,-.10,-28.82,3.2,3.20,6.56],
 near:[S,2.2,-23.95,3.2,7.8,3.20],
 turn:[X,Y-.10,-23.95,2.7,3.20,3.2],
 crown:[X,Y-.10,-16.6,2.7,3.20,11.50],
 far:[X,2.2,Z,3.2,7.8,3.20],
 land:[328.40,-.10,Z,10.70,3.20,2.55],
 elbow:[N,-.10,Z,3.2,3.20,3.2],
 exit:[N,-.10,-4.975,1.72,3.20,5.35]}
export const aft=[354.9,-.10,-21.26,2.14,3.20,2.82]
export const way=[[S,0,-23.95],[S,Y,-23.95],[X,Y,-23.95],[X,Y,Z],[X,0,Z],[N,0,Z],[N,0,0],[334,0,0],[334,0,.53]]
export const heads={
 M02:[[339.5,0,-23.95],[337,0,-23.95],[334,0,-23.95]],
 O2:[[347,0,-31],[347,0,-30.50],[341,0,-30.50],[338,0,-30.50],[S,0,-30.50]]}
export const pathFor=k=>heads[k].concat(way)
export const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
export const length=pts=>pts.slice(1).reduce((s,p,i)=>s+distance(pts[i],p),0)
export const depts=['舰桥指挥','工程动力','航空机务','资源物流','生态科研','医疗损管']
export const palette=[0xf1bf40,0xff781e,0x4199ff,0xb07afa,0x62cd84,0xf34b53]
export const shifts=['甲','乙','丙']
export const jobs=[
 ['陆遥','女',34,0,'航行监视','气密清点','bridge','派工复诵',168,'短发'],
 ['沈岳','男',37,1,'动力热控','检修监护','forgeDuty','检修交班',181,'短卷'],
 ['江澜','女',30,4,'水培育苗','水质复核','E02','苗床取样',165,'束发'],
 ['顾恒','男',39,5,'损管救援','舰桥代值','dc1','核氧点名',176,'短发'],
 ['徐星','男',36,0,'导航调度','物流复核','bridge','航线交接',179,'短发'],
 ['苏禾','女',32,2,'左舷机务','损管联络','HL28.5shop','机务查验',170,'束发'],
 ['白川','男',33,3,'原批接收','供能监视','LC-01','核对封签',174,'短卷'],
 ['林岚','女',40,5,'医疗损管','隔离引导','dc2','检验气瓶',167,'短发'],
 ['秦越','女',35,1,'机电巡查','动力值守','grid','泵组巡检',173,'束发'],
 ['周辰','男',38,2,'右舷机务','舰桥代值','HR28.5shop','泊位联锁',182,'短发'],
 ['陈墨','女',29,3,'仓储调度','损管联络','rack4','S04 盘点',164,'短卷'],
 ['唐野','男',31,4,'生态种植','餐食补给','E02','育苗复核',177,'短发']]
export const roster=jobs.map(([name,sex,age,dept,main,alt,post,task,cm,hair],i)=>({
 id:'G'+String(i+1).padStart(2,'0'),name,sex,age,dept,main,alt,post,task,cm,hair,
 room:(i<7?'A01–0':'A02–0')+(i<7?i+2:i-6),shift:Math.floor(i/4)}))
// Provisional time budget. Travel is included in the relief/meal windows.
export function duty(r,h){
 const t=(h-r.shift*8+24)%24
 return t<7.75?(r.id==='G10'?'舰桥代值':r.task):t<8?'交班':t<9?'用餐与返舱':t<11?'锻炼与洗衣':t<13?'休闲与晚餐':t<14?'淋浴与归舱':t<22?'睡眠':t<23?'洗漱与早餐':t<23.75?'穿装与赴岗':'接班复诵'
}
export function budget(n,days=7,reclaim=.8){
 const a=n*days,water=12*a,returned=water*reclaim,oxygen=.84*a,food=.72*a,solid=.38*a
 // Assumption only. Oxygen, dry rations and water are distinct stock pools.
 const net=water-returned,reserve=[240-net,90-oxygen,80-food,48-solid]
 const duration=Math.min(240/((12*(1-reclaim))*n),90/(.84*n),80/(.72*n),48/(.38*n))
 return {a,water,returned,net,oxygen,food,solid,reserve,duration,buffer:duration-days}
}
export const locations=[['A01',-18],['A02',18],['餐厨',31],['卫浴',-31]]
export const limit=900
export const crewScenario=[
 ['O2','forgeWatch'],['M02','forgeMill'],['M02','forgeDuty'],['M02','shopWater'],
 ['O2','O2'],['M02','M02']]
// Sequential conservative service, one clear stretcher party per cycle.
export function rescue(q,interval=86,pace=.7){
 const fixed=length(pathFor('O2'))/pace+3*22+2*16+26
 return fixed+(q-1)*interval
}
