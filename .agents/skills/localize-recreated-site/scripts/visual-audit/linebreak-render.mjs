import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { loadDefaultJapaneseParser } from 'budoux';
import { parseHTML } from 'linkedom';

const stylesheet = 'linebreak.generated.css';
const css = '[data-linebreak-group] { white-space: nowrap; }\n';

export async function readLinebreakConfig(filename) {
  const config = JSON.parse(await readFile(filename, 'utf8'));
  if (!Array.isArray(config.pages) || !config.pages.length) {
    throw new Error('Configure at least one page.');
  }
  const files = new Set();
  for (const { file, targets } of config.pages) {
    if (typeof file !== 'string' || !file.endsWith('.html') ||
        file.split('/').some(part => !/^[\w.-]+$/.test(part) || part === '..' || part === '.')) {
      throw new Error(`Expected a relative HTML file, received: ${file}`);
    }
    if (files.has(file)) throw new Error(`Duplicate page: ${file}`);
    files.add(file);
    if (!Array.isArray(targets) || !targets.length) throw new Error(`${file}: no targets`);
    for (const { selector, groups, separator = '' } of targets) {
      if (!selector?.trim() || !['', ' '].includes(separator)) {
        throw new Error(`${file}: expected a selector and an optional plain-space separator`);
      }
      if (groups !== undefined && (!Array.isArray(groups) || !groups.length ||
          groups.some((group, index) => group === null
            ? index === 0 || index === groups.length - 1 || groups[index - 1] === null
            : typeof group !== 'string' || !group.trim() || /[\r\n]/.test(group)))) {
        throw new Error(`${file} ${selector}: expected nonempty text groups, with null for an existing <br>`);
      }
    }
  }
  return config;
}

function targetText(document, file, selector) {
  const matches = [...document.querySelectorAll(selector)];
  if (matches.length !== 1) {
    throw new Error(`${file} ${selector}: expected one target, found ${matches.length}`);
  }
  const [element] = matches;
  const lines = [''];
  const breaks = [];
  for (const node of element.childNodes) {
    if (node.nodeType === 3) lines[lines.length - 1] += node.data;
    else if (node.localName === 'br') {
      breaks.push(node);
      lines.push('');
    } else {
      throw new Error(`${file} ${selector}: select a text-only element or a text-only descendant; existing inline markup is protected`);
    }
  }
  return { element, lines: lines.map(line => line.trim()), breaks };
}

export async function suggestLinebreaks(config, source) {
  const parser = loadDefaultJapaneseParser();
  const pages = [];
  for (const { file, targets } of config.pages) {
    const { document } = parseHTML(await readFile(path.join(source, file), 'utf8'));
    pages.push({
      file,
      targets: targets.map(({ selector, groups }) => {
        const { lines } = targetText(document, file, selector);
        return {
          selector,
          sourceLines: lines,
          candidates: lines.map(line => parser.parse(line)),
          groups: groups ?? null,
        };
      }),
    });
  }
  return pages;
}

function applyTarget(document, file, { selector, groups, separator = '' }) {
  const { element, lines, breaks } = targetText(document, file, selector);
  if (groups === undefined) throw new Error(`${file} ${selector}: record selected groups before building`);
  const configuredLines = [[]];
  for (const group of groups) {
    if (group === null) configuredLines.push([]);
    else configuredLines[configuredLines.length - 1].push(group);
  }
  if (lines.length !== configuredLines.length ||
      lines.some((line, index) => line !== configuredLines[index].join(separator))) {
    throw new Error(`${file} ${selector}: groups must preserve the source wording and existing <br> positions: ${JSON.stringify(lines)}`);
  }

  const fragment = document.createDocumentFragment();
  let fixedBreak = 0;
  for (const [index, group] of groups.entries()) {
    if (group === null) {
      fragment.appendChild(breaks[fixedBreak++]);
      continue;
    }
    if (index > 0 && groups[index - 1] !== null) {
      fragment.appendChild(document.createElement('wbr'));
      if (separator) fragment.appendChild(document.createTextNode(separator));
    }
    const span = document.createElement('span');
    span.setAttribute('data-linebreak-group', String(index));
    span.textContent = group;
    fragment.appendChild(span);
  }
  element.replaceChildren(fragment);
}

export async function prepareLinebreakOutput(config, source) {
  const output = [];
  for (const { file, targets } of config.pages) {
    const { document } = parseHTML(await readFile(path.join(source, file), 'utf8'));
    for (const target of targets) applyTarget(document, file, target);
    const link = document.createElement('link');
    link.setAttribute('rel', 'stylesheet');
    link.setAttribute('href', path.posix.relative(path.posix.dirname(file), stylesheet));
    document.head.appendChild(link);
    output.push([file, document.toString()]);
  }
  return [...output, [stylesheet, css]];
}

export async function writeLinebreakOutput(output, destination) {
  await Promise.all(output.map(([file, contents]) =>
    writeFile(path.join(destination, file), contents)));
}
