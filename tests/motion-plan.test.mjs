import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium } from '../.agents/skills/localize-recreated-site/scripts/visual-audit/node_modules/playwright/index.mjs';
import { compileMotionPlan } from '../.agents/skills/verify-site-motion/scripts/run-motion-plan.mjs';

const skill = new URL('../.agents/skills/verify-site-motion/', import.meta.url);
const readExample = async path => JSON.parse(await readFile(new URL('examples/' + path, skill), 'utf8'));
const table = await readExample('motion-observations.json');
const plan = await readExample('motion-plan.json');

test('数値を設計図へ転記せず、観測テーブルの時間と距離を使う', () => {
  const changed = structuredClone(table);
  const animation = changed.rows[0].value;
  animation.durationMs = 725;
  animation.keyframes[1] = { atMs: 725, value: -130 };
  const [first, next] = compileMotionPlan(changed, plan).steps;
  assert.equal(first.duration, 725);
  assert.equal(first.frames[1].translate, '0px -130%');
  assert.equal(next.predecessor, 'old-description');
  assert.equal(next.duration, 500);
});

test('省略した行、設計図側の数値上書き、未対応項目で止まる', () => {
  assert.throws(() => compileMotionPlan(table, {...plan, bindings:{'old-description':'.old-line'}}), /Bind every/);
  assert.throws(() => compileMotionPlan(table, {...plan, durationMs:1}), /only accepts/);
  const changed = structuredClone(table);
  changed.rows[0].value.scrollScrubSeconds = 1.25;
  assert.throws(() => compileMotionPlan(changed, plan), /Unsupported motion fields/);
});

test('依存先の消失と循環を止める', () => {
  const changed = structuredClone(table);
  changed.rows[1].value.trigger = 'finish:absent';
  assert.throws(() => compileMotionPlan(changed, plan), /Missing predecessor/);
  changed.rows[1].value.trigger = 'finish:new-description';
  assert.throws(() => compileMotionPlan(changed, plan), /Cyclic trigger/);
});

test('Stellar原版の未確認の説明切り替えを再現コードに渡さない', async () => {
  const actual = JSON.parse(await readFile(new URL('../docs/site-audits/stellar-management/original.json', import.meta.url), 'utf8'));
  assert.throws(() => compileMotionPlan(actual, {
    version:1, site:'stellar-management',
    scope:{route:'/',viewport:'desktop',section:'featured',state:'property-change'},
    bindings:{},eventTargets:{},
  }), /Unresolved observation.*未確認/);
});

test('Chromium: 旧説明の全行が終わるまで新説明は動かない', async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:900}});
    const runner = await readFile(new URL('scripts/run-motion-plan.mjs', skill), 'utf8');
    await page.route('http://motion.test/**', route => route.request().url().endsWith('/runner.mjs')
      ? route.fulfill({contentType:'text/javascript',body:runner})
      : route.fulfill({contentType:'text/html',body:`<button id="next">Next</button>
        <div class="old-line">Old first</div><div class="old-line">Old second</div>
        <div class="new-line">New</div>`}));
    await page.goto('http://motion.test/');
    const result = await page.evaluate(async ({table,plan}) => {
      const {mountMotionPlan} = await import('/runner.mjs');
      const button = document.querySelector('button');
      const incoming = document.querySelector('.new-line');
      const translate = () => getComputedStyle(incoming).translate;
      const dispose = mountMotionPlan(table,plan);
      const initial = translate();
      button.click();
      const old = [...document.querySelectorAll('.old-line')].map(node=>node.getAnimations()[0]);
      const oldTiming = old.map(animation=>animation.effect.getTiming());
      old.forEach(animation=>animation.pause());
      old[0].finish();
      await old[0].finished;
      const afterFirst = incoming.getAnimations().length;
      old[1].currentTime = 449;
      await new Promise(requestAnimationFrame);
      const justBefore = [translate(),incoming.getAnimations().length];
      button.click();
      const preserved = old[1] === document.querySelectorAll('.old-line')[1].getAnimations()[0];
      old[1].finish();
      await old[1].finished;
      await Promise.resolve();
      const next = incoming.getAnimations()[0];
      const nextTiming = next.effect.getTiming();
      await next.finished;
      const settled = translate();
      dispose();
      return {initial,oldTiming,afterFirst,justBefore,preserved,nextTiming,settled};
    },{table,plan});
    assert.deepEqual(result.oldTiming.map(x=>[x.delay,x.duration]), [[0,400],[50,400]]);
    assert.equal(result.initial,'0px 110%');
    assert.equal(result.afterFirst,0);
    assert.deepEqual(result.justBefore,['0px 110%',0]);
    assert.equal(result.preserved,true);
    assert.equal(result.nextTiming.duration,500);
    assert.equal(result.settled,'0px 0%');
  } finally {
    await browser.close();
  }
});
