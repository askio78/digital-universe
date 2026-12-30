// Parse real ESM import/re-export declarations without running the game or its browser code.
// Node 24: node --experimental-vm-modules projects/astra/olympus/acceptance/architecture.mjs
import {readFileSync, readdirSync, realpathSync} from 'node:fs'
import {dirname, join, relative, resolve, sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import vm from 'node:vm'
import {createHash} from 'node:crypto'

const script=fileURLToPath(import.meta.url)
const root=realpathSync(resolve(dirname(script),'../..'))
const local=p=>relative(root,p).split(sep).join('/')
const read=f=>readFileSync(join(root,f),'utf8')
const sha=data=>createHash('sha256').update(data).digest('hex')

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

export function inspect(){
 if(!vm.SourceTextModule)throw Error('Use Node 24 with --experimental-vm-modules')
 const graph=new Map(), source={}, deps=new Set(), entry='olympus/view.js'
 function scan(id){
  if(graph.has(id))return
  const body=read(id)
  const specifiers=new vm.SourceTextModule(body,{identifier:id}).dependencySpecifiers
  const children=new Set()
  for(const s of specifiers){
   if(!s.startsWith('.')){
    deps.add(s)
    continue
   }
   const path=realpathSync(resolve(root,dirname(id),s))
   if(!path.startsWith(root+sep))throw Error('Module outside astra: '+id+' → '+s)
   children.add(local(path))
  }
  graph.set(id,[...children].sort())
  source[id]={bytes:Buffer.byteLength(body),lines:body.trimEnd().split('\n').length,sha256:sha(body)}
  for(const child of children)scan(child)
 }
 scan(entry)
 const files=[...graph.keys()].sort()
 const reviews=files.filter(f=>f.startsWith('reviews/'))
 const tests=[],unreached=[]
 for(const f of readdirSync(join(root,'olympus')).sort()){
  if(f.endsWith('.test.js'))tests.push(f)
  else if(f.endsWith('.js')&&!graph.has('olympus/'+f))unreached.push(f)
 }
 const report={
  modules:files.length,imports:files.reduce((n,f)=>n+graph.get(f).length,0),
  entryImports:graph.get(entry).length,entryLines:source[entry].lines,tests:tests.length,
  cycles:cycles(graph),reviews,reviewFolders:new Set(reviews.map(dirname)).size,
  large:files.filter(f=>source[f].lines>500).map(f=>[f,source[f].lines]),
  unreached,packages:[...deps].sort(),bundleInputBytes:files.reduce((n,f)=>n+source[f].bytes,0)
 }
 return {report,files:Object.fromEntries(files.map(f=>[f,{...source[f],imports:graph.get(f)}]))}
}
if(process.argv[1]&&realpathSync(process.argv[1])===script){
 const data=inspect()
 if(data.report.cycles.length)process.exitCode=1
 console.log(JSON.stringify(process.argv.includes('--json')?data:data.report,null,2))
}
