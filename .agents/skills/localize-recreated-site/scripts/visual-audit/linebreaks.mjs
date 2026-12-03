import { mkdir, realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  prepareLinebreakOutput, readLinebreakConfig, suggestLinebreaks, writeLinebreakOutput,
} from './linebreak-render.mjs';

const [command, configFile, input, output] = process.argv.slice(2);
if (!['suggest', 'apply', 'check', 'check-build'].includes(command) || !configFile || !input ||
    (command !== 'suggest' && !output)) {
  throw new Error(`Usage:
  node linebreaks.mjs suggest <config> <source-directory> [candidate-json]
  node linebreaks.mjs apply <config> <source-directory> <built-directory>
  node linebreaks.mjs check <config> <served-url> <evidence-directory>
  node linebreaks.mjs check-build <config> <built-directory> <evidence-directory>`);
}

const config = await readLinebreakConfig(configFile);
if (command === 'suggest') {
  const proposals = JSON.stringify(await suggestLinebreaks(config, input), null, 2) + '\n';
  if (output) {
    await mkdir(path.dirname(output), { recursive: true });
    await writeFile(output, proposals);
  } else {
    process.stdout.write(proposals);
  }
} else if (command === 'apply') {
  if (await realpath(input) === await realpath(output)) {
    throw new Error('Apply to a separate build directory.');
  }
  const generated = await prepareLinebreakOutput(config, output);
  await writeLinebreakOutput(generated, output);
} else {
  if (!Array.isArray(config.viewports) || !config.viewports.length || config.viewports.some(
    viewport => !viewport.name || !Number.isInteger(viewport.width) || viewport.width <= 0 ||
      !Number.isInteger(viewport.height) || viewport.height <= 0,
  )) {
    throw new Error('Configure at least one named viewport with positive integer width and height.');
  }
  if (config.pages.some(page => page.targets.some(target => !target.groups))) {
    throw new Error('Record selected groups before checking the rendered build.');
  }
  const { checkLinebreaks } = await import('./linebreak-check.mjs');
  const local = command === 'check-build';
  const { report, measurements } = await checkLinebreaks(
    config, local ? 'https://linebreak.local/' : input, output, local ? input : undefined,
  );
  console.log(`Measured ${measurements} targets across the configured viewports. ${report}`);
}
