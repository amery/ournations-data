// Upstream sources, committed unchanged under sources/<name>/. Each has a
// source.json naming the upstream repository, the pinned commit and the
// sha256 of every file taken from it (stored under its base name).
//
//   npm run sources                      verify every source's files
//   npm run sources -- fetch <name>      download <name>'s files at its
//                                        pinned commit and record hashes
//
// To update a source: change `commit` in its source.json, fetch, run
// `npm run import`, and commit the source and the rows together.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { isMain, readJson, SOURCES } from './common.mjs';

/** Files a source directory may hold besides the upstream ones. */
const OWN = new Set(['README.md', 'source.json']);

const sha256 = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

function names() {
  return existsSync(SOURCES) ?
    readdirSync(SOURCES, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).toSorted() :
    [];
}

/** Problems with one source: missing, changed or unlisted files. */
function verify(name) {
  const directory = path.join(SOURCES, name);
  const manifest = readJson(path.join(directory, 'source.json'));
  const listed = new Map(Object.entries(manifest.files).map(([upstream, hash]) => [path.basename(upstream), hash]));
  const problems = [];
  for (const [file, hash] of listed) {
    const local = path.join(directory, file);
    if (!existsSync(local)) problems.push(`${name}: missing ${file}`);
    else if (sha256(local) !== hash) problems.push(`${name}: ${file} differs from ${manifest.commit}`);
  }
  for (const file of readdirSync(directory)) {
    if (!listed.has(file) && !OWN.has(file)) problems.push(`${name}: ${file} is not listed in source.json`);
  }
  return problems;
}

async function fetchSource(name) {
  const file = path.join(SOURCES, name, 'source.json');
  const manifest = readJson(file);
  for (const upstream of Object.keys(manifest.files)) {
    const url = manifest.download.replace('{commit}', manifest.commit).replace('{file}', upstream);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
    const local = path.join(SOURCES, name, path.basename(upstream));
    writeFileSync(local, Buffer.from(await response.arrayBuffer()));
    manifest.files[upstream] = sha256(local);
    console.log(`fetched ${name}/${path.basename(upstream)}`);
  }
  writeFileSync(file, `${JSON.stringify(manifest, undefined, 2)}\n`);
}

/** Every problem across all sources (empty when they verify). */
export function verifySources() {
  return names().flatMap((name) => verify(name));
}

if (isMain(import.meta.url)) {
  const [command = 'check', name] = process.argv.slice(2);
  if (command === 'fetch') {
    if (!name || !names().includes(name)) throw new Error(`usage: npm run sources -- fetch <${names().join('|')}>`);
    await fetchSource(name);
  } else if (command === 'check') {
    const problems = verifySources();
    if (problems.length > 0) throw new Error(problems.join('\n'));
    console.log(`sources: ${names().length} verified`);
  } else {
    throw new Error(`unknown command ${command}`);
  }
}
