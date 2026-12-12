// divisions/ → dist/: <key>.geojson per division (served by MapLibre),
// manifest.json (each dated division's timeline) and ATTRIBUTION.txt.
// Reproducible: identical rows give identical files, and the same release
// hash when published.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import {
  checkRows,
  DIST,
  isMain,
  readRows,
  timeline,
  TMP,
  writeCollection,
} from './common.mjs';
import { MODULES } from './divisions/index.mjs';

export async function build() {
  rmSync(DIST, { force: true, recursive: true });
  mkdirSync(DIST, { recursive: true });
  mkdirSync(TMP, { recursive: true });

  const manifest = {};
  for (const module of MODULES) {
    const rows = checkRows(module.key, readRows(module.key));
    const served = module.build ? await module.build(rows) : rows;
    writeCollection(path.join(DIST, `${module.key}.geojson`), served);
    const years = timeline(rows);
    if (years.length > 0) manifest[module.key] = { timeline: years };
    console.log(`built ${module.key}: ${served.length} features`);
  }

  writeFileSync(path.join(DIST, 'manifest.json'), `${JSON.stringify(manifest, undefined, 2)}\n`);
  writeFileSync(path.join(DIST, 'ATTRIBUTION.txt'), [
    'Our Nations data: https://github.com/amery/ournations-data',
    'Licences by file: see LICENSE.md in that repository.',
    '',
    ...MODULES.map((module) => module.attribution),
    '',
  ].join('\n'));
}

if (isMain(import.meta.url)) await build();
