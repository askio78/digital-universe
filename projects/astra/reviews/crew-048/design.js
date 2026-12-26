// Review 1.92 • Names change without renumbering a person, room or duty.
import {roster as first,duty as watch} from '../gaia-048/design.js'
export {palette,depts,shifts,budget,rescue} from '../gaia-048/design.js'
const origin=[
 ['陆遥','中国','值班时复诵气密清单','交接时逐项读回'],
 ['卢卡斯·席尔瓦','巴西','复查工单与热控','检修完给工蚁擦镜头'],
 ['佐藤美咲','日本','抽验 E02 的回水','晚饭后记录新叶'],
 ['奥马尔·哈桑','埃及','检查应急瓶与担架','带新人熟悉疏散标志'],
 ['丹尼尔·威尔逊','加拿大','核对航线和调度','喜欢在舷窗边读书'],
 ['格蕾丝·卡马乌','肯尼亚','检查左舷系留状态','收工前给工具归位'],
 ['阿琼·帕特尔','印度','核验 LC-01 封签','习惯给临时物资贴签'],
 ['埃莱娜·加西亚','西班牙','检查急救包与集合点','午休前整理值班笔记'],
 ['安娜·韦伯','德国','监督泵组和机电维护','早餐时看前一班的电量表'],
 ['金俊昊','韩国','代值舰桥，暂停机务','喜欢观察飞行甲板'],
 ['索菲娅·罗哈斯','智利','盘点 S04 余量','和交班同事核对餐单'],
 ['诺亚·威廉姆斯','新西兰','核对育苗批次与餐食','习惯保留一份种植日志']]
export const roster=first.map((r,i)=>({...r,name:origin[i][0],country:origin[i][1],assignment:origin[i][2],habit:origin[i][3],post:r.id==='G10'?'bridge':r.post}))
export const duty=(r,h)=>watch(r,h)
export const clamp=x=>Math.max(0,Math.min(1,x))
export function ease(x){const u=clamp(x);return u*u*(3-2*u)}
export const chassis=['W01','B01','L02','L04','T01']
export const types=['磁吸四轮','平衡球轮','双足操作','四足越障','舱外推进']
// Candidate allocation includes operating units. Roles W01–W06 are not a headcount.
export const countPlan=[[6,1,1,1,1],[7,2,2,1,1],[8,3,2,2,1]]
export const watts=[90,60,110,120,150]
export function loadPlan(n,low=false){
 const available=low?0:2, waiting=countPlan[n].reduce((a,x)=>a+x)
 const full=countPlan[n].reduce((sum,x,i)=>sum+x*watts[i],0)
 return {full,waiting,available,charge:available*180,heat:available*27}
}
export const cover={arc:31.5,clear:3.6,lane:1.4,depth:1.5,pocket:1.6,stop:2.57,width:.65}
// 14 s local demonstration. Release follows a measured vacancy AND a lock acknowledgement.
export function alertFrame(t,mode=0){
 const noBrake=mode===1,noReceipt=mode===2
 const z=noBrake?.04:.04+(cover.stop-.04)*ease((t-1)/3.7)
 const empty=z-.45>=cover.clear/2,locked=empty&&t>=4.7&&!noReceipt
 const permit=locked&&t>=5.3
 const x=-4+8*(permit?clamp((t-5.3)/8):0)
 const stage=t<1?'警报 · 切断普通派工':noBrake?'故障 · 原地停机，禁止放行':!empty?'后退 · 清出主通道':noReceipt?'缺少驻车回执 · 禁止放行':!permit?'复核 · 位置及锁止':x>=4?'担架离开示范段 · 继续封锁':'放行 · 担架优先'
 return {x,z,empty,locked,permit,stage}
}
export function meal(t){
 const z=cover.stop-2.38*(ease(t/3)-ease((t-8)/4))
 const home=t>=12
 const hello=Math.max(0,Math.min(5,t-3))
 return {z,home,hello,stage:t<3?'离座 · 空载接近':t<6.2?'向美咲挥手 · 舰员回应':t<8?'确认餐位 · 面屏回应':!home?'返回墙侧泊位':'归位 · 休眠待命'}
}
export function freightTime(t,held=false){return held?Math.min(8,t):t}
export const powerFrame=(t,mode)=>({docked:t>=5,charging:mode!==2&&t>=6,watts:mode!==2&&t>=6?180:0})
