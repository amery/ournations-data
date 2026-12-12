// Uploads dist/ to the R2 data bucket under v/<hash>/, where <hash> comes
// from the files' contents, so a release never changes once published.
// With --release it also points the site at it: release.json at the top of
// the bucket names the hash, the data commit and the manifest, and the app
// reads it.
//
//   npm run publish:r2                 upload only (for trying a release:
//                                      set the app's NUXT_PUBLIC_DATA_BASE
//                                      to the printed URL)
//   npm run publish:r2 -- --release    upload and make it current
//   npm run publish:r2 -- --dry-run    print what would be uploaded
//
// Needs Wrangler credentials: `wrangler login`, or CLOUDFLARE_API_TOKEN (R2
// edit) and CLOUDFLARE_ACCOUNT_ID. Run `npm run build` first.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { DIST, readJson, TMP } from './common.mjs';

const BUCKET = process.env.R2_BUCKET ?? 'ournations-data';
const PUBLIC = process.env.R2_PUBLIC_URL ?? 'https://data.ournations.earth';
const IMMUTABLE = 'public, max-age=31536000, immutable';
/** release.json changes with every release: caches may keep it a minute. */
const SHORT = 'public, max-age=60';
// application/json rather than geo+json: Cloudflare compresses it by default.
const TYPES = {
  '.geojson': 'application/json',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
};

const dryRun = process.argv.includes('--dry-run');
const release = process.argv.includes('--release');

const files = readdirSync(DIST, { withFileTypes: true })
  .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
  .map((entry) => entry.name)
  .toSorted();
if (!files.includes('manifest.json')) throw new Error('dist/ has no manifest.json: run npm run build');

const digest = createHash('sha256');
for (const file of files) digest.update(`${file}\0`).update(readFileSync(path.join(DIST, file))).update('\0');
const hash = digest.digest('hex').slice(0, 12);

function put(key, file, cacheControl) {
  const type = TYPES[path.extname(key)] ?? 'application/octet-stream';
  if (dryRun) {
    console.log(`would put ${BUCKET}/${key} (${type}; ${cacheControl})`);
    return;
  }
  execFileSync('npx', [
    'wrangler', 'r2', 'object', 'put', `${BUCKET}/${key}`,
    '--file', file,
    '--content-type', type,
    '--cache-control', cacheControl,
    '--remote',
  ], { stdio: 'inherit' });
}

// Releases are immutable: one already on R2 is not uploaded again.
const existing = await fetch(`${PUBLIC}/v/${hash}/manifest.json`, { method: 'HEAD' });
if (existing.ok) {
  console.log(`v/${hash}/ is already published`);
} else {
  for (const file of files) put(`v/${hash}/${file}`, path.join(DIST, file), IMMUTABLE);
}

if (release) {
  const commit = process.env.GITHUB_SHA ??
    execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const pointer = path.join(TMP, 'release.json');
  writeFileSync(pointer, `${JSON.stringify({
    commit,
    hash,
    manifest: readJson(path.join(DIST, 'manifest.json')),
    publishedAt: new Date().toISOString(),
  }, undefined, 2)}\n`);
  put('release.json', pointer, SHORT);
}

const status = release ? ' is now the current release' : '';
console.log(`\n${PUBLIC}/v/${hash}${dryRun ? ' (dry run)' : status}`);
