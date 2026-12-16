import {build} from 'esbuild'
import fs from 'node:fs'
const b=await build({entryPoints:['workbench/workbench.js'],bundle:true,minify:true,write:false,legalComments:'none'})
fs.writeFileSync('../../assets/astra/Keel.html',fs.readFileSync('workbench/index.html','utf8').replace('/*JS*/',()=>b.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))+'<!-- Three.js\n'+fs.readFileSync('node_modules/three/LICENSE')+'-->')
