import { mkdir, realpath, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { chromium } from 'playwright';

// Runs in the browser. Coordinates come from each grapheme's DOM Range,
// so these lines reflect the actual font and the available layout width.
function measure(element) {
  const rows = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const segmenter = new Intl.Segmenter('ja', { granularity: 'grapheme' });
  const style = getComputedStyle(element);
  if (style.writingMode !== 'horizontal-tb') {
    throw new Error('Only horizontal text is supported by this check');
  }

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const group = node.parentElement.closest('[data-linebreak-group]');
    for (const { segment, index } of segmenter.segment(node.data)) {
      range.setStart(node, index);
      range.setEnd(node, index + segment.length);
      const { left, right, top, bottom, width, height } = range.getBoundingClientRect();
      if (!width || !height) continue;
      const glyph = { text: segment, left, right, top, bottom, group: group?.dataset.linebreakGroup };
      const row = rows.find(row => {
        const overlap = Math.min(row.bottom, bottom) - Math.max(row.top, top);
        return overlap > Math.min(row.bottom - row.top, height) / 2;
      });
      if (row) row.glyphs.push(glyph);
      else rows.push({ top, bottom, glyphs: [glyph] });
    }
  }

  let layoutBox = element;
  while (layoutBox.parentElement && (!layoutBox.clientWidth || getComputedStyle(layoutBox).display === 'inline')) {
    layoutBox = layoutBox.parentElement;
  }
  const layoutRect = layoutBox.getBoundingClientRect();
  const layoutStyle = getComputedStyle(layoutBox);
  const layoutScale = layoutRect.width / (layoutBox.offsetWidth || layoutRect.width || 1);
  let leftBound = layoutRect.left + (layoutBox.clientLeft + (parseFloat(layoutStyle.paddingLeft) || 0)) * layoutScale;
  let rightBound = layoutRect.left + (layoutBox.clientLeft + layoutBox.clientWidth - (parseFloat(layoutStyle.paddingRight) || 0)) * layoutScale;
  for (let parent = element; parent && parent !== document.documentElement; parent = parent.parentElement) {
    if (!parent.clientWidth || getComputedStyle(parent).overflowX === 'visible') continue;
    // Horizontal rails may scroll. Check their visible content box after the
    // selected target has been scrolled into view instead of checking scrollWidth.
    const box = parent.getBoundingClientRect();
    const scale = box.width / (parent.offsetWidth || box.width || 1);
    leftBound = Math.max(leftBound, box.left + parent.clientLeft * scale);
    rightBound = Math.min(rightBound, box.left + (parent.clientLeft + parent.clientWidth) * scale);
  }
  leftBound = Math.max(0, leftBound);
  rightBound = Math.min(document.documentElement.clientWidth, rightBound);

  const tolerance = 2;
  return {
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    lines: rows.sort((a, b) => a.top - b.top).map(({ glyphs }) => ({
      text: glyphs.map(glyph => glyph.text).join('').trim(),
      groups: [...new Set(glyphs.map(glyph => glyph.group).filter(group => group !== undefined))],
      overflowing: glyphs.some(glyph => glyph.text.trim()
        && (glyph.left < leftBound - tolerance || glyph.right > rightBound + tolerance)),
    })),
    tokens: Array.from(element.children, child => ({
      tag: child.localName,
      ...(child.hasAttribute('data-linebreak-group') ? {
        group: child.dataset.linebreakGroup,
        text: child.textContent,
      } : {}),
    })),
  };
}

function layoutProblems(groups, result) {
  const expectedTokens = groups.flatMap((group, index) => {
    if (group === null) return [{ tag: 'br' }];
    const span = { tag: 'span', group: String(index), text: group };
    return index > 0 && groups[index - 1] !== null ? [{ tag: 'wbr' }, span] : [span];
  });
  const problems = [];
  if (JSON.stringify(result.tokens) !== JSON.stringify(expectedTokens)) {
    problems.push('Rendered group markup does not match the configured groups');
  }
  const rowsByGroup = [...groups.keys()].map(index => result.lines.flatMap((line, row) =>
    line.groups.includes(String(index)) ? [row] : []));
  for (const [index, group] of groups.entries()) {
    if (group === null && rowsByGroup[index - 1]?.[0] === rowsByGroup[index + 1]?.[0]) {
      problems.push(`Expected a forced line break at group index ${index}`);
    }
    if (group !== null && rowsByGroup[index].length !== 1) {
      problems.push(`Expected group ${JSON.stringify(group)} on one rendered line, measured ${rowsByGroup[index].length}`);
    }
  }
  if (result.lines.some(line => line.overflowing)) {
    problems.push('Rendered text exceeds its visible horizontal bounds');
  }
  return problems;
}

function withinDirectory(root, filename) {
  const relative = path.relative(root, filename);
  return relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative);
}

async function serveBuiltFiles(page, origin, root) {
  await page.route(url => url.origin === origin, async route => {
    const notFound = { status: 404, body: 'Not found', contentType: 'text/plain' };
    if (route.request().method() !== 'GET') {
      await route.fulfill({ status: 405, body: 'Method not allowed', contentType: 'text/plain' });
      return;
    }
    try {
      const pathname = decodeURIComponent(new URL(route.request().url()).pathname);
      const target = path.resolve(root, '.' + pathname);
      if (!withinDirectory(root, target)) {
        await route.fulfill(notFound);
        return;
      }
      const filename = await realpath(pathname.endsWith('/') ? path.join(target, 'index.html') : target);
      if (!withinDirectory(root, filename) || !(await stat(filename)).isFile()) {
        await route.fulfill(notFound);
        return;
      }
      await route.fulfill({ path: filename });
    } catch (error) {
      const missing = ['ENOENT', 'ENOTDIR', 'ERR_INVALID_ARG_VALUE'].includes(error.code) || error instanceof URIError;
      await route.fulfill(missing ? notFound : { status: 500, body: 'Build file read failed', contentType: 'text/plain' });
    }
  });
}

export async function checkLinebreaks(config, baseUrl, outputDirectory, buildDirectory) {
  const base = new URL(baseUrl.endsWith('/') ? baseUrl : baseUrl + '/');
  const buildRoot = buildDirectory ? await realpath(buildDirectory) : null;
  const records = [];
  await mkdir(outputDirectory, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    for (const [pageIndex, { file, targets }] of config.pages.entries()) {
      const url = new URL(file, base);
      for (const [viewportIndex, { name, width, height, isMobile, hasTouch }] of config.viewports.entries()) {
        const page = await browser.newPage({ viewport: { width, height }, isMobile, hasTouch });
        page.setDefaultTimeout(5000);
        try {
          if (buildRoot) await serveBuiltFiles(page, base.origin, buildRoot);
          const response = await page.goto(url.href, { waitUntil: 'load' });
          if (!response?.ok()) throw new Error(`Page returned HTTP ${response?.status()}`);
          await page.evaluate(() => document.fonts.ready);
          for (const [targetIndex, { selector, groups, open }] of targets.entries()) {
            const record = { file, viewport: { name, width, height }, selector, groups, problems: [] };
            let opened = false;
            try {
              if (!Array.isArray(groups)) throw new Error('Record selected groups before verification');
              const target = page.locator(selector);
              if (await target.count() !== 1) throw new Error('Expected exactly one matching element');
              if (open && !(await target.isVisible())) {
                await page.locator(open).click();
                opened = true;
              }
              await target.scrollIntoViewIfNeeded();
              const result = await target.evaluate(measure);
              Object.assign(record, result, { problems: layoutProblems(groups, result) });
              const screenshot = `page-${pageIndex + 1}-viewport-${viewportIndex + 1}-target-${targetIndex + 1}.png`;
              await page.screenshot({ path: path.join(outputDirectory, screenshot), animations: 'disabled' });
              record.screenshot = screenshot;
            } catch (error) {
              record.problems.push(error.message);
            } finally {
              if (opened) await page.keyboard.press('Escape');
              records.push(record);
            }
          }
        } catch (error) {
          records.push({ file, viewport: { name, width, height }, problems: [error.message] });
        } finally {
          await page.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
  const report = path.join(outputDirectory, 'measurements.json');
  await writeFile(report, JSON.stringify(records, null, 2) + '\n');
  const failures = records.filter(record => record.problems.length);
  if (failures.length) {
    const details = failures.map(record => `${record.file} @ ${record.viewport.width}px ${record.selector ?? ''}: ${record.problems.join('; ')}`);
    throw new Error(`Line break verification failed. See ${report}.\n${details.join('\n')}`);
  }
  return { report, measurements: records.length };
}
