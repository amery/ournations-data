# CLAUDE.md — Our Nations data

Data for the Our Nations globe (app: `amery/ournations`, which reads the
published files from R2 and nothing else). Repo: `amery/ournations-data`,
branch `main`.

## Editorial principles

* The site is about nations and peoples. State borders are only a
  reference, and **UN definitions supersede any government's**: record the
  UN position in `curation/`, citing its source.
* Every claim names its source. Rows may carry `source` (what a specific
  claim rests on: a UN resolution, a correction) and `note`. Fix upstream
  errors in a committed table with the reason, never silently.
* Upstream data is committed unchanged under `sources/<name>/`, pinned to a
  commit with sha256 hashes. Our changes live in `curation/` and the
  scripts, so a diff of `divisions/` shows what each change did.

## Commands

See README.md. Run `npm run lint` and `npm run check` before every commit.

## Commits

* Every commit must pass lint and check on its own (`check` imports from
  scratch and compares with the committed rows). Fold fixes into the commit
  they fix before pushing.
* A source and the rows it changes go in the same commit; so do a curation
  table and its rows.
* Commit messages end with the `Co-Authored-By` line only: no
  `Claude-Session:` trailer or other session links.

## Publishing

* `main` publishes through GitHub Actions: `npm run publish:r2 -- --release`
  uploads `dist/` to `v/<hash>/` (immutable, cached for a year) and
  replaces `release.json` at the top of the bucket (cached for a minute).
  The app reads that file; nothing in the app changes when data does.
* By hand from a cloud session: the Cloudflare token is a network secret
  for api.cloudflare.com, so run Wrangler with
  `CLOUDFLARE_API_TOKEN=proxy-injected` and
  `CLOUDFLARE_ACCOUNT_ID=4a808e2cfd76cb70894c4c7de65db88d`. Publish
  without `--release` unless asked: `--release` changes the live site.

## Licences

By directory (LICENSE.md): sources keep their own; `scripts/` MIT;
`curation/` and rows CC BY-SA 4.0, except rows derived from GPL data
(`divisions/historical.geojsonl`), which stay GPL-3.0. A new source needs
its licence in LICENSE.md and its README.

## Style (@poupe/eslint-config)

Write British English and plain words in docs, comments, notes shown on
the map and commit messages (licence, colour, recognise; no jargon).

Single quotes, semicolons, 2-space indent, `(arg) =>` parenthesised,
kebab-case filenames, no abbreviations (`event`, not `e`), no `forEach`,
helpers hoisted to module scope, top-level await, `undefined` not `null`
(JSON for mapshaper is the exception, with a disable comment saying why),
tsdoc comments. `npm run lint:fix` sorts imports and keys.

## Pipeline notes

* Import and build are reproducible (no timestamps): unchanged inputs give
  byte-identical rows and dist files.
* mapshaper writes a bare GeometryCollection when a layer has no fields:
  pass `geojson-type=FeatureCollection`. `-filter-fields` fails on a field
  no feature has. `-rename-fields new=old`, case-sensitive.

## Open ideas

* A natural-borders base (watersheds, ridgelines, rivers): divisions
  snapped to it or assembled from its units, so borders are masked
  programmatically and the stored shapes get simpler.
