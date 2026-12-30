import {mkdirSync,copyFileSync,readFileSync,readdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
const files=['index.html','style.css','app.mjs','model.mjs','sw.js','manifest.webmanifest','icons/logo.svg','icons/icon-192.png','icons/icon-512.png'];
function list(dir,base=dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const p=resolve(dir,e.name);if(e.isSymbolicLink())throw Error('symlink');return e.isDirectory()?list(p,base):[p.slice(base.length+1)]})}
mkdirSync('dist',{recursive:true}); if(list(resolve('dist')).some(f=>!files.includes(f)))throw Error('Unexpected dist content; use a clean checkout');
for(const f of files){mkdirSync(dirname('dist/'+f),{recursive:true});copyFileSync(f,'dist/'+f);if(!readFileSync(f).equals(readFileSync('dist/'+f)))throw Error('byte mismatch '+f)}
console.log('Verified '+files.length+' static runtime files');
