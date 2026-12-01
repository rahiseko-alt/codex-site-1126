const output = document.querySelector('#comparison-tables');
const changeFilter = document.querySelector('#change-filter');
const evidenceFilter = document.querySelector('#evidence-filter');
const results = document.querySelector('#results');
const uncertain = new Set(['unverified', 'ambiguous', 'inferred']);

function element(tag, content = '', className = '') {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function createCell(cell, phase, transition, data) {
  const td = element('td');
  td.dataset.evidence = cell.evidence;
  if (transition) td.append(element('span', data.statuses[transition], `change-tag is-${transition}`));
  td.append(element('p', cell.text));
  if (cell.route) {
    const link = element('a', 'ページを開く ↗', 'route-link');
    link.href = phase.baseUrl + cell.route;
    link.setAttribute('aria-label', `${phase.title}の ${cell.route} を開く`);
    td.append(link);
  }
  const evidence = element('small', '', 'evidence');
  evidence.append(element('b', data.evidenceLabels[cell.evidence]), document.createTextNode(cell.note));
  td.append(evidence);
  return td;
}

function createTable(group, data) {
  const container = element('section', '', 'diff-group');
  container.id = group.id;
  const heading = element('h3', group.heading);
  heading.id = `${group.id}-title`;
  container.append(heading, element('p', group.description, 'group-description'));
  const scrollFrame = element('div', '', 'scroll-frame');
  scrollFrame.tabIndex = 0;
  scrollFrame.setAttribute('role', 'region');
  scrollFrame.setAttribute('aria-labelledby', heading.id);

  const table = element('table');
  table.setAttribute('aria-labelledby', heading.id);
  const headers = table.createTHead().insertRow();
  for (const label of ['比較項目', ...data.phases.map(phase => phase.title)]) {
    const th = element('th', label);
    th.scope = 'col';
    headers.append(th);
  }
  const body = table.createTBody();
  for (const row of group.rows) {
    const tr = body.insertRow();
    const subject = element('th', row.subject);
    subject.scope = 'row';
    tr.append(subject);
    for (const [index, cell] of row.cells.entries()) {
      const transition = [null, row.referenceToArchive, row.status][index];
      tr.append(createCell(cell, data.phases[index], transition, data));
    }
  }
  scrollFrame.append(table);
  container.append(scrollFrame);
  return container;
}

try {
  const response = await fetch('./data.json');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();

  function render() {
    const change = changeFilter.value;
    const evidence = evidenceFilter.value;
    let count = 0;
    const groups = data.groups.map(group => {
      const rows = group.rows.filter(row =>
        (change === 'all' || row.status === change) &&
        (evidence === 'all' || row.cells.some(cell => evidence === 'caution' ? uncertain.has(cell.evidence) : cell.evidence === evidence)));
      count += rows.length;
      return { ...group, rows };
    });
    // Keep the jump targets available, including groups with zero matching rows.
    output.replaceChildren(...groups.map(group => {
      if (group.rows.length) return createTable(group, data);
      const empty = element('section', '', 'diff-group');
      empty.id = group.id;
      empty.append(element('h3', group.heading), element('p', 'この条件に該当する差分はありません。', 'group-description'));
      return empty;
    }));
    results.textContent = `${count}件を表示`;
  }

  changeFilter.addEventListener('change', render);
  evidenceFilter.addEventListener('change', render);
  render();
} catch {
  results.textContent = '比較データを読み込めませんでした。ページ下部のJSONを開けます。';
}
