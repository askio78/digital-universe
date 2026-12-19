import {storageKey,receive,shelves,balance} from './warehouse.js'
import {ease} from './terrain.js'

export const bayX=id=>(4.5-id)*3.75
export const bayAt=x=>Math.max(1,Math.min(8,Math.floor(4-x/3.75)+1))
let session
export function cacheDepot(rows){session=rows}
export function readDepot(){
 if(session)return session
 try{return JSON.parse(localStorage.getItem(storageKey)||'[]').reduce(receive,[])}
 catch{return []}
}
export function bayReport(rows,id){
 const items=rows.filter(r=>r.sector===id)
 const slots=shelves(items,id,1).stored
 const [water,ore,residue]=balance(items)
 return {slots,summary:'S0'+id+'　'+slots.length+'/24 位　·　净水 '+water+'　精矿 '+ore+'　残料 '+residue+' kg'}
}
export function depotClear(a,z,door){
 if(z<=2.5)return null
 if(z<3.5)return a<=1.28*door-.32
 return a<=15.26&&z<=7.82
}
export function patrol(index){
 const first=index?5:1
 let id=first+3,from=bayX(first+2),x=from,t=0,duration=2.6,dir=-1,manual=false
 function move(target,call){
  from=x;t=0;id=target;manual=call
  duration=Math.max(.35,Math.abs(bayX(target)-x)/1.55)
 }
 return {
  call(n){if(n>=first&&n<=first+3)move(n,true)},
  step(dt){
   t+=dt
   x=from+(bayX(id)-from)*ease(t/duration)
   if(t>duration+(manual?6:2.7)){
    if(id===first)dir=1
    if(id===first+3)dir=-1
    move(id+dir,false)
   }
   const dwell=t-duration
   return {x,id,manual,scan:dwell>=0&&dwell<2.4?dwell/2.4:-1,done:dwell>=2.4}
  }
 }
}
