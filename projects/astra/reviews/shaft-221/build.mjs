import {build} from 'esbuild'
import {readFileSync as read, writeFileSync as write, mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
import {readShip} from '../holo-214/extract.mjs'
import {passages} from '../../olympus/passages.js'
import {crewScenario} from './model.js'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const base='../../../../',utf=f=>read(f,'utf8'),dst=resolve(process.env.OUT||base+'docs/olympus/shaft-221')
mkdirSync(dst,{recursive:true})
const model=process.env.SHIP||base+'assets/olympus/Olympus-01.glb'
const {raw,sha}=process.env.MESH?JSON.parse(utf(process.env.MESH)):await readShip(model)
assert.equal(sha,'37aad92d6c8b6d111c0506ec2cffcf081134fd1a9edf091bd4a81ee1934daf53')
assert.equal(sha,createHash('sha256').update(read(model)).digest('hex'))
const map=passages(undefined,undefined,true,true,true)
const posts=crewScenario.map(([,id])=>{const {x,z,name}=map.nodes.get(id);return {x,z,name,id}})
// Expose the two private medical factories only to this in-memory review build.
const out=await build({absWorkingDir:process.cwd(),entryPoints:['viewer.js'],bundle:true,write:false,format:'iife',target:'es2022',minify:true,legalComments:'none',
 plugins:[{name:'review-only',setup(b){
  b.onLoad({filter:/[/\\]medicalScenes\.js$/},({path})=>({contents:utf(path)+'\nexport {party,door}\n',loader:'js'}))
 }}]})
const html=utf('shell.html').replace('/*STYLE*/',()=>utf('theme.css')+'\n').replace('/*MODEL*/',()=>JSON.stringify(raw)).replace('/*POSTS*/',()=>JSON.stringify(posts))
 .replace('/*CODE*/',()=>out.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))+
 '\n<!--\n'+['../../node_modules/three/LICENSE',base+'LICENSE',base+'LICENSE-ASSETS.md'].map(utf).join('\n').replaceAll('--','- -')+'\n-->\n'
write(dst+'/index.html',html.replace(/[ \t]+$/gm,''))
console.log('07 / standalone',html.length,sha.slice(0,10))
