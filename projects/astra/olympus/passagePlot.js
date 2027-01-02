import * as T from 'three'
import {ringPoint} from './returnRoutes.js'
import {y09,stair09,anchor09} from './fold09.js'
import {drop} from './cargoDeck.js'
import {levels} from './hangars.js'
import {edgeOpen} from './pressureBoundary.js'
import {apron} from './hadesSpec.js'
import {TOP} from './lift.js'
import {roof} from './lookout.js'
import {restriction} from './pathfinder.js'

// Sections with cargo machinery point to the protected crew side.
export const sectionStops={
 'P-01 固定管':'shopWater','X02 接收层':'had1','X02 双井':'HX-A','HAD-01 侧取':'hadService',
 'G01 外廊':'g313','舰桥':'bridge','主轴':'ax316','双舷气闸':'P01',
 'AS 医疗段':'asRx','前环居住':'room1','后环总仓':'depot','生态环廊':'R02-arc','物流调度厅':'LC-01',
 '信使号':'gangway','货运甲板':'freight','B1 接收间':'B1','B1 回运线':'B1',
 '处理翼':'Q01','设备间':'H01','前挂载舱':'KA1','后挂载舱':'KA2','动力检修':'engine',
 '舰桥应急井':'rescueLift','前集结站':'dc1','后集结站':'dc2','主轴隔离段':'ax350','机库撤离闸':'HR-08',
 '舰桥升降井':'ax100','环舱接驳':'R01','维修工作间':'M02','O2 观景台':'O2',
 'M01 分析室':'M01','坞顶通道':'O1','O1 起降台':'O1','HL 下层':'HL-01','HL 上层':'HL-05',
 'HR 下层':'HR-01','HR 上层':'HR-05','机库双梯':'HRlift0','双舷转运':'window','动力配电台':'grid','舰桥应急席':'emergency',
 'L03 主轴入口':'pc-axis','短颈检修层':'service','弧顶接驳厅':'hall',
 '左舷登舰廊':'port','右舷登舰廊':'starboard','中央泊位':'safety01',
 '探索舰接收舱':'ship0','登陆舰接收舱':'ship1','资源舰接收舱':'ship2'
}
export const hubOf=p=>p.plane==='R01'?201:p.plane==='R02'?431:0
export function worldPoint(p,fit){
 const {plane,x,z}=anchor09(p),hub=hubOf(p)
 if(hub)return z<97&&x===hub?[hub,0,z]:ringPoint(hub,x-hub,z-100)
 let y=0
 if(plane==='skyway')y=4.6
 else if(plane==='hades')y=apron
 else if(plane==='bridge')y=TOP
 else if(plane==='roof')y=roof
 else if(plane==='freight')y=-drop
 else if(plane==='process'||plane==='stairs')y=y09(p)
 else if(plane.startsWith('port-'))y=fit.sites[plane.slice(5)][1]
 else if(/^H[LR]/.test(plane))y=levels.find(y=>plane.endsWith(String(y)))
 return [x,y,z]
}
export function passageLines(map){
 const lines=[]
 for(const a of map.nodes.values())for(const {to:b,kind,cost} of a.edges){
  if(a.id>=b.id)continue
  const hub=hubOf(a)||hubOf(b)
  let points=[worldPoint(a,map.fit),worldPoint(b,map.fit)]
  const ramp=stair09(a,b)
  if(ramp){
   const x=a.walkX09,plane=a.z>18||b.z>18?'stairs':'process'
   points.splice(1,0,...[ramp.begin,ramp.finish].map(z=>worldPoint({x,z,plane},map.fit)))
  }else if(kind==='port'){
   const curve=map.fit.track(a.id.slice(3),b.id.slice(3))
   points=curve.getPoints(60).map(p=>p.toArray())
  }else if(hub&&kind==='walk'&&a.x!==b.x){
   const count=Math.ceil(cost/3)
   points=Array.from({length:count+1},(_,i)=>worldPoint({...a,x:a.x+(b.x-a.x)*i/count},map.fit))
  }
  lines.push({a,b,points,hub,kind})
 }
 return lines
}

// One batch per reference frame and colour. These layers belong to the plan
// only, never to the hull, exports, collision scene or personal navigation.
export function passagePlot(root,rotors,read){
 const objects=[]
 let key='',enabled=false
 function clear(){
  for(const obj of objects){obj.removeFromParent();obj.geometry.dispose();obj.material.dispose()}
  objects.length=0
 }
 function show(on){
  enabled=on
  for(const obj of objects)obj.visible=on
  if(on)update()
 }
 function update(){
  if(!enabled)return
  const {map,state}=read()
  const blocked=map.places.filter(n=>restriction(n.id,state)).map(n=>n.id)
  const token=[state.pressure?.s.revision,map.fit.rise,map.home.id,...blocked].join('/')
  if(token===key)return
  key=token;clear()
  const bins=new Map()
  function add(hub,color,dots,xyz){
   const id=[hub,color,dots].join('/')
   if(!bins.has(id))bins.set(id,{hub,color,dots,points:[]})
   bins.get(id).points.push(xyz[0]-hub,xyz[1],xyz[2])
  }
  const limited=n=>blocked.includes(n.id)||n.id.startsWith('pc-ship')&&blocked.includes(n.id.slice(3))
  for(const {a,b,hub,kind,points} of passageLines(map)){
   const cut=!edgeOpen(state.pressure,a,b,kind)||!edgeOpen(state.pressure,b,a,kind)
   const color=cut||limited(a)||limited(b)?0xff806d:kind==='rescue'?0x7effbb:kind==='walk'?0x65edff:0xffb25b
   for(let j=1;j<points.length;j++){
    add(hub,color,false,points[j-1])
    add(hub,color,false,points[j])
   }
  }
  for(const p of map.places)add(hubOf(p),limited(p)?0xff806d:p.type==='观察'?0xffdd89:0xe3ffff,true,worldPoint(p,map.fit))
  for(const {hub,color,dots,points} of bins.values()){
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
   const opts={color,depthTest:false,depthWrite:false,transparent:true,toneMapped:false}
   const obj=dots?new T.Points(geometry,new T.PointsMaterial({...opts,size:4,sizeAttenuation:false})):
    new T.LineSegments(geometry,new T.LineBasicMaterial(opts))
   obj.layers.set(12);obj.renderOrder=dots?108:107
   ;(hub?rotors[hub]:root).add(obj)
   objects.push(obj)
  }
 }
 return {show,update}
}
