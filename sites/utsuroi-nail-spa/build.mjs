import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { catalogPages } from './templates/catalog.mjs';
import { programPages } from './templates/programs.mjs';
import { infoPages } from './templates/info.mjs';
import { renderReviewSamples } from './templates/reviews.mjs';

const output = new URL('./dist/', import.meta.url);
await rm(output, { recursive: true, force: true });
await cp(new URL('./site/', import.meta.url), output, { recursive: true });

let shell = await readFile(new URL('./templates/shell.html', import.meta.url), 'utf8');
for (const asset of ['style.css', 'site.js']) {
  const content = await readFile(new URL(asset, output));
  const fingerprint = createHash('sha256').update(content).digest('hex').slice(0, 12);
  const publishedName = `${fingerprint}-${asset}`;
  await writeFile(new URL(publishedName, output), content);
  shell = shell.replace(`"/${asset}"`, `"/${publishedName}"`);
}
const pages = [
  { title: '東京・代々木上原のネイル＆スパ', path: '/', content: (await readFile(new URL('./templates/home.html', import.meta.url), 'utf8')).replace('<!-- home-review-samples -->', () => renderReviewSamples(3)) },
  ...catalogPages,
  ...programPages,
  ...infoPages,
];
const routePaths = pages.map(page => page.path);
if (new Set(routePaths).size !== pages.length) throw new Error('Duplicate build route');
for (const page of pages) {
  if (!/^\/(?:[a-z-]+(?:\/[a-z-]+)*)?$/.test(page.path)) throw new Error(`Invalid build route: ${page.path}`);
  const directory = new URL(`./${page.path.slice(1)}${page.path === '/' ? '' : '/'}`, output);
  await mkdir(directory, { recursive: true });
  const html = shell.replace('<!-- page-title -->', htmlText(page.title)).replace('<!-- page-content -->', () => page.content);
  await writeFile(new URL('index.html', directory), html);
}
await writeFile(new URL('site-routes.json', output), JSON.stringify(routePaths.sort(), null, 2) + '\n');
const formerServices = new URL('./services/', output);
await mkdir(formerServices, { recursive: true });
await writeFile(new URL('index.html', formerServices), '<!doctype html><html lang="ja"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/pages/spa-services/"><title>施術一覧</title><a href="/pages/spa-services/">施術一覧へ</a></html>');

function htmlText(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

const comparisonDir = new URL('./comparison/', output);
const comparison = JSON.parse(await readFile(new URL('data.json', comparisonDir), 'utf8'));
const comparisonPage = new URL('index.html', comparisonDir);
let comparisonHtml = await readFile(comparisonPage, 'utf8');
const headers = comparison.phases.map(phase => `<th scope="col">${htmlText(phase.title)}</th>`).join('');
const tables = comparison.groups.map(group => {
  const id = htmlText(group.id);
  const rows = group.rows.map(row => {
    const cells = row.cells.map((cell, index) => {
      const phase = comparison.phases[index];
      const route = cell.route ? ` <a href="${htmlText(phase.baseUrl + cell.route)}">ページ</a>` : '';
      const label = comparison.evidenceLabels[cell.evidence];
      const scope = index === 2 ? `<strong class="scope">${htmlText(comparison.scopeLabels[row.scope])}</strong>` : '';
      return `<td data-evidence="${htmlText(cell.evidence)}">${scope}${htmlText(cell.text)}${route}<small>【${htmlText(label)}】 ${htmlText(cell.note)}</small></td>`;
    }).join('');
    return `<tr data-scope="${htmlText(row.scope)}"><th scope="row">${htmlText(row.subject)}</th>${cells}</tr>`;
  }).join('\n');
  return `<section id="${id}"><h2 id="${id}-title">${htmlText(group.heading)}</h2>
    <p>${htmlText(group.description)}</p><div class="table-scroll" role="region" tabindex="0" aria-labelledby="${id}-title">
    <table aria-labelledby="${id}-title"><thead><tr><th scope="col">項目</th>${headers}</tr></thead>
    <tbody>${rows}</tbody></table></div></section>`;
}).join('\n');
comparisonHtml = comparisonHtml.replace('<!-- comparison-tables -->', `<p class="touch-hint">表は横にスクロールできます。</p>\n${tables}`);
await writeFile(comparisonPage, comparisonHtml);
