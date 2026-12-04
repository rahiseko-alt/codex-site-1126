import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { page, pages, catalogPage, detailPage } from './site/pages.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const output = process.env.BUILD_DIR ? resolve(process.env.BUILD_DIR) : join(root, 'dist');
const catalog = JSON.parse(await readFile(join(root, 'site/assets/catalog.json'), 'utf8'));

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(join(root, 'site/assets'), join(output, 'assets'), { recursive: true });

const expected = new Set((await readFile(join(root, 'docs/routes.txt'), 'utf8')).trim().split('\n'));
const routes = new Map(Object.entries(pages));
for (const [type, entries] of Object.entries(catalog)) {
  routes.set('/en/' + type, catalogPage(type, entries));
  for (const record of entries) {
    routes.set('/en/' + type + '/' + record.slug, detailPage(type, record, entries));
  }
}
if (routes.size !== expected.size || [...routes.keys()].some(route => !expected.has(route))) {
  throw new Error('The generated paths differ from the source route inventory.');
}
for (const [route, data] of routes) {
  const target = join(output, route.slice(1), 'index.html');
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, page(data.title, data.main, route, data.newsletter));
}
await writeFile(join(output, 'index.html'), '<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=/en/"><title>Canopy Quarter</title><a href="/en/">Open the English presentation</a></html>');
console.log('Built ' + routes.size + ' English routes.');
