import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { compareTables } from '../.agents/skills/verify-site-motion/scripts/compare-tables.mjs';

const root = new URL('../.agents/skills/verify-site-motion/', import.meta.url);
const referenceFile = fileURLToPath(new URL('examples/reference.json', root));
const cli = fileURLToPath(new URL('scripts/compare-tables.mjs', root));
const original = JSON.parse(await readFile(referenceFile, 'utf8'));
const update = edit => {
  const table = structuredClone(original);
  edit(table);
  return table;
};
const row = (table, kind) => table.rows.find(entry => entry.kind === kind);
const rejects = (edit, type, path) => {
  const result = compareTables(original, update(edit));
  assert.equal(result.ok, false);
  assert.ok(result.changes.some(change => change.type === type && change.path === path),
    JSON.stringify(result.changes));
};

test('同じ観測値は記録順と証拠ファイル名が違っても一致', () => {
  const candidate = update(table => {
    table.rows.reverse();
    row(table, 'layout').evidence.screenshots = ['candidate.png'];
  });
  assert.deepEqual(compareTables(original, candidate), { ok: true, changes: [] });
});

test('区画順の逆転を検出', () => {
  rejects(table => row(table, 'structure').value.children.reverse(), 'changed', '/rows/main.order/value/children/0');
});

test('区画の追加を検出', () => {
  rejects(table => row(table, 'structure').value.children.push('new-banner'), 'added', '/rows/main.order/value/children/2');
});

test('ちょうど1pxの位置変更を検出', () => {
  rejects(table => row(table, 'layout').value.rectPx[0]++, 'changed', '/rows/featured.panel.initial/value/rectPx/0');
});

test('画面幅とレイヤーの変更を別々に検出', () => {
  rejects(table => table.viewports[0].width--, 'changed', '/viewports/desktop/width');
  rejects(table => row(table, 'layout').value.layer++, 'changed', '/rows/featured.panel.initial/value/layer');
});

test('演出途中の距離、発火条件、補間、終了時刻の差を検出', () => {
  const path = '/rows/featured.background.exit/value';
  rejects(table => row(table, 'motion').value.keyframes[1].value = '-7%', 'changed', path + '/keyframes/1/value');
  rejects(table => row(table, 'motion').value.trigger = 'click', 'changed', path + '/trigger');
  rejects(table => row(table, 'motion').value.easing = 'ease-in', 'changed', path + '/easing');
  rejects(table => {
    row(table, 'motion').value.durationMs = 1000;
    row(table, 'motion').value.keyframes.at(-1).atMs = 1000;
  }, 'changed', path + '/durationMs');
});

test('操作順と終了状態の違いを検出', () => {
  rejects(table => row(table, 'operation').value.steps.reverse(), 'changed', '/rows/featured.panel.open/value/steps/0');
  rejects(table => row(table, 'operation').value.after = 'different-drawer', 'changed', '/rows/featured.panel.open/value/after');
});

test('演出行の欠落、操作行の追加、ID重複を検出', () => {
  rejects(table => table.rows = table.rows.filter(entry => entry.kind !== 'motion'), 'missing', '/rows/featured.background.exit');
  rejects(table => table.rows.push({ ...row(table, 'operation'), id: 'extra' }), 'added', '/rows/extra');
  const duplicate = update(table => table.rows.push(row(table, 'motion')));
  assert.throws(() => compareTables(original, duplicate), /重複/);
});

test('未確認・曖昧・推測は、原版と対象版の双方で不合格', () => {
  for (const status of ['未確認', '曖昧', '推測']) {
    const unresolved = update(table => Object.assign(row(table, 'motion'), { status, reason: '途中の状態を要調査' }));
    for (const [base, after] of [[original, unresolved], [unresolved, original]]) {
      assert.equal(compareTables(base, after).changes[0].status, status);
      assert.equal(compareTables(base, after).ok, false);
    }
  }
});

test('要約や根拠不足を受理しない', () => {
  const abbreviated = update(table => row(table, 'motion').value = { description: 'スクロールで動く' });
  assert.throws(() => compareTables(original, abbreviated), /durationMs/);
  const noFrames = update(table => row(table, 'motion').evidence.screenshots = ['only.png', 'only.png']);
  assert.throws(() => compareTables(original, noFrames), /異なる時点/);
  const noCode = update(table => row(table, 'layout').evidence.code = []);
  assert.throws(() => compareTables(original, noCode), /コード/);
});

test('ルートと画面幅の取りこぼしを検出', () => {
  const missingPageCoverage = update(table => table.routes.push('/rent'));
  assert.throws(() => compareTables(original, missingPageCoverage), /\/rent.*structure/);
  const missingDeviceCoverage = update(table => table.viewports.push({id:'tablet',width:820,height:1024}));
  assert.throws(() => compareTables(original, missingDeviceCoverage), /tablet.*structure/);
  const extraPage = update(table => {
    table.routes.push('/rent');
    for(const kind of ['structure','layout']) table.rows.push({...row(table, kind), route:'/rent', id:'rent.'+kind});
  });
  assert.equal(compareTables(original, extraPage).changes[0].path, '/routes/~1rent');
  assert.equal(compareTables(extraPage, original).changes[0].type, 'missing');
});

test('許可済み素材の値だけを例外にし、同じ行の配置情報は例外にしない', () => {
  const replacement = update(table => row(table, 'material').value.content = 'Available apartments');
  assert.equal(compareTables(original, replacement).ok, false);
  assert.deepEqual(compareTables(original, replacement, ['featured.title']).changes.map(change => change.type), ['allowed-material']);
  assert.throws(() => compareTables(original, replacement, ['featured.panel.initial']), /素材以外/);
  row(replacement, 'material').target = 'different-heading';
  assert.equal(compareTables(original, replacement, ['featured.title']).ok, false);
  row(replacement, 'material').value.type = 'color';
  assert.equal(compareTables(original, replacement, ['featured.title']).ok, false);
});

test('CLI は一致 0・差分 1・不正入力 2 を返す', async () => {
  const temp = await mkdtemp(join(tmpdir(), 'site-comparison-'));
  try {
    const candidate = join(temp, 'candidate.json');
    const run = () => spawnSync(process.execPath, [cli, referenceFile, candidate], {encoding:'utf8'});
    await writeFile(candidate, JSON.stringify(original));
    assert.equal(run().status, 0);
    const changed = update(table => row(table, 'layout').value.rectPx[0]++);
    await writeFile(candidate, JSON.stringify(changed));
    const mismatch = run();
    assert.equal(mismatch.status, 1);
    assert.equal(JSON.parse(mismatch.stdout).changes[0].before, 510);
    await writeFile(candidate, '...');
    const invalid = run();
    assert.equal(invalid.status, 2);
    assert.equal(JSON.parse(invalid.stderr).ok, false);
  } finally {
    await rm(temp, {recursive:true,force:true});
  }
});
