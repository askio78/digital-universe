// Verify actual esbuild inputs before writing the standalone page. Never import the game here.
// A strongly connected component of size 1 is a cycle only if it imports itself.
export function cycles(graph){
 const index=new Map(), low=new Map(), stack=[], active=new Set(), found=[]
 function visit(id){
  index.set(id,index.size)
  low.set(id,index.get(id))
  stack.push(id)
  active.add(id)
  for(const next of graph.get(id)){
   if(!index.has(next)){
    visit(next)
    low.set(id,Math.min(low.get(id),low.get(next)))
   }else if(active.has(next))low.set(id,Math.min(low.get(id),index.get(next)))
  }
  if(index.get(id)!==low.get(id))return
  const group=[]
  do{
   const v=stack.pop()
   active.delete(v)
   group.push(v)
  }while(group.at(-1)!==id)
  if(group.length>1||graph.get(id).includes(id))found.push(group.sort())
 }
 for(const k of graph.keys())if(!index.has(k))visit(k)
 return found.sort()
}

export function checkProgram(inputs){
 const graph=new Map()
 for(const [file,{imports}] of Object.entries(inputs)){
  if(file.startsWith('node_modules/'))continue
  if(!file.startsWith('olympus/')&&!['package.json','workbench/ship.js','workbench/space.js'].includes(file))
   throw Error('未登记的运行依赖 '+file)
  if(file.startsWith('olympus/acceptance/')||file.endsWith('.test.js'))
   throw Error('测试代码进入运行页 '+file)
  graph.set(file,imports.filter(e=>!e.external&&!e.path.startsWith('node_modules/')).map(e=>e.path))
 }
 const bad=cycles(graph)
 if(bad.length)throw Error('循环依赖 '+bad.map(group=>group.join(', ')).join(' / '))
 return graph
}
