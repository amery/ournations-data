# historical-basemaps

World maps of states and empires at 18 moments from 1500 to 2010, by André
Ourednik and contributors.

* Repository: <https://github.com/aourednik/historical-basemaps>, files
  from `geojson/` at the commit in `source.json`
* Licence: GPL-3.0 (`LICENSE`). Rows derived from it
  (`divisions/historical.geojsonl`) are GPL-3.0 too.

## What we use

Every `world_<year>.geojson` snapshot: the polity's name (`NAME`), its
overlord (`SUBJECTO`), what it is part of (`PARTOF`) and how precise its
border is (`BORDERPRECISION`). A polity that is unchanged across
consecutive snapshots becomes one row, valid from the first of those years
until the snapshot where it changes.

Snapshots are coarse: a border drawn for 1945 is shown until 1960. Known
errors are corrected in `curation/`, each with its reason.
