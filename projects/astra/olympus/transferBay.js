// Seconds from launch command. Reverse the empty outbound path on recall.
// Once the capsule seals, finishing the isolated transfer is mandatory.
export const sealTime=11,cycleTime=31
export function bayState(t){
 const ramp=(start,end,x=t)=>{
  const v=Math.min(1,Math.max(0,(x-start)/(end-start)))
  return v*v*(3-2*v)
 }
 const path=Math.min(t,Math.max(0,19-t),8)
 const door=ramp(0,1.4,path),lift=ramp(1.4,3.4,path)
 const latch=ramp(3.4,4,path),fly=ramp(4,8,path)
 const outer=ramp(21,22)-ramp(23,24),inner=ramp(26,27)-ramp(28,29)
 const pressure=101*(ramp(24.5,26)-ramp(29,31))
 const stage=[
  [1.4,'开启腹门'],[3.4,'托架下降'],[4,'释放锁爪'],[8,'前往冰脉'],
  [9,'采冰臂展开'],[9.46,'双钳咬合'],[10.48,'回收冰芯'],[11,'取样封装'],[15,'无人机回收'],[15.6,'机械锁定'],[17.6,'托架上升'],
  [18.55,'关闭腹门'],[19,'接货臂对接'],[21,'转运样品筒'],[22,'开启外闸'],[23,'送入气闸'],
  [24,'关闭外闸'],[24.5,'隔离检查'],[26,'气闸复压'],[27,'开启内闸'],
  [28,'送入 S01'],[29,'关闭内闸'],[31,'气闸泄压']
 ].find(([end])=>t<end)?.[1]||'转运完成'
 return {door,lift,latch,fly,inner,outer,pressure,stage,
  park:1-ramp(17.7,19),drop:ramp(19,19.25),slide:ramp(19.25,20),cross:ramp(20,21),raise:ramp(22,22.65),deliver:ramp(27,28)}
}
