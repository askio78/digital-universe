// PROMETHEUS • V0.41. Simulator ratings, not real spacecraft specifications.
// All time is active ship seconds. MW × s = MJ, temperatures in kelvin.
// The emergency plant has its own starter, fuel and heat rejection surface.
export const ratings=Object.freeze({
 mainMW:12,efficiency:.60,fuelMJ:2160000,batteryMJ:240,batteryMW:6,chargeMW:2,
 low:.20,rearm:.55,roundTripLeg:.95,
 auxMW:4.8,auxEfficiency:.50,auxFuelMJ:1080000,upsMJ:48,upsMW:5,upsChargeMW:1,
 auxDelay:2.5,startMW:.78,startTime:5,stageTime:2,
 inletK:405,floorK:345,sinkK:3,heatCapacity:5.8,engineLag:9,
 warnK:466,tripK:493,resetK:443,emissivity:.88,bankArea:4000,
 emergencyArea:4900,emergencyLimit:11,
 testMW:6,spareMW:3,toolW:75
})
// Loads are picked up in priority order. Below the emergency tie no circuit
// can consume the UPS or the independent auxiliary generator.
export const branches=[
 // id, title, restoration stage, fraction of electricity returned as heat
 ['life','生命保障与导航',0,1],
 ['crew','升降、气闸与返航',0,.74],
 ['pump','热控泵与双环',0,.80],
 ['port','母港 C 机构',1,.74],
 ['line','B1 密封回运',1,.73],
 ['cargo','双舷转运与入库',1,.78],
 ['water','净水与回收',2,.92],
 ['shop','机务与检修臂',2,.72],
 ['scan','总仓巡检',2,.75],
 ['pilot','波塞冬固定试验管',2,.88],
 ['hades','X02 密封接收',2,.86],
 ['zeus','宙斯 Z 计算舱',2,1],
 ['athena','雅典娜 A 监督舱',2,1],
 ['drive','P3 三联主机',3,.32],
 ['bench','制造试载',3,.90],
 ['spare','扩建接口试载',3,.90]
].map(([id,title,stage,heat])=>Object.freeze({id,title,stage,heat}))
export const circuit=id=>branches.find(b=>b.id===id)
export const bankNames=['A','B','E']
export const FEED=['PM-G1','PM-G2']
export function radiation(temp,area){
 const r=ratings
 return r.emissivity*5.670374419e-8*area*(temp**4-r.sinkK**4)/1e6
}
// Actual occupancy and actuator requests, never panel or camera visibility.
// Crew transit, life support and return guidance have reserved concurrent ratings.
export function demands(v={}){
 const n=k=>Number(v[k])||0
 const rate=k=>Math.min(4,Math.max(0,n(k)))
 const drive=v.phase&&v.phase!=='待机'&&v.phase!=='冷却'
 return {
  life:1.05+Math.max(0,n('flagWatts'))/1e6+Math.min(900,Math.max(0,n('asWatts')))/1e6+Math.min(.36,Math.max(0,n('damage'))), // evacuation pumps + independent lift test
  crew:.25+Math.max(0,n('front04Watts'))/1e6+Math.max(0,n('lift06Watts'))/1e6+n('bypassWatts')/1e6+.48*Number(!!v.lift||!!v.cross)+.35*Number(!!v.lock)+.33*Number(!!v.recovery)+.12*Number(!!v.doors),
  pump:.18+.19*Math.min(2,n('rings')),
  port:.05+(v.port?(v.central?1.8:1.2):0),
  line:.03+.48*rate('line'),
  cargo:.12+1.55*rate('cargo'),
  water:.08+Math.min(.145,n('flow'))+.36*rate('delivery')+.38*Math.min(13,n('water')),
  shop:.09+Math.max(0,Math.min(ratings.toolW,n('toolWatts')))/1e6+((v.gaia?.charge||0)+(v.gaia?.work||0))/1e6+.88*Math.min(2,n('shops'))+(v.repair ? .38:0)+Math.max(0,Math.min(.88,n('forge'))),
  pilot:Math.min(.060,Math.max(0,n('pilot'))),
  hades:Math.min(.54,Math.max(0,n('hades'))),
  scan:.16,
  zeus:Math.max(0,Math.min(45,n("zeus")))/1000,athena:Math.max(0,Math.min(27,n("athena")))/1000,
  drive:drive?(v.phase==='预热'?2.4:.85+10*Math.min(1,Math.max(0,n('output')/100))):0
 }
}
export const servicePoints=Object.freeze({
 grid:{x:523.3,y:0,z:8,role:'PM-01 配电台'},
 emergency:{x:94.12,y:30,z:3.42,role:'PM-E 舰桥应急席'}
})
export function powerStation(p){
 for(const [id,q] of Object.entries(servicePoints)){
  if(p.y===q.y&&Math.hypot(p.x-q.x,p.z-q.z)<.64)return id
 }
 return ''
}

// Existing BR navigation table, incl. scanning and local readout inside its
// chassis. The instrument blanks before black start. No draw from rescue cells.
export const holoRating=Object.freeze({branch:'life',watts:120,standby:4,heat:1})
