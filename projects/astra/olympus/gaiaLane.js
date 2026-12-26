import {C,group,box,ball,tube,title,pack} from '../reviews/flow-045/kit.js'
import {person} from './gaiaPerson.js'
import {ant} from '../reviews/crew-048/equipment.js'
import {ease,meal} from './gaiaSpec.js'
const {ink,steel,edge,white,mint:m,lab:a,clean:b,violet:v,drain:d}=C
function carrier(g){
 const cart=group(g)
 box(cart,steel,0,.684,0,1.998,.095,.63)
 box(cart,white,0,.766,0,1.951,.099,.578)
 for(const s of [-1,1]){
  box(cart,ink,0,.865,s*.303,2,.043,.044)
  for(const t of [-1,1]){
   tube(cart,edge,[s*.744,.109,t*.217],[s*.744,.689,t*.217],.035)
   tube(cart,ink,[s*.744,.105,t*.217-.036],[s*.744,.105,t*.217+.036],.104)
   box(cart,a,s*.836,.781,t*.304,.037,.191,.038)
  }
 }
 const body=group(cart)
 box(body,0x446280,-.129,.926,0,1.404,.213,.476)
 ball(body,0xdda378,[.73,.954,0],.13)
 box(body,0xd7ebf6,.737,.86,0,.353,.107,.47)
 for(let j=0;j<3;j++)box(body,ink,.403-j*.48,1.04,0,.057,.033,.482)
 for(const s of [-1,1])box(body,white,.158,1.045,0,s>0?.167:.043,.017,s>0?.043:.167)
 return cart
}

export function laneModel(scene,fleet){
 const root=group(scene,232.5,-1.68,100),cart=carrier(root),bot=ant(root,'B01',0,2.57,Math.PI)
 root.name='盖亚 R01 / 侧向退避'
 const medics=[3,7].map(i=>person(root,i,1,false))
 root.traverse(o=>o.layers.set(1))
 return p=>{
  root.visible=p.plane==='R01'&&Math.abs(p.x-232.5)<20
  if(!root.visible)return
  const a=fleet.s.job,q=fleet.lane(),busy=a&&!a.done
  const r=busy&&a.kind==='life'?meal(a.t):null
  const z=q?q.z:r?r.z:busy&&a.kind==='return'?a.from+(2.57-a.from)*ease(a.t/3.7):2.57
  bot.set(a?.t||0,false,q?4:r?2:5,r?.hello??5);bot.retreat(z)
  cart.visible=!!q
  if(q)cart.position.x=q.x
  for(const [i,f] of medics.entries()){
   f.root.visible=!!q
   if(!q)continue
   f.root.position.x=q.x+(i?1.354:-1.354)
   f.root.rotation.y=i?-Math.PI/2:Math.PI/2
   f.pose(q.permit&&q.x<4?'walk':'stand',q.x*4.885*(i?-1:1))
   for(const j of f.joints){j.shoulder.rotation.x=-.476;j.elbow.rotation.x=-.328}
  }
 }
}
