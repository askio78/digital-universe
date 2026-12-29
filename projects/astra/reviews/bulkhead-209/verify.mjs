// Local geometry only. Stored routes are checked against a fresh 2.08 run.
// No state machines, dispatch messages or saved games are opened here.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {seats,eye,coords,levels,branches,route} from '../flagship-208/design.js'
import {readShip,box3} from '../space-206/survey.mjs'
import {outfitted} from '../../olympus/shipPlan.js'
import {hardware} from '../../olympus/foreStructure.js'
import {faceX,faceY,faceZ,span,rise,frame,ribs,drawer,original,cornice,center} from './spec.js'
const hash=data=>createHash('sha256').update(data).digest('hex')
const bytes=readFileSync(new URL('../../../../docs/olympus/flagship-208/verification.json',import.meta.url))
assert.equal(hash(bytes),'621ab08fb980ee0cfbceb42e9116c3133fc4dd4cf328a1e5aad8d76449792156')
const log=console.log
let rerun=''
try{
 console.log=value=>{rerun+=value+'\n'}
 await import('../flagship-208/verify.mjs')
}finally{console.log=log}
assert(bytes.equals(Buffer.from(rerun)))
const parent=JSON.parse(bytes),D=parent.comparisons.find(k=>k.k==='D')
const places=seats('D'),rad=180/Math.PI,num=x=>+x.toFixed(4)
const heading=(x,z)=>Math.atan2(x,z)*rad
assert.deepEqual(places.map(r=>({seat:r.i+1,xyz:coords(r).map(num),yaw:num(r.yaw*rad)})),D.seats)
assert.deepEqual(levels.D,[ -1.5,-.85,-.85,0 ])
assert.deepEqual(eye('D','capt'),[-1.01,1.18,13.62])
const survey=await readShip()
const bodies=[...outfitted(),...hardware().map(({id,at,size})=>({id,box:[...at,...size]}))]
assert.equal(bodies.length,380)
assert.equal(survey.sha,parent.shipHash)
const side=[-1,1]
function sight(r,d,plus){
 const [x,y,z]=center(d,plus)
 const dx=x-r.x,dy=y-(r.y+1.18),dz=r.z-z
 const a=heading(dx,dz),l=Math.hypot(dx,dz),distance=Math.hypot(l,dy)
 const half=(plus?span:original.w)/2
 const edge=side.map(s=>plus?heading(dx,dz+s*half):heading(dx+s*half*Math.cos(original.yaw),dz-s*d*half*Math.sin(original.yaw)))
 const dot=plus?d*dx:Math.sin(original.yaw)*d*dx+Math.cos(original.yaw)*dz
 return {azimuth:num(a),fromSeat:num(a+r.yaw*rad),above:num(heading(dy,l)),distance:num(distance),oblique:num(Math.acos(dot/distance)*rad),span:num(Math.abs(edge[0]-edge[1]))}
}
const angles=places.map(r=>({
 seat:r.i+1,role:r.name,eye:[r.x,num(r.y+1.18),r.z],seatHeading:num(-r.yaw*rad),
 D:side.map(d=>sight(r,d,false)),plus:side.map(d=>sight(r,d,true))
}))
const command=angles[14],flight=angles.slice(0,4).flatMap(r=>r.plus.map(s=>Math.abs(s.azimuth)))
const commandField=command.plus.map(s=>s.azimuth),flightRange=[Math.min(...flight),Math.max(...flight)]
const width=frame.end-frame.start,height=frame.high-frame.low
const railMin=7.2875
const serviceGap=num(frame.inner-drawer-railMin)
const wallCheck={
 ribFace:num(8.73-.246/2-frame.outer),backRail:num(8.829-.136/2-(8.675+.158/2)),
 ribEnd:Math.min(...ribs.flatMap(z=>[[1.54,2.072],[4.079,2.585]].map(([c,w])=>num(Math.abs(z-c)-w/2-.135/2)))),
 frontToRailing:num(frame.inner-railMin),openToRailing:serviceGap,stroke:drawer,closedWide:num(frame.inner-railMin-.91),openWide:num(serviceGap-.91)
}
assert(wallCheck.ribFace>0&&wallCheck.ribEnd>0&&wallCheck.backRail>0)
wallCheck.longAlternative={stroke:.42,openToRailing:num(wallCheck.frontToRailing-.42),openWide:num(wallCheck.frontToRailing-.42-.91)}
assert(wallCheck.openWide>0&&wallCheck.longAlternative.openWide<0)
function scan(name,d,x,y,z,w,h,t){
 const b=[79+z,28.30+y,-d*x,t,h,w].map(num)
 const hits=bodies.filter(o=>box3(b).intersectsBox(box3(o.box))).map(o=>o.id)
 return {name,side:d<0?'左舷':'右舷',box:b,host:hits.includes('舰桥'),others:hits.filter(id=>id!=='舰桥'),triangles:survey.scan(b)}
}
const samples=side.flatMap(d=>[
 scan('屏体与背轨',d,8.6375,faceY,faceZ,.235,height,width),
 scan('前抽扫掠',d,frame.inner-drawer/2,faceY,faceZ,drawer,height,width),
 scan('前窗两侧内衬',d,5.68,1.65,.23,5.70,3.36,.54),
 scan('前窗原灯位支架',d,4.65,2.845,.93,1.16,.35,1.232)
])
for(const c of samples){
 assert(c.host&&!c.others.length)
 if(['屏体与背轨','前抽扫掠'].includes(c.name))assert.equal(Object.keys(c.triangles).length,0)
}
const checks=[]
for(const d of side){
 for(const [index,path] of [route('D',d),...branches('D',d)].entries()){
  let least=100,n=0
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i]
   const steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.01))
   for(let j=0;j<=steps;j++){
    const v=k=>a[k]+(b[k]-a[k])*j/steps,x=Math.abs(v(0)),z=v(2)
    const dist=(x0,x1,z0,z1)=>Math.hypot(Math.max(x0-x,0,x-x1),Math.max(z0-z,0,z-z1))
    least=Math.min(least,dist(frame.inner-drawer,8.755,frame.start,frame.end),dist(2.83,8.53,-.04,.5));n++
   }
  }
  checks.push({side:d,index,points:n,minToEdits:num(least),wideOnlyVsEdits:num(least-.455)})
 }
}
assert(checks.every(x=>x.wideOnlyVsEdits>0))
const result={archive:'2.09',baseline:'d8bf8ea62ea3e3d70d6b3697317723ebb7d45c24',sourceSHA256:hash(bytes),shipHash:survey.sha,runtime:'V0.50.2',state:'独立方案评审，尚未施工',
 deck:levels.D,original,wall:{faceX,faceY,faceZ,span,rise,frame,normal:'±X, parallel YZ',areaRatio:num(span*rise/(original.w*original.h))},cornice,
 commandField,flightRange,angles,wallCheck,samples,checks,retained:{depth:num(places[14].z),wingToCommand:D.run,paths:D.paths,window:D.rays,structure:parent.structural.slice(1),network:parent.network},
 limits:['以舰首为零，正为右舷。每对数据先左后右。座椅偏角从座椅轴起算。几何视角未计动态人员、遮挡与反光，不能换算可读率。','前窗中央 5 m 水平样线复用 2.08 同一布局的保守模型。前窗未扩大。','380 个登记框中含舰桥本体。三角面命中仅指包围盒筛查。后轨及钢肋为几何间隙，未扣施工公差。','宽件筛查采用半径 0.45 m 另扣 5 mm，两侧合计 0.91 m。检修带余量按局部直段，未计人员及工具。','现役路网只核拓扑。L01、X100、PM-E、结构承力与无传送实走尚待验证。']}
console.log(JSON.stringify(result,null,2))
