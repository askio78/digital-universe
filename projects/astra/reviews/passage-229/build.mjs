import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {atlas,flight} from './extract.mjs'
import {audit} from './check.mjs'
import {strict as assert} from 'node:assert'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const base='../../../../',utf=f=>read(f,'utf8')
const dst=resolve(process.env.OUT||base+'docs/olympus/passage-229')
mkdirSync(dst,{recursive:true})
const mesh=process.env.MESH?JSON.parse(utf(process.env.MESH)):await atlas(process.env.SHIP)
assert.equal(mesh.flight,flight)
const hash=createHash('sha256').update(mesh.blob).digest('hex')
assert.equal(hash,'1bc6cf71471e25340afa170b5e7cfc7ef91dc10d095ec5958c61d943c34d093b')
const {data,checks}=audit()
const out=await build({absWorkingDir:process.cwd(),entryPoints:['viewer.js'],bundle:true,write:false,format:'iife',target:'es2022',minify:true,legalComments:'none'})
const html=utf('shell.html').replace('/*STYLE*/',()=>utf('theme.css')).replace('/*NET*/',()=>JSON.stringify({data,checks,blob:mesh.blob}).replaceAll('<','\\u003c')).replace('/*CODE*/',()=>out.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))+
'\n<!--\n'+['../../node_modules/three/LICENSE',base+'LICENSE',base+'LICENSE-ASSETS.md'].map(utf).join('\n').replaceAll('--','- -')+'\n-->\n'
write(dst+'/index.html',html.replace(/[ \t]+$/gm,''))
write(dst+'/checks.json',JSON.stringify({...checks,flight,mesh:hash,triangles:Object.values(mesh.counts).reduce((a,b)=>a+b)},null,1)+'\n')
console.log('Standalone',html.length,checks.frames,checks.modes.length,checks.linked.length)
