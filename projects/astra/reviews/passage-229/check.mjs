import assert from 'node:assert/strict'
import * as T from 'three'
import {survey} from '../transit-219/survey.mjs'
import {trips,solve} from '../transit-219/routes.js'
import {passages} from '../../olympus/passages.js'
import {ward} from '../../olympus/medicalSpec.js'
import {medicalDeck} from '../../olympus/medicalDeck.js'
import {quarters} from '../../olympus/quarters.js'
import {exercise} from '../../olympus/medicalPlant.js'
import {profile} from '../../olympus/shaftLimits.js'
import {planCarry} from '../../olympus/medicalRoute.js'
import {drill05,bypassPlant} from '../../olympus/bypassPlant.js'
import {refugePlant} from '../../olympus/refugePlant.js'
import {hadesTransit} from '../../olympus/hadesTransit.js'
import {fittings} from '../../olympus/portTransit.js'
import {gate} from '../../olympus/flagSpec.js'
import {OUTER,INNER,clearance,PORT} from '../../olympus/eva.js'
import {isolation} from '../../olympus/medicalIsolation.js'
import {duration,sample} from './motion.js'
import {jobs,keys,dispatch,cases} from './program.js'
const round=x=>Math.round(x*1e5)/1e5
const map=passages(undefined,undefined,true,true,true)
function geometry(){
 const shell=new T.Group(),qt=new T.Group(),wp=[],hp=[]
 const record=list=>(p,c,x,y,z,w,h,d)=>{
  const o=new T.Object3D();p.add(o);o.position.set(x,y,z);list.push({o,w,h,d,x,y,z});return o
 }
 const ref=medicalDeck(shell,record(wp),()=>{});quarters(qt,record(hp),()=>{})
 ref({clinic:{state:{A:1,B:0}}});shell.updateMatrixWorld(true);qt.updateMatrixWorld(true)
 const cot=wp.find(a=>a.w===2&&a.d===.65).o.parent,center=cot.getWorldPosition(new T.Vector3())
 const path=map.nodes.get('asBed'),home=map.nodes.get('room7')
 const row=wp.filter(a=>a.w===1.92&&a.z<0).sort((a,b)=>Math.abs(a.x-center.x)-Math.abs(b.x-center.x))[0]
 const bunk=hp.find(a=>a.w===1.12&&a.z>0&&Math.abs(201+a.x-home.x)<1.4)
 const far=hp.filter(a=>a.w===.09&&a.z===1.8&&Math.abs(201+a.x-home.x)<1)
 const leaf=wp.filter(a=>a.w===.12&&a.d===.8).map(a=>a.o.getWorldPosition(new T.Vector3())).filter(v=>Math.abs(v.x+ward.A)<.01)
 const opening=round(Math.abs(leaf[1].z-leaf[0].z)-.8)
 assert.equal(leaf.length,2);assert.equal(opening,1.64)
 const arm=round((ward.B-ward.A-profile.end)/2)
 const physical=round(100-center.z),node=round(100-path.z)
 const wall=round(Math.abs(row.z)-row.d/2),room=round(home.x-(201+bunk.x+bunk.w/2)-profile.width/2)
 const result={coordinate:'R01 展开，s=201−x，横向以 100−z 为正向，长度单位 m',node,physical,s:round(-center.x),delta:round(physical-node),
  shaft:profile.width,body:profile.fold,aisle:profile.side,door:ward.clear,leafOpening:opening,doorDeficit:round(ward.clear-profile.side),
  buffer:round(ward.B-ward.A),grossEach:arm,counter:wall,bedMargin:round(wall-physical-profile.width/2),
  turn:round(profile.swing),turnWorst:round(Math.min(wall-3.4,3.4-1.945)-profile.swing/2),
  cabin:round(201-home.x),door7:round(Math.abs(far[0].x-far[1].x)-far[0].w),
  interference:room,endInterference:round(home.z-100+profile.fold/2-bunk.z+bunk.d/2),
  proposed:round(room+.16),frame7:round(.745-.16-profile.width/2),
  bridge:gate.clear,locks:round(OUTER-INNER),profileVsRadius:round(36.08-clearance(PORT))}
 assert.deepEqual([result.delta,result.bedMargin,result.interference,result.proposed,result.door7,result.doorDeficit],[.71,.01,-.075,.085,1.49,-.6])
 assert.equal(result.s,round(201-path.x));assert.equal(result.s,ward.bed)
 return result
}
function proof(){
 const findings=[]
 function pass(title,condition){assert(condition,title);findings.push(title)}
 const test=exercise(map)
 const job={site:'HL28.5shop',shaft:'main',reverse:false}
 const b=drill05(map,'fault');b.tick(1)
 test.dc.bypass=b.control;test.crew.list[3].order05=b.actors().find(a=>a.i===3).order05
 pass('05 在途拒绝接诊预约',!test.command('reserve',true)&&test.s.note.includes('05'))
 const m=exercise(map);pass('06 原班占用拒绝医疗重派',m.command('dispatch06',job)&&!m.command('reserve',true)&&!m.command('dispatch07',false))
 const grid={powered:()=>true},chart=()=>map
 const l=exercise(map,'cDown')
 pass('07 短井过闸占用拒绝医疗重派',l.command('dispatch07',false)&&!l.command('reserve',true))
 function setup(x){
  const p={plane:'axis',x:100,y:0,z:0},dc=x.dc,crew=x.crew,xport=hadesTransit(p,dc)
  return refugePlant({dc,chart,crew,xport,position:()=>p,grid,medical:x})
 }
 const c=exercise(map)
 const go=c.command('reserve',true)
 pass('单床预约拒绝第二单',go&&!c.command('reserve',true))
 const bp=bypassPlant({chart,dc:c.dc,crew:c.crew,way:{},grid,medical:c})
 pass('医疗在途拒绝 05 重派',bp.ready().includes('医疗')&&!bp.command('dispatch'))
 const sh=setup(c);pass('医疗占用拒绝 08 派遣',!sh.dispatch(1)&&sh.s.note.includes('医疗'))
 const s=exercise(map),q=setup(s)
 pass('08 派遣后拒绝医疗抢占',q.dispatch(1)&&!s.command('reserve',true)&&s.s.note.includes('08'))
 const z=exercise(map),ok=z.dc.escape.allowed
 z.dc.escape.allowed=(u,v)=>u.plane!==v.plane&&(u.plane==='R01'||v.plane==='R01')?false:ok(u,v)
 pass('R01 停运不可借救援口接收',!z.command('reserve',true))
 const m2=exercise(map);m2.w.fan=false;pass('专排失效拒绝预约',!m2.command('reserve',true))
 const d=exercise(map);assert(d.command('reserve',true))
 for(let i=0;i<2000;i++){d.w.A=1;d.tick(.25)}
 pass('A 门未闭拒发',!d.run&&d.q.phase==='reserved')
 const live=exercise(map)
 assert(live.command('reserve',true));live.tick(1100)
 pass('G06 腕带、双签、仅核销一次',live.q.phase==='bed'&&!live.command('match','G04')&&live.command('match','G06')&&live.command('send')&&live.command('accept')&&!live.command('accept')&&live.q.used===1)
 const km=planCarry(map,live.dc,'asBed','room7')
 pass('返舱按原路 43.65 m',round(km.metres)===43.65)
 const air=isolation();air.state.fan=false;air.advance(.5);pass('负压失效锁 A、B，须人工恢复',!air.ready()&&!air.request('A')&&!air.request('B')&&!air.ack())
 return findings
}
function ports(){
 const out={}
 for(const h of [18,24,30]){
  const m=fittings(h);out[h]=[]
  for(const [i,ids] of [['axis','hall','lower','ship0'],['axis','hall','port','dock1','ship1'],['axis','hall','starboard','dock2','ship2']].entries()){
   const way=[]
   for(let j=1;j<ids.length;j++){
    const curve=m.track(ids[j-1],ids[j])
    const pts=curve.getPoints(72).map(v=>v.toArray().map(round))
    for(const [p,id] of [[pts[0],ids[j-1]],[pts.at(-1),ids[j]]])assert(Math.hypot(...p.map((a,k)=>a-m.sites[id][k]))<.04,id)
    way.push(...(j>1?pts.slice(1):pts))
   }
   out[h].push(way)
  }
 }
 return out
}
export function audit(){
 const data=survey(map);data.ports=ports()
 const checks={version:'V0.52.3',archive:'2.29',scope:'离线方案复算。几何为静态保护投影，压力和时间为演示假定。没有改写现役状态。',geometry:geometry(),linked:proof(),routes:[],modes:[],ports:9}
 assert.equal(data.places.length,138)
 for(const [a,b,k,title,,sp] of trips){
  const p=solve(data,a,b,'ok',false,sp),q=solve(data,a,b,k,false,sp)
  assert(p.pass&&p.ids.at(-1)===b,title)
  for(const item of [p,q])for(const l of item.legs)assert(!item.blocked.includes(l.i))
  checks.routes.push({a,b,k,title,normal:round(p.m),blocked:q.pass?round(q.m):null})
 }
 assert.equal(checks.routes.length,17)
 let frames=0
 for(const [id,list]of Object.entries(cases))for(const [k,label]of list){
  const h=duration(+id,k)
  for(let j=0;j<=h*10;j++){
   const t=j/10,f=sample(+id,k,t,data)
   assert(f.title&&f.note&&f.gauge&&f.aim&&Number.isFinite(f.span),id+' '+k+' '+t)
   assert(!f.A||!f.B);assert(!f.inner||!f.outer)
   if(+id===1)for(const i of [0,3])assert(f.doors.slice(i,i+3).filter(d=>d.open>0).length<=1)
   if(+id===3)for(const i of [0,2])assert(!f.doors[i].open||!f.doors[i+1].open)
   for(const q of f.actors)assert(q.p.every(Number.isFinite))
   if(f.cart)assert([f.cart.x,f.cart.z,f.cart.yaw].every(Number.isFinite))
   frames++
  }
  checks.modes.push(id+' '+label)
 }
 let conflicts=0
 for(let i=0;i<jobs.length;i++){
  assert(dispatch(i)[0]&&!dispatch(i,[],i)[0])
  for(const k of jobs[i][5]){assert(k in keys&&!dispatch(i,[k])[0]&&!dispatch(i,[k],i,true,true)[0]);conflicts++}
  assert(!dispatch(i,[],i,true,false)[0]&&dispatch(i,[],i,true,true)[0])
  for(let j=0;j<4&&i<4;j++){assert(!dispatch(i,[],j)[0]);conflicts++}
 }
 Object.assign(checks,{frames,conflicts,nodes:Object.keys(data.nodes).length,places:data.places.length})
 return {data,checks}
}
