// A fixed catalogue: urgency, caller-supplied rank and a previous reply
// cannot widen a specific grant. No device function lives in this module.
export const actions=Object.freeze(Object.fromEntries([
 ['scan',1,'R02 · 01 架复查','R02','仓储巡检车'],
 ['ant',1,'L04 · 固定梯级巡检','BOT','G04 与 L04'],
 ['guard',1,'M02 · 02 号板巡查','FORGE','G02 机务岗'],
 ['medical',1,'AS · 双人护送预备','MED','G04 与 G07'],
 ['cool',2,'Z · 备用冷却 60 秒','GRID','Z 热控器'],
 ['reserve',3,'A · 储备冷却 180 秒','GRID','A 热控器'],
 ['depart',3,'01 · 离泊申请','BERTH','中央 01'],
 ['control',4,'指挥权与人工接管','BR','舰长']
].map(([id,rank,title,source,owner])=>[id,Object.freeze({id,rank,title,source,owner})])))
export function permission(req,c){
 const spec=Object.hasOwn(actions,req.kind)&&actions[req.kind],t=c.now
 if(!spec||!Number.isFinite(t)||!Number.isSafeInteger(req.id)||req.id<=0)return '无效工单'
 if(req.actor!=='ZEUS')return req.actor==='ATHENA'?'雅典娜只直报':'拒绝代行'
 if(spec.rank===4)return '舰长专属'
 if(req.kind==='depart')return '01 仅有试验泊位 · 禁止出航'
 if(c.manual||c.paused||c.check)return '已暂停 · 等待舰长交回'
 if(!c.online)return '宙斯保安或停用'
 if(!c.fresh||!Number.isFinite(req.at)||req.at>t||t-req.at>=120)return '资料或工单过期'
 if(req.epoch!==c.epoch)return '授权已撤销'
 if(spec.rank===1)return c.routine?'':'常规授权已收回'
 if(!c.review)return '等待独立复核'
 if(!c.link)return '失联 · 不得升级'
 const g=spec.rank===2?c.grant:c.approval
 if(!g||g.kind!==spec.id||g.epoch!==c.epoch||g.by!=='舰长'||g.left!==1||
    !Number.isFinite(g.end)||g.end<=t||!Number.isFinite(g.at)||g.at>t||
    g.end-g.at>(spec.rank===2?300:60)||spec.rank===3&&(g.id!==req.id||g.at<req.at))
   return spec.rank===2?'须有 5 分钟内的单次预授权':'等待舰长逐单批准'
 return ''
}
export function grant(kind,now,epoch,id){
 if(kind!=='cool'&&kind!=='reserve')return null
 return {kind,at:now,end:now+(kind==='cool'?300:60),epoch,by:'舰长',left:1,id}
}
