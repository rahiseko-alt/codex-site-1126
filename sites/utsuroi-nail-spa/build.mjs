import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const output = new URL('./dist/', import.meta.url);
await rm(output, { recursive: true, force: true });
await cp(new URL('./site/', import.meta.url), output, { recursive: true });

const shell = await readFile(new URL('./templates/shell.html', import.meta.url), 'utf8');
const pages = [
  { title: '東京・代々木上原のネイル＆スパ', template: 'home', directory: './' },
  { title: '施術一覧', template: 'services', directory: './services/' },
];
for (const page of pages) {
  const content = await readFile(new URL(`./templates/${page.template}.html`, import.meta.url), 'utf8');
  const directory = new URL(page.directory, output);
  await mkdir(directory, { recursive: true });
  const html = shell.replace('<!-- page-title -->', page.title).replace('<!-- page-content -->', content);
  await writeFile(new URL('index.html', directory), html);
}
