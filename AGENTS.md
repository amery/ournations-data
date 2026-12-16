# AGENTS.md

This file guides AI coding assistants (Claude Code, GitHub Copilot, Cody
and others) working in this repository.

Data for the Our Nations globe (app: `amery/ournations`, which reads the
published files from R2 and nothing else). Repository:
`amery/ournations-data`, branch `main`.

The repository is a pnpm workspace. The root package, private, is the
pipeline; the other packages are in `packages/`:

* `packages/@ournations-data` is `@ournations/data` on npm, for reading
  the published data;
* `packages/@ournations-historical-basemaps` is
  `@ournations/historical-basemaps`, private, for working with
  historical-basemaps' data as its snapshots hold it;
* `packages/@ournations-natural-earth` is `@ournations/natural-earth`,
  private, for working with Natural Earth's data as its files hold it;
* `packages/@ournations-test-utils` is `@ournations/test-utils`,
  private, the helpers of the packages' tests.

## Editorial principles

* The site is about nations and peoples. State borders are only a
  reference, and **UN definitions supersede any government's**: record the
  UN position in `curation/`, citing its source.
* Every claim names its source. Rows may carry `source` (what a specific
  claim rests on: a UN resolution, a correction) and `note`. Fix upstream
  errors in a committed table with the reason, never silently.
* Upstream data is a git submodule at `sources/<name>/`, pinned to a
  commit; `sources/<name>.mjs` names the files we use. Our changes live in
  `curation/` and the scripts, so a diff of `divisions/` shows what each
  change did.

## Commands

See README.md. Run `pnpm precommit` (lint, check, then each package's
precommit) before every commit.

`packageManager` in `package.json` pins the pnpm version, and pnpm
switches to it when started with another. `pnpm-workspace.yaml` lists
the workspace's `packages` and holds pnpm's settings: `overrides`, and
`allowBuilds`, the packages whose install scripts may run (`false`:
mapshaper's native modules, which the pipeline doesn't need). After
changing dependencies: `pnpm clean`, then `pnpm dedupe` (`clean` runs
rimraf, so on a fresh checkout `pnpm install` comes first).
`pnpm generate` writes the rows to `divisions/` (committed), and
`pnpm build` builds `dist/` from them (published, not committed).

## Commits

* Subjects carry a prefix, `type(scope): summary`, in lower case:
  `feat`, `fix`, `refactor`, `build`, `docs`, `chore(deps)`,
  `release(@ournations/data)`.
* Every commit must pass lint and check on its own (`check` imports from
  scratch and compares with the committed rows). Fold fixes into the commit
  they fix before pushing.
* A source and the rows it changes go in the same commit; so do a curation
  table and its rows.
* No AI attribution in commits or pull requests: no `Co-Authored-By`,
  "Generated with" or session links.

## Publishing

* `main` publishes through GitHub Actions: `pnpm publish:r2 --release`
  uploads `dist/` to `v/<hash>/` (immutable, cached for a year) and
  replaces `release.json` at the top of the bucket (cached for a minute).
  The app reads that file; nothing in the app changes when data does.
* By hand, Wrangler needs `pnpm exec wrangler login`, or
  `CLOUDFLARE_API_TOKEN` (R2 edit) and `CLOUDFLARE_ACCOUNT_ID`. Publish
  without `--release` unless asked: `--release` changes the live site.

## Licences

By directory (LICENSE.md): sources keep their own; `scripts/` MIT;
`curation/` and rows CC BY-SA 4.0, except rows derived from GPL data
(`divisions/historical.geojsonl`), which stay GPL-3.0. A new source needs
its licence in LICENSE.md and its `sources/<name>.json`.

## Style (@poupe/eslint-config)

Write British English and plain words in docs, comments, notes shown on
the map and commit messages (licence, colour, recognise; no jargon).

Single quotes, semicolons, 2-space indent, `(arg) =>` parenthesised,
kebab-case filenames, no abbreviations (`event`, not `e`), no `forEach`,
helpers hoisted to module scope, top-level await, `undefined` not `null`
(JSON for mapshaper is the exception, with a disable comment saying why),
tsdoc comments. `pnpm lint` sorts imports and keys.

## Pipeline notes

* Import and build are reproducible (no timestamps): unchanged inputs give
  byte-identical rows and dist files.
* mapshaper writes a bare GeometryCollection when a layer has no fields:
  pass `geojson-type=FeatureCollection`. `-filter-fields` fails on a field
  no feature has. `-rename-fields new=old`, case-sensitive.
