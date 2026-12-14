import {build} from 'vite'
import fs from 'node:fs'
const {output}=await build({build:{write:false,rollupOptions:{output:{inlineDynamicImports:true,format:'iife'}}}})
const code=output.find(f=>f.type==='chunk').code
const css=fs.readFileSync('src/style.css','utf8')
fs.writeFileSync('Play.html',fs.readFileSync('index.html','utf8').replace(/<script.*<\/script>/,()=>'<script>window.heroData="'+fs.readFileSync('public/hero.glb').toString('base64')+'"</script><style>'+css+'</style><script>'+code.replaceAll('</script','<\\/script')+'</script>'))
