import {copyFile, mkdir, readdir} from 'node:fs/promises'
import {build} from 'esbuild'

await mkdir('dist',{recursive:true})
for(const file of await readdir('art'))await copyFile('art/'+file,'dist/'+file)
for(const file of ['index.html','style.css'])await copyFile(file,'dist/'+file)
await build({entryPoints:['client.mjs'],bundle:true,target:'es2020',minify:true,outfile:'dist/game.js'})
