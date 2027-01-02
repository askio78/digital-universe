import {flagRescue} from './flagRescue.js'
import {walkable} from './flagDeck.js'
import {pressure} from './pressure.js'
import {crewWatch} from './gaiaCrew.js'
// The exercise uses the same doors, human graph, acceleration, power,
// material balance and receiving post logic on a private pressure ledger.
export function bridgePractice(map,id,mode){
 const rail=id==='02',side=rail||['loss','clear'].includes(mode)
 const dc=pressure(map.fit,true)
 const a={plane:'bridge',x:94.16,y:30,z:.62},b={...a,z:-.62,x:side?94.16:98.25}
 const f=flagRescue(dc,a),watch=crewWatch(()=>map,dc)
 watch.add(9,true)
 const guard=watch.list[4],posts=watch.list.filter(u=>['G04','G08'].includes(u.r.id))
 watch.list.splice(0,watch.list.length,...posts)
 Object.assign(guard,{id:side?'brSin':'brSaft'})
 posts[0].id='ax150';posts[1].id='ax161'
 const crew={list:[guard,...posts],location:u=>u===guard&&!u.route02&&u.id!=='ax158'?b:watch.location(u)}
 if(side){dc.fail('L01');dc.fail('L01B')}
 if(mode==='single')dc.fail('L01')
 const path=d=>side?[[96.03,d*.62],[96.03,d*4.19]]:d===1?[[94.68,.62],[96.03,.62],[98.25,.62]]:[[96.03,-.62],[94.16,-.62]]
 const tracks=f.lanes.map((l,i)=>({l,p:i?b:a,id:i?'G05':'舰长',points:path(l.d)}))
 const s={t:0,stopped:false,alarm:false,release:false,resumed:false,hold:false,done:false}
 const seal=()=>f.lanes.every(l=>!l.entry&&!l.side&&!l.exit&&!l.owner)
 const ready=l=>f.custody.ready(l)
 function walk(r,h){
  if(!r.points.length)return
  const {p,l,id}=r
  if(mode==='pin'&&l.d===1&&r.points.length===2&&!s.release){s.hold=true;return}
  const [x,z]=r.points[0],dx=x-p.x,dz=z-p.z,k=Math.min(1,h*.92/Math.hypot(dx,dz))
  f.request(p,dx,dz,id)
  if(walkable(p.x+dx*k,p.z+dz*k,f,id)){
   p.x+=dx*k;p.z+=dz*k
   if(k===1)r.points.shift()
  }
 }
 function step(h){
  s.t+=h
  for(const r of tracks)walk(r,h)
  dc.advance(h,a,false);f.advance(h,a,crew,false)
  if(side&&(f.lanes.some(l=>l.post)||posts.some(a=>a.leave02)))watch.advance(h,s.t)
  if(!side){
   if(s.hold&&!s.release&&f.by(-1).crossings)s.stopped=true
   if(tracks.every(r=>!r.points.length)&&seal())s.done=s.stopped=true
   return
  }
  if(!tracks.every(r=>!r.points.length)||!seal())return
  if(!rail&&mode==='loss'&&!s.release){s.hold=s.stopped=true;return}
  if(rail&&!s.alarm&&['dual','loss','clear','load'].includes(mode)&&s.t>22){
   s.alarm=true
   if(mode==='load')f.by(1).overload=true
   else f.by(1).receiver.signal=false
   if(mode==='dual')f.by(-1).receiver.signal=false
  }
  for(const {l,id} of tracks){
   if(l.receipts.length)continue
   if(!l.post){f.custody.reserve(l.d,l.d>0?'G04':'G08');continue}
   if(!ready(l))continue
   if(!l.ticket){
    if(!l.permit)f.custody.grant(l.d,id)
    else f.dispatch(l.d,id)
   }else if(!l.ticket.reason&&l.ticket.state==='arrived'&&dc.s.time-l.ticket.arrived>2)f.receive(l.d)
   else if(!l.ticket.reason&&l.ticket.state==='received'&&dc.s.time-l.ticket.received>2)f.count(l.d)
  }
  if(s.alarm&&!s.resumed&&f.lanes.every(l=>l.ticket?.reason||l.receipts.length))s.stopped=true
  if(f.lanes.every(l=>l.receipts.length&&!l.ticket))s.done=s.stopped=true
 }
 f.advance(.01,a,crew,false)
 function tick(t){
  for(let left=t;left>1e-9&&!s.stopped;left-=.05)step(Math.min(.05,left))
  return !s.stopped
 }
 function release(){
  if(!s.hold)return false
  s.release=true;s.hold=s.stopped=false
  return true
 }
 function restore(){
  for(const l of f.lanes){l.receiver.signal=true;l.overload=false}
  return true
 }
 function resume(){
  const stopped=f.lanes.filter(l=>l.ticket?.reason)
  if(!stopped.length||stopped.some(l=>!f.custody.clean(l)||l.overload||!f.custody.ready(l)))return false
  for(const l of stopped)if(!f.custody.grant(l.d,l.ticket.id)||!f.custody.resume(l.d))return false
  s.resumed=true;s.stopped=false
  return true
 }
 if(mode==='clear'&&rail){tick(180);restore()}
 if(mode==='fit')s.stopped=true
 return {dc,f,crew,position:()=>a,s,tick,restore,resume,release,clock:()=>s.t}
}
