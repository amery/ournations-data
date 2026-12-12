# Our Nations data

The data behind [Our Nations](https://ournations.earth), a globe of
cultural, linguistic and Indigenous nations. This repository holds the
upstream sources, our own curation, the dataset built from them, and the
pipeline that publishes it to R2 (`data.ournations.earth`), where the app
reads it.

The site is about peoples. State borders are only a reference, and UN
definitions supersede any government's. Every claim names its source, and
upstream errors are fixed in committed tables with the reason, never
silently.

## Layout

```text
sources/<name>/        upstream data, unchanged, pinned to a commit
  source.json          repository, commit, sha256 of every file
  README.md            what it is, its licence, how we use it
curation/              our editorial work (nations, UN positions, corrections)
divisions/<key>.geojsonl  the dataset: one row per line
scripts/               the pipeline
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
npm install
npm run sources                  # verify sources against their hashes
npm run sources -- fetch <name>  # re-download a source at its commit
npm run import                   # sources + curation → divisions/
npm run import -- <key>          # one division
npm run build                    # divisions → dist/
npm run check                    # verify, re-import, compare, build
npm run lint
npm run publish:r2               # upload dist/ to R2 as v/<hash>/
```

Every commit passes `npm run lint` and `npm run check`.

## Publishing

Files are served from the public R2 bucket `ournations-data` at
<https://data.ournations.earth>. Each release lives under `v/<hash>/`,
named after its contents, and never changes. `release.json` at the top of
the bucket names the current one (its hash, the commit it was built from,
and the manifest of timelines); the app reads it.

Pushing to `main` publishes and makes the release current (GitHub Actions,
`.github/workflows/data.yml`). To try data on an app preview without making
it current, run `npm run build` and `npm run publish:r2`, then set the
app's `NUXT_PUBLIC_DATA_BASE` to the printed URL.

R2 setup, once: create the bucket, connect the custom domain, and apply
the CORS policy with
`npx wrangler r2 bucket cors set ournations-data --file scripts/r2-cors.json`.

## Licences

By directory; see [LICENSE.md](LICENSE.md).
