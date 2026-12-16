import {build} from 'esbuild'
import fs from 'node:fs'
const b=await build({entryPoints:['olympus/view.js'],bundle:true,minify:true,write:false,legalComments:'none'})
fs.writeFileSync('../../assets/olympus/index.html',fs.readFileSync('olympus/index.html','utf8').replace('/*JS*/',()=>b.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))+'<!-- Three.js\n'+fs.readFileSync('node_modules/three/LICENSE')+'-->')
