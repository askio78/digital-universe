// Concept allocation. Each ring has two radial floors with 48 bays per floor.
export const front=[['住舱',40],['餐饮与公共活动',12],['医疗与卫生',8],['补给与储物',8],['生命保障',8],['机动余量',4]]
export const aft=[['种植与培育',36],['水气循环',16],['食品与储备',12],['生产与维修',8],['机动余量',8]]
export function allocation(crew){
 const fit=list=>list.map(([title,n],i)=>[title,Math.ceil(crew/(list===front&&!i?8:320/n))])
 return [fit(front),fit(aft)]
}
export function planner(dialog){
 dialog.querySelector('#modulePlan').innerHTML='<b>3.6 米<br>走道</b>'+Array.from({length:8},(_,n)=>'<span>单人舱 '+(n+1)+'</span>').join('')
 const input=dialog.querySelector('input'),results=dialog.querySelector('article')
 function render(){
  if(!input.value||!input.validity.valid){results.textContent='请输入 1 至 1200 之间的整数';return}
  const crew=Number(input.value)
  const tables=allocation(crew),colors=['#52c6cc','#eda467','#728fd7','#bda7d7','#85bda9','#66849d']
  const used=tables.map(rows=>rows.reduce((s,[,n])=>s+n,0))
  const deficit=used.reduce((s,v)=>s+Math.max(0,v-80),0)
  results.innerHTML='<strong>'+(deficit?'按现有分区还缺 '+deficit+' 个舱段':'按草案可排下 '+crew+' 人的空间需求')+'</strong><p>需规划 '+(used[0]+used[1])*192+' 平方米，双环可分配 30,720 平方米。每环另留 16 个舱段给辐条、转接与检修。</p>'+
   tables.map((rows,i)=>'<h3>'+['前环 · 居住','后环 · 生态与工业'][i]+'　'+used[i]+' / 80 段</h3><div class="bar">'+rows.map(([,n],j)=>'<span style="width:'+n/Math.max(80,used[i])*100+'%;background:'+colors[j]+'"></span>').join('')+'</div><div class="legend">'+rows.map(([name,n],j)=>'<span><i style="background:'+colors[j]+'"></i>'+name+' '+n+' 段</span>').join('')+'</div>').join('')+
   '<p>住舱共 '+tables[0][0][1]+' 段，按每段 8 间单人舱，可排 '+tables[0][0][1]*8+' 个床位。每间毛面积 15 平方米，余下 72 平方米用于走道、隔墙和管线。</p>'
 }
 input.oninput=render
 for(const b of dialog.querySelectorAll('[data-people]'))b.onclick=()=>{input.value=b.dataset.people;render()}
 render()
}
