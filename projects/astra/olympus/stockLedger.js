import {available} from './warehouse.js'
import {cell11,load11,stroke11,unit11} from './stockStroke.js'

export const open11=s=>s.stock11?.trip
export function select11(s){
 const seen=new Set(s.stock11?.signed||[])
 return (s.r02||[]).find(r=>r.lane===-1&&!r.retired&&!r.issued&&!seen.has(r.id)&&available(r)===load11)
}
const rowOf=(s,id)=>s.r02?.find(r=>r.id===id&&r.lane===-1)
export const sector11=row=>'S0'+row.sector+' / W-0'+(row.bin+1)
export const wh11=j=>j.base-cell11*j.t/3600
function check(ok){
 if(!ok)throw Error('11 · 封签、货位或能量记录无效')
}
export function restore11(s,book){
 check(book&&Array.isArray(book.signed)&&book.signed.length<=96)
 const signed=book.signed.slice()
 const seen=new Set(signed)
 check(seen.size===signed.length&&signed.every(k=>typeof k==='string'&&rowOf(s,k)))
 const result={signed}
 if(book.trip!==undefined){
  const j=book.trip
  check(j&&typeof j.id==='string'&&!seen.has(j.id)&&j.core===unit11&&j.owner==='舰长')
  const {id,sector,bin,t,base,core,owner,hold}=j
  const row=rowOf(s,id)
  check(row&&!row.retired&&!row.issued&&row.bin===bin&&row.sector===sector&&available(row)===load11)
  check(!s.order&&!s.bLine?.trip&&!s.bLine?.had?.job&&!s.ore?.job&&!s.flow?.job&&!s.pilot?.job)
  check(Number.isFinite(t)&&t>=0&&t<=stroke11(row).end)
  check(Number.isFinite(base)&&base>66&&base<=300&&wh11(j)>60&&typeof hold==='string'&&hold.length<=64)
  result.trip={id,sector,bin,t,base,core,owner,hold}
 }
 check(result.trip||signed.length)
 return result
}
export function launch11(s,row,unit){
 check(!open11(s)&&!!row&&row===select11(s)&&unit?.active&&unit.type==='B01'&&unit.core===unit11&&!unit.job&&
  !unit.yield06&&!unit.yield07&&unit.wh>66)
 const {id,sector,bin}=row
 return restore11(s,{signed:s.stock11?.signed||[],trip:{id,sector,bin,t:0,base:unit.wh,core:unit11,owner:'舰长',hold:''}})
}
export function sign11(s){
 const {signed,trip}=restore11(s,s.stock11)
 check(trip&&!trip.hold&&trip.t===stroke11(trip).end)
 return {signed:[...signed,trip.id]}
}
