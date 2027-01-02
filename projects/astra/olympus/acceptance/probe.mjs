// Test-only build, streamed to a disposable browser by walk.py. Never deployed.
// Advance the production controller with deterministic time and omit GPU draws.
import {build} from 'esbuild'
import {stamp} from '../release.js'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const dir=fileURLToPath(new URL('../',import.meta.url))
const source=file=>readFileSync(dir+file,'utf8')
const entry=source('view.js')
if(entry.split('requestAnimationFrame(animate)').length!==3)throw Error('请同步核对实页帧调度与验收入口')
const contents=entry.replaceAll('requestAnimationFrame(animate)','')+`
import {point as platePoint,center as plateCenter} from "./armourPlates.js"
import {ship} from "./hull.js"
import {observe,evidence} from "./zeusSignals.js"
const {renderer,portOps,grid,cores,person,backup,systems,engineState,pressure}=assembly
const {devices,projector,projection,changeWatch,zeus,antsOnBoard,watch,crew,medical,homeWatch,damage,guide,ore,forge,position}=stations
const {repair,rail,escape,xport,climb,car,skyLift,lock,air,boat,flight}=transit
const {mission,monitor,intake,pipe}=freight
renderer.render=()=>{}
let now=performance.now()
performance.now=()=>now
window.checkShip={
 stock:()=>devices,
 armour:()=>({plates:devices.armour,point:platePoint,center:plateCenter,refit:portOps.refit,repair,grid,ship,projector,projection}),
 holo:()=>({...projection.sample(),...projection.s,visible:projector.mount.visible,
  groups:projector.entries.map(({k,spin,mesh})=>[k,spin,mesh.geometry.attributes.position.count/3,mesh.rotation.x]),
  position:projector.mount.position.toArray(),inShip:!!ship.getObjectByName(projector.mount.name)}),
 turn:a=>{cameraState.yaw=a;cameraState.pitch=0},eye:()=>travelState.deck.cam.position.y,
 relief:(...a)=>changeWatch.run(...a),
 archive:read=>changeWatch.archive(read),
 dispatch:(kind,...p)=>zeus[kind](...p),
 command:()=>({s:zeus.s,bays:cores.bays,report:zeus.audit?.s,job:antsOnBoard.s.job}),
 signals:()=>({all:observe(devices,watch.seconds),live:evidence(devices),power:grid.s.draw,b1:mission.live.state.bLine?.loads||[],crew:crew.list.length,scan:rail.patrols[0].id}),
 eva03:()=>({lock,pressure,grid,position,person}),
 medLift:()=>({m:medical,cars:climb.cars}),
 med:()=>({s:medical.s,w:medical.w,q:medical.q,d:medical.board.s,run:medical.run?.s}),
 refuge:()=>stations.refuge,
 bypass:(...args)=>{
  const b=stations.bypass,{s,way}=b
  if(args.length)return b.command(...args)
  return {phase:s.phase,stop:s.stop,reason:s.note,metres:s.metres,cart:s.cart,clock:s.clock,
   team:b.actors().map(a=>{const {x,z}=crew.location(a);return [a.r.id,x,z,a.id,a.status]}),
   arrived:s.arrived,released:s.released,delivery:s.delivery,locked:b.control.locked,
   door:way.open,hatch:way.doors,load:b.watts(),length:s.route?.length}
 },
 medWatch:n=>{while(n-->0)watch.advance(.25)},
 medStep:(...v)=>medical.command(...v),
 gaia:()=>({home:homeWatch.s,units:antsOnBoard.s,crew:crew.list}),
 escape:(...a)=>a.length?escape.configure(...a):escape.state,
 isolate:id=>damage.start(id,'fire',true),evac:()=>damage.retreat(),
 read:()=>({
  xyz:[person.x+rail.shift,person.y,person.z],ready:travelState.inside,
  riding:!!(escape.state.trip||xport.riding()||backup.moving()||rail.moving||portOps.s.trip||climb.motion()||car.moving||skyLift.moving||person.y!==person.target),
  eva:lock.outside(),auto:air.auto,pressure:air.pressure,stop:portOps.s.stop,
  active:guide.walking,selected:guide.target?.id,visited:[...guide.visited],
  clock:watch.seconds,scans:watch.warehouse.scans,patrols:watch.warehouse.reports,
  repair:repair.pose.count,rise:portOps.s.fit.rise,slots:systems.tested.slice(),
  parked:boat.desk.s.home.id,locker:rail.travel[0],pilot:flight.phase,
  flying:boat.flying(),power:flight.power,returnTo:boat.desk.s.target.id,
  shop:boat.desk.s.workshops.map(({d,progress,dirty,cycles})=>({d,progress,dirty,cycles})),
  duty:monitor.duty()?.stage||'',walking:monitor.walking(),survey:repair.active
 }),
 energy:()=>({...grid.snapshot(),starts:grid.s.starts,trips:grid.s.trips,level:grid.s.level,
  motor:engineState.phase,cargo:monitor.duty()?.progress,load:monitor.cargoLoad()}),
 berth:()=>portOps.central.snapshot(),
 damage:()=>pressure.snapshot(),
 hades:()=>intake.snapshot(),
 pipe:()=>pipe.snapshot(),
 ore:()=>ore.snapshot(),
 forge:()=>forge.snapshot(),
 wells:()=>xport.cars,
 transit:()=>({at:position(),masked:pressure.s.masked,locks:pressure.state()?.gates,
  intake:xport.riding()?.id,backup:!!backup.s.trip?.ride,car:climb.cars.find(c=>c.trip?.ride)?.name}),
 points:()=>guide.current().places.map(({id,x,z,plane})=>({id,x,z,plane})),
 saving:()=>mission.live.saving(),
 targets:()=>guide.current().places.map(p=>p.id),
 tick(ms=100){now+=ms;animate(now)}
}
window.checkShip.tick()
`
const bundle=await build({stdin:{contents,resolveDir:dir,sourcefile:'view.js'},bundle:true,format:'iife',write:false})
process.stdout.write(stamp(source('index.html')).replace('/*JS*/',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))
