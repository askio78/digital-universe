// The 2.08 sources remain immutable. Add two opt-in sockets at bundle time.
import {build} from 'esbuild'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=name=>readFileSync(name,'utf8')
const base='../flagship-208/'
const pinned={
 room:'1f1f635ebeab6fd258be336d787889734e0c43bb64ba46691a69a3943dfa268a',
 systems:'bdc5c8e2bfc86e1925ce1c084dc7807348d4845a2e443be191f31cf87b975fb5',
 design:'d62deedc0331ddfb7562ca0b64ad3ec60794d9e1eb1cb099e062d34b405d14ea',
 viewer:'cd25700e27f2b86bae04eb8e855b6e59da2100c56c69cfd16fb92a0e48e34685'
}
for(const k in pinned)assert.equal(createHash('sha256').update(read(base+k+'.js')).digest('hex'),pinned[k])
let room=read(base+'room.js')
function edit(a,b){
 assert.equal(room.split(a).length,2,a)
 room=room.replace(a,b)
}
edit('export function build(k){','export function build(k,wall=false){')
edit('function sideWalls(g,k){','function sideWalls(g,k,wall){')
edit('sideWalls(g,k);','sideWalls(g,k,wall);')
// Keep the original steel ribs, lining backplate and overhead knee braces.
edit('   box(g,midnight,d*8.724','   if(!wall||j>=2){\n   box(g,midnight,d*8.724')
edit('   if(D){\n    box(g,chrome,d*8.418','   }\n   if(D){\n    if(!wall||j!==1){\n    box(g,chrome,d*8.418')
edit('    beam(g,[8.47*d,','    }\n    beam(g,[8.47*d,')
edit('if(j<5)nameplate','if(j<5&&(!wall||j>=2))nameplate')
edit('const dials=boards(g,D)','const dials=wall?fit(g,boards):boards(g,D)')
const adapter={name:'side-wall-review',setup(b){
 b.onLoad({filter:/flagship-208\/room\.js$/},()=>({contents:"import {fit} from '../bulkhead-209/wall.js'\n"+room,loader:'js'}))
}}
const bundle=await build({absWorkingDir:process.cwd(),entryPoints:['viewer.js'],bundle:true,write:false,format:'iife',target:'es2022',minify:true,legalComments:'none',plugins:[adapter]})
const credits=['../../node_modules/three/LICENSE','../../../../LICENSE','../../../../LICENSE-ASSETS.md']
const dir='../../../../docs/olympus/bulkhead-209/'
const poster=dir+'poster.jpg'
const preview=existsSync(poster)?'#loading{background:linear-gradient(#06122066,#061220c4),center/cover no-repeat url(data:image/jpeg;base64,'+readFileSync(poster).toString('base64')+')}':''
const out=read('shell.html').replace('/*CSS*/',()=>read('review.css')+preview)
 .replace('/*JS*/',()=>bundle.outputFiles[0].text.replace(/[ \t]+$/gm,'').replace(/<\/script/gi,'<\\/script'))+
 '\n<!--\n'+credits.map(read).join('\n').replaceAll('--','- -')+'\n-->\n'
writeFileSync(dir+'index.html',out)
console.log('D+ 2.09 · '+Buffer.byteLength(out)+' bytes')
