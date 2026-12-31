import {pathsTo,itinerary} from './pathfinder.js'
import {edgeOpen} from './pressureBoundary.js'
import {limits,van,roll,split,distance} from './bypassLimits.js'

// The same ordered edges drive the manifest, serverless simulation and cutaway.
// There are no synthetic links across the two wells or a sealed pressure zone.
export function walk05(map,dc,via){
 const nodes=[map.nodes.get(via[0])]
 for(const id of via.slice(1)){
  const p=pathsTo(map,id,dc),a=nodes.at(-1)
  if(!a||!p?.costs.has(a))return
  for(const e of itinerary(p,a)){
   if(e.kind!=='walk'||e.to.plane!=='axis')return
   nodes.push(e.to)
  }
 }
 return track05(nodes)
}
export function track05(nodes){
 const legs=[]
 let length=0
 for(const [i,b] of nodes.entries()){
  if(!i)continue
  const a=nodes[i-1],d=distance(a,b)
  if(!(d>0))continue
  legs.push({a,b,start:length,d,angle:Math.atan2(b.x-a.x,b.z-a.z)});length+=d
 }
 if(!legs.length)return
 function at(s){
  const l=legs.find(l=>s<l.start+l.d)||legs.at(-1)
  const q=Math.max(0,Math.min(1,(s-l.start)/l.d))
  const p=split(l.a.x+(l.b.x-l.a.x)*q,l.a.z+(l.b.z-l.a.z)*q)
  return {...p,angle:l.angle,id:q===1?l.b.id:l.a.id,q}
 }
 return {nodes,legs,length,at,clear:(dc,s=0)=>legs.every(l=>l.start+l.d<=s||edgeOpen(dc,l.a,l.b))}
}
export function route05(map,dc,front=false){
 const to=via=>walk05(map,dc,['ax316',...via])
 let track=to(['engine'])
 if(track?.nodes.some(n=>n.id==='g387')&&front)track=to(['ax245','g245','g387','engine'])
 const bypass=track?.nodes.some(n=>n.id==='g387')
 if(track&&!bypass&&!track.nodes.some(n=>n.id==='ax350'))return
 const refuge=!track
 if(refuge)track=to(['dc1'])
 if(!track)return
 const ids=track.nodes.map(n=>n.id)
 const branch=ids.includes('g245')?245:bypass?313:null
 const rear=branch?'ax318':'ax313'
 // The second responder starts on the adjacent axis node, never on top of
 // the first. At PM the lead continues to the cooler, clearing reception.
 const tail=walk05(map,dc,[rear,'ax316'])
 const hand=refuge?null:walk05(map,dc,['engine','cool'])
 if(!tail||(!refuge&&!hand))return
 const lead=track05([...track.nodes,...(hand?.nodes.slice(1)||[])])
 const back=track05([...tail.nodes,...track.nodes.slice(1)])
 return {id:refuge?'hold':branch?'g'+branch:'axis',branch,refuge,track,lead,back,tail,rear,ids,
  length:track.length,exit:track.legs.find(l=>l.a.id==='ax387')?.start}
}
export const bay=()=>split(van.home,limits.branch)
export function vanTrips(map,dc){
 const via=nodes=>walk05(map,dc,nodes)?.nodes
 const inLane=via(['g387','ax387']),outLane=via(['ax387','g387','g313','ax313'])
 if(!inLane||!outLane)return
 const stop=split(van.stop,0),unload=split(308,0)
 // Intermediate collinear survey nodes are not stops. Only rotate while parked.
 const simplify=nodes=>nodes.filter((b,i)=>{
  if(!i||i===nodes.length-1)return true
  const a=nodes[i-1],c=nodes[i+1]
  return (b.x-a.x)*(c.x-b.x)+(b.z-a.z)*(c.z-b.z)<=0
 })
 return [track05([bay(),...inLane,split(379,0),stop]),
  track05([stop,...simplify(outLane),unload]),
  track05([unload,...simplify(outLane).slice(1).reverse(),bay()])]
}
export function carriage(route,initial=route.legs[0].angle){
 let i=0,v=0,s=0,angle=initial
 const position=()=>({...route.at(s),angle,v,s,done:i===route.legs.length})
 function advance(dt){
  if(!(dt>0&&Number.isFinite(dt))||i===route.legs.length)return
  const l=route.legs[i],d=l.angle-angle,turn=Math.atan2(Math.sin(d),Math.cos(d))
  if(Math.abs(turn)>.000001){
   angle+=Math.sign(turn)*Math.min(Math.abs(turn),dt*1.12);return
  }
  const end=l.start+l.d,m=roll(v,end-s,dt)
  v=m.speed;s+=m.step
  if(s>end-1e-8){i++;s=end;v=0}
 }
 return {position,advance,route,stop(){v=0}}
}
