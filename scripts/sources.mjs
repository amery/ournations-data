// Upstream sources: each is a shallow git submodule at sources/<name>,
// beside sources/<name>.json (name, homepage, licence) and
// sources/<name>.mjs, whose `FILES` lists the files the scripts read.
// `npm run sources` checks the submodules out.
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { SOURCES } from './common.mjs';

/** The files the scripts read from one source, from its `FILES`. */
async function filesOf(module) {
  const file = path.join(SOURCES, module);
  const { FILES } = await import(pathToFileURL(file).href);
  if (!Array.isArray(FILES)) throw new TypeError(`${file} doesn't export a list of FILES`);
  return FILES;
}

/** Files the scripts read that aren't there (empty when all are). */
export async function verifySources() {
  const modules = readdirSync(SOURCES).filter((file) => file.endsWith('.mjs')).toSorted();
  const files = await Promise.all(modules.map((module) => filesOf(module)));
  return files.flat().filter((file) => !existsSync(file)).map((file) => `${file} is missing: run npm run sources`);
}
