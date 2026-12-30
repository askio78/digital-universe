import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {readShip} from '../holo-214/extract.mjs'
import {survey} from './survey.mjs'
import {strict as assert} from 'node:assert'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const base='../../../../',utf=f=>read(f,'utf8')
const dst=resolve(process.env.OUT||base+'docs/olympus/transit-219')
mkdirSync(dst,{recursive:true})
const model=base+'assets/olympus/Olympus-01.glb'
const {raw,sha,limits,picked}=process.env.MESH?JSON.parse(utf(process.env.MESH)):await readShip(model)
assert.equal(sha,'37aad92d6c8b6d111c0506ec2cffcf081134fd1a9edf091bd4a81ee1934daf53')
assert.equal(sha,createHash('sha256').update(read(model)).digest('hex'))
const data=survey()
const out=await build({absWorkingDir:process.cwd(),entryPoints:['viewer.js'],bundle:true,write:false,format:'iife',target:'es2022',minify:true,legalComments:'none'})
const html=utf('shell.html').replace('/*STYLE*/',()=>utf('theme.css')).replace('/*MODEL*/',()=>JSON.stringify(raw)).replace('/*NET*/',()=>JSON.stringify(data)).replace('/*CODE*/',()=>out.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))+
'\n<!--\n'+['../../node_modules/three/LICENSE',base+'LICENSE',base+'LICENSE-ASSETS.md'].map(utf).join('\n').replaceAll('--','- -')+'\n-->\n'
write(dst+'/index.html',html.replace(/[ \t]+$/gm,''))
write(dst+'/network.json',JSON.stringify({sha,limits,picked,...data},null,1)+'\n')
console.log('Built standalone',html.length,data.edges.length-3,'links + 2 carriers + 1 exterior')
