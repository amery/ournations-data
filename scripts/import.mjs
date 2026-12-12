// sources/ + curation/ → divisions/<key>.geojsonl: the committed dataset,
// one row per line. Then `npm run build`.
//
//   npm run import                   every division
//   npm run import -- historical     only the named ones
//   npm run import -- --out <dir>    write somewhere else (used by check)
import { mkdirSync } from 'node:fs';

import { isMain, ROWS, TMP, writeRows } from './common.mjs';
import { MODULES } from './divisions/index.mjs';

/** Import the named divisions (all when empty) into `directory`. */
export async function importDivisions(only = [], directory = ROWS) {
  const unknown = only.filter((key) => !MODULES.some((module) => module.key === key));
  if (unknown.length > 0) throw new Error(`unknown division(s): ${unknown.join(', ')}`);
  mkdirSync(TMP, { recursive: true });
  for (const module of MODULES) {
    if (only.length > 0 && !only.includes(module.key)) continue;
    writeRows(module.key, await module.importRows(), directory);
  }
}

if (isMain(import.meta.url)) {
  const arguments_ = process.argv.slice(2);
  const out = arguments_.indexOf('--out');
  const only = out === -1 ? arguments_ : arguments_.toSpliced(out, 2);
  await importDivisions(only, out === -1 ? ROWS : arguments_[out + 1]);
}
