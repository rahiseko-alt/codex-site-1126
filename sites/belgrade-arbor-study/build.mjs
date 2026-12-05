import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'vite';
import { secondaryRoutes } from './secondary.mjs';

await build();
const entry = await readFile('dist/index.html', 'utf8');
for (const route of new Set(['/en', ...secondaryRoutes])) {
  const directory = 'dist'+route;
  await mkdir(directory, { recursive: true });
  await writeFile(directory+'/index.html', entry);
}
