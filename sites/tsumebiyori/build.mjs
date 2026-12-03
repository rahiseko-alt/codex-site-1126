import { cp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {
  prepareLinebreakOutput, readLinebreakConfig, writeLinebreakOutput,
} from '../../.agents/skills/localize-recreated-site/scripts/visual-audit/linebreak-render.mjs';

const source = new URL('./site/', import.meta.url);
const output = new URL('./dist/', import.meta.url);
const config = await readLinebreakConfig(new URL('./linebreaks.json', import.meta.url));
const generated = await prepareLinebreakOutput(config, fileURLToPath(source));
await rm(output, { recursive: true, force: true });
await cp(source, output, { recursive: true });
await writeLinebreakOutput(generated, fileURLToPath(output));
