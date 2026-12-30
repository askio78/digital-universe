import {stamp} from './olympus/release.js'
import {build} from 'esbuild'
import {checkProgram} from './workbench/program.mjs'
import fs from 'node:fs'
const b=await build({entryPoints:['olympus/view.js'],bundle:true,minify:true,metafile:true,write:false,legalComments:'none'})
checkProgram(b.metafile.inputs)
fs.writeFileSync('../../assets/olympus/index.html',stamp(fs.readFileSync('olympus/index.html','utf8')).replace('/*JS*/',()=>b.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))+'<!-- Three.js\n'+fs.readFileSync('node_modules/three/LICENSE')+'-->')
