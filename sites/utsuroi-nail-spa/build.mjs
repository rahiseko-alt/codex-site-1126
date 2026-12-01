import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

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
