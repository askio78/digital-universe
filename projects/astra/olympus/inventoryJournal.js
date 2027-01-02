// Once a real side transfer starts, fork V2 atomically, preserving V1 for archived builds.
// Recheck the last accepted bytes UNDER the origin lock, not when opening a panel.
export const stockKey='olympus.water.v1'
export const intakeKey='olympus.water.v2'
export const pilotKey='olympus.water.v3'
export const flowKey='olympus.water.v4'
export const oreKey='olympus.water.v5'
export const forgeKey='olympus.water.v6'
export const custodyKey='olympus.water.v7'
const keys=[stockKey,intakeKey,pilotKey,flowKey,oreKey,forgeKey,custodyKey]
export function journal(read,notice,storage=()=>globalThis.localStorage,locks=globalThis.navigator?.locks){
 let expected=null,pending=null,writing=false,reason='',level=0,target=0
 function fail(message){
  pending=null
  if(!reason){reason=message;notice(message)}
  return false
 }
 const conflict='另一页面已更新库存。本页停止写入，请先导出本页进度，再刷新。'
 const offline='本地存储不可用。本页进度仍可导出。'
 try{
  for(let i=keys.length-1;i>=0;i--){
   expected=storage().getItem(keys[i])
   if(expected!==null){level=target=i;break}
  }
  if(expected!==null)read(expected)
 }catch{reason='存储不可用或原存档异常。已保护原档，本页进度请单独导出。'}
 function check(){
  if(reason)return false
  try{return storage().getItem(keys[level])===expected&&keys.slice(level+1).every(k=>storage().getItem(k)===null)||fail(conflict)}
  catch{return fail(offline)}
 }
 function commit(){
  if(pending===null||!check())return
  const next=pending;pending=null
  try{
   storage().setItem(keys[target],next)
   level=target
   expected=next
   check()
  }catch{fail(offline)}
 }
 function flush(){
  if(writing||pending===null||reason)return
  if(!locks?.request){commit();return}
  writing=true
  // Jobs can advance several times while waiting. Persist the newest complete snapshot.
  try{
   locks.request(stockKey,{mode:'exclusive'},commit)
    .catch(()=>fail(offline)).finally(()=>{writing=false;flush()})
  }catch{writing=false;fail(offline)}
 }
 function write(next,extended=false,pilot=false,flow=false,ore=false,forge=false,custody=false){
  if(!check())return false
  target=Math.max(target,custody?6:forge?5:ore?4:flow?3:pilot?2:extended?1:0)
  pending=next;flush()
  return !reason
 }
 return {check,write,extended:()=>target>=1,generation:()=>target+1,conflict:()=>reason===conflict,available:()=>!reason,message:()=>reason,busy:()=>pending!==null}
}
