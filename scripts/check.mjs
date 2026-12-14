// Everything a commit must pass: the source files the import reads are
// present, importing from scratch reproduces the committed rows exactly,
// and the rows build.
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';

import { build } from './build.mjs';
import { ROWS, TMP } from './common.mjs';
import { importDivisions } from './import.mjs';
import { verifySources } from './sources.mjs';

const problems = await verifySources();
// Importing without them would only add noise.
if (problems.length > 0) throw new Error(`check failed:\n  ${problems.join('\n  ')}`);

const fresh = path.join(TMP, 'check');
rmSync(fresh, { force: true, recursive: true });
await importDivisions([], fresh);
const list = (directory) => existsSync(directory) ? readdirSync(directory).filter((file) => file.endsWith('.geojsonl')).toSorted() : [];
const committed = list(ROWS);
const imported = list(fresh);
for (const file of new Set([...committed, ...imported])) {
  if (!committed.includes(file)) problems.push(`${ROWS}/${file} is missing: run npm run import`);
  else if (!imported.includes(file)) problems.push(`${ROWS}/${file} has no importer`);
  else if (!readFileSync(path.join(ROWS, file)).equals(readFileSync(path.join(fresh, file)))) {
    problems.push(`${ROWS}/${file} differs from a fresh import: run npm run import`);
  }
}
if (problems.length > 0) throw new Error(`check failed:\n  ${problems.join('\n  ')}`);

await build();
console.log('check: ok');
