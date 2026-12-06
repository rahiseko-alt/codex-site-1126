import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const kinds = new Set(['structure', 'layout', 'motion', 'operation', 'material']);
const materialTypes = new Set(['text', 'color', 'image', 'illustration', 'video', 'font']);
const statuses = new Set(['確認済み', '未確認', '曖昧', '推測']);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const string = value => typeof value === 'string' && value.trim().length > 0;
const finite = value => Number.isFinite(value);
const nonnegative = value => finite(value) && value >= 0;
const pointer = key => String(key).replaceAll('~', '~0').replaceAll('/', '~1');

function requireTable(condition, message) {
  if (!condition) throw new Error(message);
}

function unique(items, key, label) {
  const entries = new Map();
  for (const item of items) {
    const id = key(item);
    requireTable(!entries.has(id), `${label} の重複: ${id}`);
    entries.set(id, item);
  }
  return entries;
}

function evidence(value, label) {
  requireTable(Array.isArray(value) && value.length > 0 && value.every(string), `${label} の根拠がありません`);
}

function checkValue(row) {
  const { id, kind, value } = row;
  const requireValue = (condition, fields) => requireTable(condition, `行 ${id} の ${kind} に必須: ${fields}`);
  requireValue(object(value), 'value');
  if (kind === 'structure') {
    requireValue(Array.isArray(value.children) && value.children.every(string), '順序付き children');
    requireValue(new Set(value.children).size === value.children.length, 'children に一意のID');
  }
  if (kind === 'layout') {
    requireValue(Array.isArray(value.rectPx) && value.rectPx.length === 4 &&
      value.rectPx.slice(0, 2).every(finite) && value.rectPx.slice(2).every(nonnegative), 'rectPx [x,y,width,height]');
    requireValue(string(value.position) && typeof value.visible === 'boolean' &&
      Number.isInteger(value.layer), 'position, visible, layer');
  }
  if (kind === 'motion') {
    requireValue(string(value.trigger) && string(value.property) && nonnegative(value.delayMs) &&
      nonnegative(value.durationMs) && string(value.easing) && string(value.direction) &&
      (value.iterations === 'infinite' || Number.isInteger(value.iterations) && value.iterations > 0),
    'trigger, property, delayMs, durationMs, easing, direction, iterations');
    requireValue(Array.isArray(value.keyframes) && value.keyframes.length >= 2 &&
      value.keyframes.every((frame, index) => object(frame) && nonnegative(frame.atMs) &&
        frame.atMs <= value.durationMs && frame.value != null &&
        (!index || frame.atMs > value.keyframes[index - 1].atMs)) &&
      value.keyframes[0].atMs === 0 && value.keyframes.at(-1).atMs === value.durationMs,
    'keyframes に開始・終了の時刻と測定値');
  }
  if (kind === 'operation') {
    requireValue(string(value.input) && string(value.target) && string(value.before) &&
      Array.isArray(value.steps) && value.steps.length && value.steps.every(string) &&
      string(value.after), 'input, target, before, 順序付き steps, after');
  }
  if (kind === 'material') {
    requireValue(materialTypes.has(value.type) && string(value.content), 'type, content');
    requireValue(Object.keys(value).every(key => key === 'type' || key === 'content'),
      '素材行には type と content のみ。寸法や位置は layout 行へ');
  }
}

function readTable(table, label) {
  requireTable(object(table) && table.version === 1 && string(table.site) &&
    Array.isArray(table.routes) && table.routes.length > 0 &&
    Array.isArray(table.viewports) && table.viewports.length > 0 &&
    Array.isArray(table.rows) && table.rows.length > 0, `${label}: version, site, routes, viewports, rows が必要`);
  requireTable(table.routes.every(route => string(route) && /^\/(?!\/)/.test(route)), `${label}: routes は / から始まるパス`);
  const routes = unique(table.routes, route => route, 'routes');
  for (const device of table.viewports) {
    requireTable(object(device) && string(device.id) && Number.isInteger(device.width) &&
      device.width > 0 && Number.isInteger(device.height) && device.height > 0, `${label}: 不正な画面幅`);
  }
  const viewports = unique(table.viewports, device => device.id, 'viewports');
  const coverage = new Map();
  for (const row of table.rows) {
    requireTable(object(row) && string(row.id) && kinds.has(row.kind) && routes.has(row.route) &&
      viewports.has(row.viewport) && string(row.section) && string(row.target) &&
      string(row.state) && statuses.has(row.status), `${label}: 行の識別・種類・状態が不正 (${row?.id ?? '?'})`);
    if (row.status === '確認済み') {
      evidence(row.evidence?.code, `行 ${row.id} のコード`);
      evidence(row.evidence?.screenshots, `行 ${row.id} のスクショ`);
      if (row.kind === 'motion') requireTable(new Set(row.evidence.screenshots).size >= 2,
        `行 ${row.id}: 演出には異なる時点のスクショが2枚以上必要`);
      checkValue(row);
    } else {
      requireTable(string(row.reason), `行 ${row.id}: ${row.status} の理由が必要`);
    }
    const scope = JSON.stringify([row.route, row.viewport]);
    if (!coverage.has(scope)) coverage.set(scope, new Set());
    coverage.get(scope).add(row.kind);
  }
  for (const route of routes.keys()) {
    for (const viewport of viewports.keys()) {
      const covered = coverage.get(JSON.stringify([route, viewport]));
      for (const kind of ['structure', 'layout']) {
        requireTable(covered?.has(kind), `${label}: ${route} / ${viewport} の ${kind} 行がありません`);
      }
    }
  }
  return { routes, viewports, rows: unique(table.rows, row => row.id, 'rows') };
}

function differences(before, after, path, record) {
  if (Object.is(before, after)) return;
  const nested = (Array.isArray(before) && Array.isArray(after)) || (object(before) && object(after));
  if (nested) {
    const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
    for (const key of keys) {
      const field = `${path}/${pointer(key)}`;
      if (!Object.hasOwn(before, key)) record('added', field, undefined, after[key]);
      else if (!Object.hasOwn(after, key)) record('missing', field, before[key], undefined);
      else differences(before[key], after[key], field, record);
    }
  } else {
    record('changed', path, before, after);
  }
}

export function compareTables(reference, candidate, allowMaterials = []) {
  const base = readTable(reference, '原版');
  const actual = readTable(candidate, '対象版');
  requireTable(reference.site === candidate.site, '原版と対象版の site が異なります');
  requireTable(Array.isArray(allowMaterials) && allowMaterials.every(string), '許可する素材は行IDの配列で指定');
  const allowed = new Set(allowMaterials);
  for (const id of allowed) {
    requireTable(base.rows.get(id)?.kind === 'material', `素材以外は差し替えを許可できません: ${id}`);
  }
  const changes = [];
  const record = (type, path, before, after) => changes.push({ type, path, before, after });
  const compareIndex = (before, after, path, compare) => {
    for (const [id, value] of before) {
      const currentPath = `${path}/${pointer(id)}`;
      if (!after.has(id)) record('missing', currentPath, value, undefined);
      else compare(value, after.get(id), currentPath);
    }
    for (const [id, value] of after) {
      if (!before.has(id)) record('added', `${path}/${pointer(id)}`, undefined, value);
    }
  };

  compareIndex(base.routes, actual.routes, '/routes', () => {});
  compareIndex(base.viewports, actual.viewports, '/viewports',
    (before, after, path) => differences(before, after, path, record));
  for (const [source, table] of [['reference', base], ['candidate', actual]]) {
    for (const [id, row] of table.rows) {
      if (row.status !== '確認済み') changes.push({
        type: 'unresolved', path: `/rows/${pointer(id)}`, source, status: row.status, reason: row.reason,
      });
    }
  }
  compareIndex(base.rows, actual.rows, '/rows', (before, after, path) => {
    for (const key of ['kind', 'route', 'viewport', 'section', 'target', 'state']) {
      differences(before[key], after[key], `${path}/${key}`, record);
    }
    if (before.status !== '確認済み' || after.status !== '確認済み') return;
    differences(before.value, after.value, `${path}/value`, (type, field, oldValue, newValue) => {
      const canReplace = allowed.has(before.id) && after.kind === 'material' &&
        before.value.type === after.value.type && field === `${path}/value/content`;
      record(canReplace ? 'allowed-material' : type, field, oldValue, newValue);
    });
  });
  return { ok: changes.every(change => change.type === 'allowed-material'), changes };
}

async function main(args) {
  const [reference, candidate, flag, allowPath] = args;
  requireTable((args.length === 2 || args.length === 4 && flag === '--allow-materials') && reference && candidate,
    'Usage: node compare-tables.mjs reference.json candidate.json [--allow-materials approved-ids.json]');
  const readJson = async path => JSON.parse(await readFile(path, 'utf8'));
  const [before, after, allowed] = await Promise.all([readJson(reference), readJson(candidate),
    allowPath ? readJson(allowPath) : []]);
  const result = compareTables(before, after, allowed);
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(error => {
    console.error(JSON.stringify({ ok: false, error: error.message }));
    process.exitCode = 2;
  });
}
