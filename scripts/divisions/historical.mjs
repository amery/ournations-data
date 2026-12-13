// Historical polities from aourednik/historical-basemaps, with our
// corrections (curation/historical-corrections.mjs). The snapshots become
// time slices: a polity whose name, overlord and border are unchanged across
// consecutive snapshots is one row, valid from the first of those years
// until the snapshot where it changes.
import { existsSync } from 'node:fs';

import {
  CUT,
  DROP,
  EXTRA_YEARS,
  RELABEL,
} from '../../curation/historical-corrections.mjs';
import { UN_POSITIONS } from '../../curation/un-positions.mjs';
import {
  assignIds,
  collection,
  digest,
  hueFromString,
  LAND,
  PRECISION,
  readJson,
  run,
  slug,
  source,
  TMP,
  writeJson,
} from '../common.mjs';

export const key = 'historical';
export const attribution = 'Historical polities: aourednik/historical-basemaps, GPL-3.0\n  https://github.com/aourednik/historical-basemaps\n  with our corrections (curation/historical-corrections.mjs, CC BY-SA 4.0)';

/** Snapshot years available upstream (all are in sources/historical-basemaps/). */
const YEARS = [1500, 1530, 1600, 1650, 1700, 1715, 1783, 1800, 1815, 1880, 1900, 1914, 1920, 1938, 1945, 1960, 1994, 2010];
/** Upstream years plus corrected copies in between. */
const SNAPSHOTS = [...YEARS, ...EXTRA_YEARS].toSorted((a, b) => a - b);

/**
 * Simplification tolerance in metres. Fixed rather than a percentage, so a
 * border unchanged between snapshots simplifies to the same line in both.
 */
const TOLERANCE = 16_000;
/**
 * Tolerance for corrected rows (they carry a `note`): their shapes come from
 * Natural Earth and include small territories (the Gaza Strip is 10 km wide).
 */
const CORRECTED_TOLERANCE = 1000;

const polygonsOf = (geometry) => geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
/** Gaza lies west of 34.6° E; every other part of Palestine is the West Bank. */
const isGaza = (polygon) => polygon[0].every(([lng]) => lng < 34.6);

/** Natural Earth's West Bank (with the Jerusalem-area disputed areas) and Gaza Strip. */
function territoryShapes() {
  const palestine = readJson(source('natural-earth', 'ne_10m_admin_0_countries.geojson')).features
    .find(({ properties }) => properties.ADM0_A3 === 'PSX');
  const jerusalem = readJson(source('natural-earth', 'ne_10m_admin_0_disputed_areas.geojson')).features
    .filter(({ properties }) => UN_POSITIONS[properties.BRK_NAME]?.state === 'PSX');
  const parts = polygonsOf(palestine.geometry);
  return {
    gaza: parts.filter((polygon) => isGaza(polygon)),
    westBank: [
      ...parts.filter((polygon) => !isGaza(polygon)),
      ...jerusalem.flatMap(({ geometry }) => polygonsOf(geometry)),
    ],
  };
}

/** Planar ring area in square degrees; only compared with others nearby. */
function ringArea(ring) {
  let sum = 0;
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index++) {
    sum += (ring[previous][0] - ring[index][0]) * (ring[previous][1] + ring[index][1]);
  }
  return Math.abs(sum / 2);
}

/** A year's drops and relabels, applied to upstream features. */
function relabel(year, features) {
  const drop = new Set(DROP[year]);
  const changes = RELABEL[year] ?? {};
  return features
    .filter(({ properties }) => !drop.has(properties.NAME))
    .map((feature) => feature.properties.NAME in changes ?
      { ...feature, properties: { ...feature.properties, ...changes[feature.properties.NAME] } } :
      feature);
}

/**
 * Cuts a year's territories out of the named upstream polygon: each is
 * clipped to it and erased from it, so neighbours are untouched. Slivers left
 * where the two sources' borders differ are dropped.
 */
async function cutOut(year, features) {
  const { from, territories } = CUT[year];
  const shapes = territoryShapes();
  const target = `${TMP}/historical-${year}-target.json`;
  const pieces = `${TMP}/historical-${year}-cut.json`;
  writeJson(target, collection(features.filter(({ properties }) => properties.NAME === from)));
  writeJson(pieces, collection(Object.entries(territories).map(([shape, properties]) => ({
    geometry: { coordinates: shapes[shape], type: 'MultiPolygon' },
    properties: { BORDERPRECISION: 3, PARTOF: properties.SUBJECTO ?? properties.NAME, ...properties },
    type: 'Feature',
  }))));
  await run(`-i ${pieces} -clip ${target} -o ${pieces}.out geojson-type=FeatureCollection`);
  await run(`-i ${target} -erase ${pieces} -o ${target}.out geojson-type=FeatureCollection`);
  const remainder = readJson(`${target}.out`).features.map((feature) => {
    const polygons = polygonsOf(feature.geometry);
    const largest = Math.max(...polygons.map((polygon) => ringArea(polygon[0])));
    const kept = polygons.filter((polygon) => ringArea(polygon[0]) >= largest / 100);
    return { ...feature, geometry: { coordinates: kept, type: 'MultiPolygon' } };
  });
  return [
    ...features.filter(({ properties }) => properties.NAME !== from),
    ...remainder,
    ...readJson(`${pieces}.out`).features,
  ];
}

/** One snapshot: corrected, renamed fields, simplified with its neighbours, clipped to land. */
async function snapshot(year) {
  const base = YEARS.findLast((upstream) => upstream <= year);
  const input = source('historical-basemaps', `world_${base}.geojson`);
  // A missing year would read as an empty world: every row would end there
  // and restart under new ids. Fail instead.
  if (!existsSync(input)) throw new Error(`historical: missing ${input}`);
  const relabelled = relabel(year, readJson(input).features);
  const features = CUT[year] ? await cutOut(year, relabelled) : relabelled;
  // Present on every feature, or mapshaper's -filter-fields fails.
  // eslint-disable-next-line unicorn/no-null -- JSON has no undefined
  const fields = { NOTE: null, SOURCE: null };
  const prepared = `${TMP}/historical-${year}-input.json`;
  writeJson(prepared, collection(features.map((feature) => ({ ...feature, properties: { ...fields, ...feature.properties } }))));

  const output = `${TMP}/historical-${year}.geojson`;
  await run(`-i ${prepared} -filter 'NAME != null' -filter-fields NAME,SUBJECTO,PARTOF,BORDERPRECISION,NOTE,SOURCE -rename-fields name=NAME,suzerain=SUBJECTO,partOf=PARTOF,precision=BORDERPRECISION,note=NOTE,source=SOURCE -simplify variable interval="note ? ${CORRECTED_TOLERANCE} : ${TOLERANCE}" keep-shapes -clip ${LAND} -o ${output} ${PRECISION}`);
  const result = readJson(output).features;
  for (const { properties } of result) {
    for (const [field, value] of Object.entries(properties)) {
      if (value === null) delete properties[field];
      else if (typeof value === 'string') properties[field] = value.trim();
    }
  }
  return result;
}

export async function importRows() {
  /** Rows still valid at the current snapshot, by content key. */
  const open = new Map();
  const rows = [];
  for (const year of SNAPSHOTS) {
    const present = new Set();
    for (const feature of await snapshot(year)) {
      const contentKey = digest([feature.properties, feature.geometry]);
      if (present.has(contentKey)) continue;
      present.add(contentKey);
      if (!open.has(contentKey)) open.set(contentKey, { ...feature, properties: { ...feature.properties, from: year } });
    }
    for (const [contentKey, row] of open) {
      if (present.has(contentKey)) continue;
      row.properties.to = year;
      rows.push(row);
      open.delete(contentKey);
    }
  }
  rows.push(...open.values());

  // Rows of a named polity share an entity. Nameless rows get none (they
  // are unrelated) and an id from their geometry instead.
  const keyed = rows.map((row) => {
    const order = digest(row.geometry);
    const entity = slug(row.properties.name);
    if (entity) row.properties.entity = entity;
    return { order, row, stem: entity || `unnamed-${order.slice(0, 8)}` };
  });
  // Deterministic order before numbering parts that share a name and start year.
  const ordered = keyed
    .toSorted((a, b) =>
      a.stem.localeCompare(b.stem) ||
      a.row.properties.from - b.row.properties.from ||
      a.order.localeCompare(b.order));
  const stems = new Map(ordered.map(({ row, stem }) => [row, stem]));
  return assignIds(ordered.map(({ row }) => row), (row) => `${stems.get(row)}@${row.properties.from}`);
}

/** A row's colour, from its suzerain, so an empire's subjects match. */
const hueOf = ({ properties }) => hueFromString(properties.suzerain || properties.name || properties.id);

/**
 * Smallest part given a label, in km². The app shows smaller parts' labels
 * only when zoomed in; a polity's largest part is labelled whatever its size.
 */
const MIN_LABEL_AREA = 500;

/** Whether a row or label is shown in a year. */
const shownIn = (year) => ({ properties }) => properties.from <= year && (properties.to === undefined || year < properties.to);
/** The polity a row belongs to: rows of a named polity share an entity. */
const polityOf = ({ properties }) => properties.entity || properties.id;
/** The years where what is shown can change: every `from` and `to`. */
const changesOf = (features) => [...new Set(features.flatMap(({ properties }) => [properties.from, properties.to]))]
  .filter((year) => year !== undefined)
  .toSorted((a, b) => a - b);

/**
 * When each row is its polity's largest: a polity may have several rows at
 * once (a sliver cut off by a correction, say). Spans run `from`
 * (inclusive) `to` (exclusive), like rows. Equal areas: the first row wins,
 * so the result depends only on the rows.
 */
function largestSpans(rows, areaOf) {
  const spans = new Map(rows.map((row) => [row, []]));
  for (const group of Map.groupBy(rows, polityOf).values()) {
    let current;
    for (const year of changesOf(group)) {
      let largest;
      for (const row of group.filter(shownIn(year))) {
        if (!largest || areaOf(row) > areaOf(largest)) largest = row;
      }
      if (largest === current?.row) continue;
      if (current) current.to = year;
      current = largest ? { from: year, row: largest } : undefined;
      if (current) spans.get(largest).push(current);
    }
  }
  return spans;
}

/** A row's time split by whether it is its polity's largest. */
function splitByLargest({ properties }, spans) {
  const pieces = [];
  let cursor = properties.from;
  for (const { from, to } of spans) {
    if (from > cursor) pieces.push({ from: cursor, to: from });
    pieces.push({ from, main: true, to });
    cursor = to;
    if (cursor === undefined) return pieces;
  }
  if (properties.to === undefined || cursor < properties.to) pieces.push({ from: cursor, to: properties.to });
  return pieces;
}

/**
 * Fails the build unless, whatever the rows: ids are unique, every label is
 * shown only while its row is, and whenever a polity is shown exactly one of
 * its labels is `main` (checked at every year where anything changes, since
 * nothing changes in between).
 */
function checkLabels(rows, labels, rowOf) {
  const problems = [];
  const ids = new Set();
  for (const label of labels) {
    const { from, id, to } = label.properties;
    if (ids.has(id)) problems.push(`${id}: id used twice`);
    ids.add(id);
    const row = rowOf.get(label).properties;
    const inside = from >= row.from && (row.to === undefined ? true : to !== undefined && to <= row.to);
    if (!inside) problems.push(`${id}: shown ${from}–${to ?? ''} outside its row (${row.from}–${row.to ?? ''})`);
  }
  const labelsOf = Map.groupBy(labels, (label) => polityOf(rowOf.get(label)));
  for (const [polity, group] of Map.groupBy(rows, polityOf)) {
    const own = labelsOf.get(polity) ?? [];
    for (const year of changesOf([...group, ...own])) {
      const shown = group.some(shownIn(year));
      const mains = own.filter((label) => label.properties.main && shownIn(year)(label)).length;
      if (mains !== (shown ? 1 : 0)) problems.push(`${polity} in ${year}: ${mains} main labels`);
    }
  }
  if (problems.length > 0) throw new Error(`historical labels:\n  ${problems.slice(0, 20).join('\n  ')}`);
}

/**
 * An interior point for each part, with its area in km². A part mapshaper
 * finds no point for gets no label; checkLabels fails the build if a
 * polity is left with none.
 */
async function interiorPoints(parts) {
  writeJson(`${TMP}/historical-label-parts.geojson`, collection(parts));
  await run(`-i ${TMP}/historical-label-parts.geojson -each 'area = this.area / 1e6' -points inner -o ${TMP}/historical-labels.geojson ${PRECISION}`);
  return readJson(`${TMP}/historical-labels.geojson`).features
    .filter(({ geometry, properties }) => geometry?.type === 'Point' && Number.isFinite(properties.area));
}

/**
 * Served file: rows coloured by suzerain, plus an interior label point for
 * each part of a named row (`part: 'label'`) with the part's `area` in km²,
 * so the app labels a part once it is large enough on screen. `main` marks
 * the polity's largest part while it is the largest, which the app always
 * labels. Labels on the polygons themselves would repeat per part and per
 * tile.
 *
 * Label points carry no `precision`, so apps that still label the polygons
 * (filtering on it) skip them, and the row's `hue`, which fill colours are
 * worked out from even for points.
 */
export async function build(rows) {
  const coloured = rows.map((row) => ({ ...row, properties: { ...row.properties, hue: hueOf(row) } }));
  const named = coloured.filter(({ properties }) => properties.name);
  // Parts with no area (collapsed by simplification) can't hold a label.
  const parts = named.flatMap((row, index) => polygonsOf(row.geometry).filter((polygon) => ringArea(polygon[0]) > 0).map((coordinates) => ({
    geometry: { coordinates, type: 'Polygon' },
    properties: { index },
    type: 'Feature',
  })));
  const points = parts.length > 0 ? await interiorPoints(parts) : [];

  const own = Map.groupBy(points, ({ properties }) => named[properties.index]);
  for (const row of named) if (!own.has(row)) own.set(row, []);
  // A row ranks by its largest part, so `main` is the polity's largest
  // part; a row without a labelled part never counts as its largest.
  const areas = new Map(named.map((row) => [row, Math.max(-1, ...own.get(row).map(({ properties }) => properties.area))]));
  const spans = largestSpans(named, (row) => areas.get(row));

  const labels = [];
  const rowOf = new Map();
  for (const row of named) {
    const { entity, hue, id, name } = row.properties;
    const sizes = own.get(row).map(({ properties }) => properties.area);
    const largest = sizes.indexOf(Math.max(...sizes));
    let number = 0;
    for (const [index, { geometry, properties: { area } }] of own.get(row).entries()) {
      const pieces = index === largest ? splitByLargest(row, spans.get(row)) : [row.properties];
      for (const { from, main, to } of pieces) {
        if (!main && area < MIN_LABEL_AREA) continue;
        number += 1;
        const label = {
          geometry,
          properties: { area: Math.round(area), entity, from, hue, id: `${id}.label${number}`, main, name, part: 'label', to },
          type: 'Feature',
        };
        labels.push(label);
        rowOf.set(label, row);
      }
    }
  }
  checkLabels(named, labels, rowOf);
  return [...coloured, ...labels];
}
