# Licences

This repository holds data from several sources under different terms. The
licence follows the directory:

| Path | Licence | Why |
| ---- | ------- | --- |
| `sources/<name>/` | the source's own (see `sources/<name>.json` and its licence file) | upstream data, a git submodule |
| `sources/<name>.json`, `sources/<name>.mjs` | [MIT](LICENSES/MIT.txt) | how the pipeline reads each source |
| `scripts/` | [MIT](LICENSES/MIT.txt) | the pipeline code |
| `packages/` | [MIT](LICENSES/MIT.txt) | the packages' code |
| `curation/` | [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt) | our editorial work: nation selections, UN positions, corrections |
| `divisions/historical.geojsonl` | [GPL-3.0](LICENSES/GPL-3.0.txt) | derived from aourednik/historical-basemaps (GPL-3.0) |
| `divisions/` (everything else) | [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt) | derived from public-domain sources and our curation |

The files published to R2 (`dist/`, served from `data.ournations.earth`)
carry the licence of the rows they are built from; `ATTRIBUTION.txt` in
every release lists them.

When you add a source, add its licence to this table and to
`sources/<name>.json`. Data whose licence requires derivatives to share
it (GPL, ODbL, CC BY-SA) keeps that licence in `divisions/`.
