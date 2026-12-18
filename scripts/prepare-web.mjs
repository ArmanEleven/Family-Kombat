import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd(), out=path.join(root,'www');
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(path.join(out,'icons'),{recursive:true});
for(const name of ['index.html','game-source.html','manifest.webmanifest','sw.js'])fs.copyFileSync(path.join(root,name),path.join(out,name));
fs.copyFileSync(path.join(root,'icons','family-kombat.svg'),path.join(out,'icons','family-kombat.svg'));
console.log('Prepared offline web assets in www/.');
