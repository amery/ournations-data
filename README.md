# Our Nations data

The data behind [Our Nations](https://ournations.earth), a globe of
cultural, linguistic and Indigenous nations. This repository holds the
upstream sources, our own curation, the dataset built from them, the
pipeline that publishes it to R2 (`data.ournations.earth`), where the app
reads it, and `@ournations/data`, an npm package for reading it.

The site is about peoples. State borders are only a reference, and UN
definitions supersede any government's. Every claim names its source, and
upstream errors are fixed in committed tables with the reason, never
silently.

## Layout

```text
sources/<name>/        upstream data: a shallow git submodule
sources/<name>.json    its name, homepage and licence
sources/<name>.mjs     the files we use, and how we use them
curation/              our editorial work (nations, UN positions, corrections)
divisions/<key>.geojsonl  the dataset: one row per line
scripts/               the pipeline
packages/<name>/       packages of the pnpm workspace (@ournations/data)
dist/                  build output, published to R2 (git-ignored)
```

A row is one thing over one span of time: a GeoJSON feature with a unique
`id`, optional `from` (inclusive) / `to` (exclusive) years, and an `entity`
shared by the time slices of the same thing.

## Divisions

| Key | What | Sources |
| --- | ---- | ------- |
| `land` | the land mask under everything | Natural Earth |
| `physical` | named physical regions and rivers | Natural Earth |
| `cultural` | 137 cultural, stateless and Indigenous nations | our selection; Natural Earth units |
| `historical` | states and empires, 1500–2010 | historical-basemaps; our corrections |
| `modern` | today's states as the UN defines them, for reference; disputed areas | Natural Earth; UN positions |

## Commands

```sh
pnpm install
pnpm sources                     # check sources out at their pinned commits
pnpm generate                    # sources + curation → divisions/
pnpm generate <key>              # one division
pnpm build                       # divisions → dist/
pnpm check                       # check sources, re-import, compare, build
pnpm lint                        # fix what ESLint can, report the rest
pnpm lint:check                  # report only (CI)
pnpm precommit                   # lint, check, then each package's precommit
pnpm publish:r2                  # upload dist/ to R2 as v/<hash>/
pnpm clean                       # remove build output and node_modules
```

`packageManager` in `package.json` pins the pnpm version, and pnpm
switches to it when started with another. Node 24 and earlier include
corepack: `corepack enable` puts `pnpm` on your path.

Every commit passes `pnpm lint:check` and `pnpm check`.

`pnpm sources` checks out about 4.7 GB, nearly all of it Natural
Earth. To move a source to upstream's latest commit, run
`git submodule update --remote --depth 1 sources/<name>`, then
`pnpm generate`, and commit the new pin with the rows it changes.

## Publishing

Files are served from the public R2 bucket `ournations-data` at
<https://data.ournations.earth>. Each release lives under `v/<hash>/`,
named after its contents, and never changes. `release.json` at the top of
the bucket names the current one (its hash, the commit it was built from,
and the manifest of timelines); the app reads it.

Pushing to `main` publishes and makes the release current (GitHub Actions,
`.github/workflows/data.yml`). To try data on an app preview without making
it current, run `pnpm build` and `pnpm publish:r2`, then set the
app's `NUXT_PUBLIC_DATA_BASE` to the printed URL.

R2 setup, once: create the bucket, connect the custom domain, and apply
the CORS policy with
`pnpm exec wrangler r2 bucket cors set ournations-data --file scripts/r2-cors.json`.

## Licences

By directory; see [LICENSE.md](LICENSE.md).
