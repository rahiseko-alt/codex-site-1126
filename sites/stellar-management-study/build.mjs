import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'vite';
import { secondaryRoutes } from './secondary.mjs';

await build();
const html=await readFile('dist/index.html','utf8');
for(const route of new Set(secondaryRoutes)){
  if (route==='/') continue;
  const folder='dist'+route.replace(/\/$/,'');
  await mkdir(folder,{recursive:true});
  await writeFile(folder+'/index.html',html);
}
