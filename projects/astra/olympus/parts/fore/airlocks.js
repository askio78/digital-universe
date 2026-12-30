// Active components adopted from reviews/rescue-201/design.js (e34c121).
export const clamp=(t,a=0,z=1)=>Math.min(z,Math.max(a,t))
export const fraction=(t,a,z)=>clamp((t-a)/(z-a))
export function airlock(t){
 // One person or one braked cart per cycle. No occupant on either sill at closure.
 const f=(a,b)=>fraction(t,a,b)
 return {inner:f(0,2)-f(9,11),outer:f(17,19)-f(26,28),
  z:6.5-2.8*f(2,9)-3.7*f(19,26),message:t<2?'开内门':t<9?'进入前室':t<11?'关闭内门':t<17?'双闭 · 验气保压':t<19?'开外门':t<26?'撤向安全侧':t<28?'关闭外门':'复核回执'}
}
export function rescue(t,k=0){
 const medical=k===1,failed=k===2,persons=medical?3:6,total=medical?3:6
 const prep=medical?66:30,interval=medical?48:36,finish=prep+interval*total+24
 const active=Math.floor((t-prep)/interval),end=failed?Infinity:finish
 const phase=failed?0:clamp(t-prep-active*interval,0,28)
 const pending=failed?persons:persons-clamp(active,0,total)
 const used=failed?persons*t:persons*Math.min(t,prep)+Array.from({length:persons},(_,j)=>clamp(t-prep,0,interval*(j+1))).reduce((a,b)=>a+b,0)
 return {medical,failed,persons,total,active,phase,prep,interval,finish,pending,
  air:Math.max(0,1800-used),credit:!failed&&t>=end,
  state:failed?(t>=300?'主瓶空 · 外接供氧待确认':'出口不可用 · 清点待援'):t<prep?'核验端口与人员':active<total?(medical?['前员','担架','后员'][active]:'第 '+(active+1)+' 人')+' · '+airlock(phase).message:t<end?'核对安全侧名单':'收到清点回执'}
}
