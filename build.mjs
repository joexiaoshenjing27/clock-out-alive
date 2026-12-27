import {copyFile, mkdir, readdir, readFile, writeFile} from 'node:fs/promises'
import {build} from 'esbuild'

await mkdir('dist',{recursive:true})
for(const file of await readdir('art'))await copyFile('art/'+file,'dist/'+file)
await copyFile('style.css','dist/style.css')
let html=await readFile('index.html','utf8')
if(process.env.ROOM_BASE)html=html.replace('__PORT_8765__',process.env.ROOM_BASE.trim())
await writeFile('dist/index.html',html)
await build({entryPoints:['client.mjs'],bundle:true,target:'es2020',minify:true,outfile:'dist/game.js'})
