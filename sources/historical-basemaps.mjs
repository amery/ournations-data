// historical-basemaps: world maps of states and empires, one snapshot per
// year, by André Ourednik and contributors, under GPL-3.0. Rows derived
// from it (`divisions/historical.geojsonl`) are GPL-3.0 too.
//
// Each snapshot gives a polity's name (`NAME`), its overlord (`SUBJECTO`),
// what it is part of (`PARTOF`) and how precise its border is
// (`BORDERPRECISION`). Snapshots are coarse: a border drawn for 1945 is
// shown until 1960. Known errors are corrected in `curation/`, each with
// its reason.
import path from 'node:path';

/** The years whose snapshots we use. */
export const YEARS = [1500, 1530, 1600, 1650, 1700, 1715, 1783, 1800, 1815, 1880, 1900, 1914, 1920, 1938, 1945, 1960, 1994, 2010];

/** The snapshot for `year`, one of `YEARS`. */
export const world = (year) => path.join('sources', 'historical-basemaps', 'geojson', `world_${year}.geojson`);

/** Every file the scripts read from this source. */
export const FILES = YEARS.map((year) => world(year));
