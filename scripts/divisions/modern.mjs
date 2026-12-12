// Contemporary states as a reference (the "imperial lens"), with disputed
// areas drawn over them, hatched (`part`). Natural Earth draws borders as
// controlled on the ground (Crimea inside Russia); where the UN takes a
// position (curation/un-positions.mjs) it wins: the area joins the state
// the UN recognises, or no state, and its card cites the UN source. Other
// claims Natural Earth notes keep its state and its note.
import { UN_POSITIONS } from '../../curation/un-positions.mjs';
import {
  assignIds,
  collection,
  PRECISION,
  readJson,
  run,
  slug,
  source,
  TMP,
  writeJson,
} from '../common.mjs';

export const key = 'modern';
export const attribution = 'Modern borders and disputed areas: Natural Earth, public domain; changed to UN positions (curation/un-positions.mjs, CC BY-SA 4.0).';

const COUNTRIES = source('natural-earth', 'ne_10m_admin_0_countries.geojson');
const DISPUTED = source('natural-earth', 'ne_10m_admin_0_disputed_areas.geojson');

/** Natural Earth's short notes as sentences: `Admin. by Russia; Claimed by Ukraine` → `Administered by Russia; claimed by Ukraine`. */
function expandNote(note) {
  return note
    .trim()
    .replaceAll(/\bAdmin\.?\s+by\b/gi, 'Administered by')
    .replaceAll(/\bSelf admin\./g, 'Self-administered')
    .replaceAll('Azer.', 'Azerbaijan')
    .replaceAll(/;\s*([A-Z])(?=[a-z])/g, (_, letter) => `; ${letter.toLowerCase()}`);
}

const feature = (properties, geometry) => ({ geometry, properties, type: 'Feature' });

/** Overlay row for a disputed area: the UN position if there is one, else Natural Earth's note. */
function overlay(name, geometry, position, upstream) {
  return feature({
    kind: position?.kind ?? upstream.TYPE.toLowerCase(),
    name,
    note: position?.note ?? expandNote(upstream.NOTE_BRK),
    part: 'disputed',
    source: position?.source,
  }, geometry);
}

/** Positions on whole Natural Earth countries, by code. */
const COUNTRY_POSITIONS = new Map(Object.entries(UN_POSITIONS)
  .filter(([, position]) => position.country)
  .map(([name, position]) => [position.country, { name, position }]));

export async function importRows() {
  const disputed = readJson(DISPUTED).features
    .filter(({ properties: p }) => /claimed/i.test(p.NOTE_BRK ?? '') || p.BRK_NAME in UN_POSITIONS);
  const countries = readJson(COUNTRIES).features;
  const stateOf = new Map(countries.map(({ properties: p }) => [p.ADM0_A3, p]));

  // Areas the UN places differently leave the state Natural Earth puts them
  // in: those it draws as countries of their own (Taiwan, Somaliland…) are
  // dropped, the rest cut out; then each joins the state the UN recognises.
  const moved = disputed.filter(({ properties: p }) => UN_POSITIONS[p.BRK_NAME]?.state !== undefined);
  const absorbed = new Set(moved
    .filter(({ properties: p }) => stateOf.get(p.ADM0_A3)?.NAME === p.BRK_NAME)
    .map(({ properties: p }) => p.ADM0_A3));
  for (const { properties: p } of moved) {
    const target = UN_POSITIONS[p.BRK_NAME].state;
    if (target && !stateOf.has(target)) throw new Error(`modern: unknown state ${target} for ${p.BRK_NAME}`);
  }
  for (const [name, position] of Object.entries(UN_POSITIONS)) {
    const found = position.country ?
      stateOf.has(position.country) :
      disputed.some(({ properties: p }) => p.BRK_NAME === name);
    if (!found) throw new Error(`modern: Natural Earth has nothing called ${name}`);
  }

  const stateRow = (a3) => {
    const p = stateOf.get(a3);
    return { a3, name: p.NAME, sovereign: COUNTRY_POSITIONS.get(a3)?.position.sovereign ?? p.SOVEREIGNT };
  };
  writeJson(`${TMP}/modern-states.json`, collection(countries
    .filter(({ properties: p }) => !absorbed.has(p.ADM0_A3))
    .map(({ geometry, properties: p }) => feature(stateRow(p.ADM0_A3), geometry))));
  writeJson(`${TMP}/modern-moved.json`, collection(moved.map(({ geometry, properties: p }) => {
    const target = UN_POSITIONS[p.BRK_NAME].state;
    return feature(target ? stateRow(target) : { a3: '' }, geometry);
  })));
  writeJson(`${TMP}/modern-overlays.json`, collection([
    ...disputed
      .filter(({ properties: p }) => UN_POSITIONS[p.BRK_NAME]?.kind !== 'resolved')
      .map(({ geometry, properties: p }) => overlay(p.BRK_NAME, geometry, UN_POSITIONS[p.BRK_NAME], p)),
    ...countries
      .filter(({ properties: p }) => COUNTRY_POSITIONS.has(p.ADM0_A3))
      .map(({ geometry, properties: p }) => {
        const { name, position } = COUNTRY_POSITIONS.get(p.ADM0_A3);
        return overlay(name, geometry, position);
      }),
  ]));

  // Same source scale throughout, so cut edges match exactly; simplified as
  // one layer so states and overlays keep shared borders.
  await run([
    `-i ${TMP}/modern-moved.json name=moved`,
    `-i ${TMP}/modern-states.json name=states`,
    '-erase moved target=states',
    '-filter \'a3 !== ""\' target=moved',
    '-merge-layers target=states,moved force name=states',
    '-dissolve2 a3 copy-fields=name,sovereign',
    '-each \'part="state"\'',
    `-i ${TMP}/modern-overlays.json name=overlays`,
    '-merge-layers target=states,overlays force name=modern',
    '-simplify 6% keep-shapes',
    `-o ${TMP}/modern.geojson geojson-type=FeatureCollection ${PRECISION}`,
  ].join(' '));
  const rows = readJson(`${TMP}/modern.geojson`).features;
  for (const row of rows) {
    for (const [field, value] of Object.entries(row.properties)) {
      if (value === null || value === undefined) delete row.properties[field];
    }
  }
  return assignIds(rows, (row) => row.properties.part === 'disputed' ?
    `disputed-${slug(row.properties.name) || 'unnamed'}` :
    row.properties.a3.toLowerCase());
}
