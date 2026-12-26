// V0.46.0: one sealed ore lot and one optional E02 insert. Weights are decikilograms.
// Water and solids share addresses, never their yield, tank FIFO or transfer receipts.
import {classify} from './quarantine.js'
import {refining} from './refining.js'
import {receive,shelves} from './warehouse.js'
import {commissioned} from './hangars.js'
import {check} from './flowLedger.js'
export const kinds=['accept','metal','tail','filter']
export const holds={stop:'人工锁止',power:'供电不足',heat:'热控保护',access:'局部隔离',spin:'后环失步',restart:'读档保位',
 seal:'密封异常',weigh:'称量不符',block:'接收端阻塞',conflict:'库存已变化',dock:'泊位不符',storage:'未能持久化',busy:'货轨占用'}
export const atBay=id=>commissioned.find(x=>x.id===id)
export const sample=(id,home,metal=76,ice=3)=>({id,home,metal,ice,seal:true,gross:200,tare:40})
export const kg=q=>(q/10).toFixed(1)
const integer=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi
const exact=(a,b)=>!!a&&Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(k=>a[k]===b[k])
export function assay(box){
 check(box&&typeof box.id==='string'&&/^ORE-[a-z0-9-]{1,44}$/i.test(box.id)&&atBay(box.home),'来料编号或泊位无效')
 check(box.gross===200&&box.tare===40,'毛重或皮重异常')
 check(box.seal===true&&integer(box.metal,0,100)&&integer(box.ice,0,100-box.metal)&&classify(box).lane===1,'Q01 转 C 隔离 · 禁止进 B 线')
 check(exact(box,sample(box.id,box.home,box.metal,box.ice)),'来料字段不符')
 const product=refining(24,1,box).product
 // A separate residue scale, not an adjustment to close an unexplained gap.
 const tail=Math.round((box.gross-box.tare)*(100-box.metal)/100)
 return {product,tail,loss:0,seal:''}
}
export function weigh(box,scale){
 const {product}=assay(box)
 check(scale&&integer(scale.product,1,160)&&integer(scale.tail,0,160)&&integer(scale.loss,0,160)&&scale.product===product&&
  scale.product+scale.tail+scale.loss===box.gross-box.tare,'称量差 · 冻结复秤')
 check(scale.seal===(scale.loss?'LOSS-'+box.id:''),'损耗须有对应封存记录')
 check(exact(scale,{product,tail:scale.tail,loss:scale.loss,seal:scale.seal}),'秤单异常')
 return scale
}
export function reserve(rows,preferred=4){
 check(integer(preferred,1,8),'仓区无效')
 for(let i=0;i<8;i++){
  const sector=1+(preferred-1+i)%8,q=shelves(rows,sector,1)
  if(!q.full)return {sector,m:q.targets[0].i,r:q.targets[1].i,at:rows.length}
 }
 throw Error('八区无成对空位 · 保持上游封签')
}
export function capture(s,box){
 assay(box)
 const old=s.ore?.box
 if(old){check(exact(old,box),'单批上限或重号冲突 · 保留原单');return false}
 check(!s.cargo&&!s.ore?.job&&!s.order&&!s.r02?.some(r=>r.id===box.id),'舱位占用或来料重号')
 s.ore={...s.ore,box:{...box},slot:reserve(s.r02||[])}
 return true
}
export const rowFor=(o)=>({id:o.box.id,sector:o.slot.sector,lane:1,product:o.scale.product,bin:o.slot.m,tail:o.scale.tail})
export function insert(s,scale){
 const o=s.ore,rows=s.r02||[]
 weigh(o.box,scale)
 if(o.stock){check(exact(o.scale,scale),'回执冲突');return false}
 check(exact(o.slot,reserve(rows))&&!rows.some(r=>r.id===o.box.id),'双位预约已失效')
 const row=rowFor({...o,scale})
 const next=receive(rows,row)
 check(next!==rows,'批次重号')
 s.r02=next;o.scale={...scale};o.stock=o.box.id+'-MR'
}
export function rowAt(s){
 const o=s.ore,r=s.r02?.[o?.slot?.at]
 check(r&&r.id===o.box.id&&r.lane===1&&r.sector===o.slot.sector&&r.bin===o.slot.m&&r.product===o.scale.product&&r.tail===o.scale.tail,'货位或称量已变更')
 return r
}
export function issue(s,k){
 const o=s.ore
 check(o?.stock&&['metal','tail'].includes(k),'未完成双盘锁止')
 const r=rowAt(s),name=k==='metal'?'issued':'residueAt',q=k==='metal'?r.product:r.tail
 check(!o[k]&&!r[name]&&(k!=='tail'||o.metal),'先验精矿或已签收')
 o[k]={id:r.id+'-'+k,mass:q,at:s.r02.length}
 r[name]=o[k].at
}
// Structural validations run on every import. No V1–4 rows can introduce ore.
export function restoreOre(s,o,validateJob){
 check(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>['box','slot','scale','stock','metal','tail','filter','job'].includes(k)),'矿物清单异常')
 const rows=s.r02||[],minerals=rows.filter(r=>r.lane===1)
 if(o.box){
  assay(o.box)
  const n=o.slot?.at
  check(integer(n,0,rows.length)&&exact(o.slot,reserve(rows.slice(0,n))),'预占双位不符')
  if(o.stock){
   weigh(o.box,o.scale)
   check(minerals.length===1&&o.stock===o.box.id+'-MR'&&o.slot.at<rows.length)
   const r=rows[n]
   check(exact(r,rowFor(o)),'矿石回执不符')
   for(const k of ['metal','tail'])if(o[k]!==undefined){
    const a=o[k]?.at
    check(integer(a,k==='tail'?o.metal?.at:n+1,rows.length)&&exact(o[k],{id:r.id+'-'+k,mass:k==='metal'?r.product:r.tail,at:a}),'出库记录不符')
    r[k==='metal'?'issued':'residueAt']=a
   }
  }else check(!minerals.length&&n===rows.length&&!s.cargo&&!rows.some(r=>r.id===o.box.id),'来料与在库冲突')
 }else check(!minerals.length&&!o.slot&&(o.filter||o.job?.kind==='filter'))
 if(!o.stock)check(['stock','scale','metal','tail'].every(k=>o[k]===undefined))
 if(o.filter!==undefined)check(s.recovered?.[1]>=1&&exact(o.filter,filterReceipt()),'E02 领用来源不符')
 if(o.job!==undefined)validateJob(s,o.job)
 return o
}
export const filterReceipt=()=>({id:'W06-E02-1',shell:1,core:1,witness:'E02-1-R'})
