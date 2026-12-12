// Contemporary states as a reference (the "imperial lens"), with disputed
// areas as hatched overlays (`part`), as Natural Earth draws them: its
// default borders follow de facto control, and an area counts as disputed
// when Natural Earth notes a claim on it.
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
export const attribution = 'Modern borders and disputed areas: Natural Earth, public domain.';

const COUNTRIES = source('natural-earth', 'ne_10m_admin_0_countries.geojson');
const DISPUTED = source('natural-earth', 'ne_10m_admin_0_disputed_areas.geojson');

/** Natural Earth's terse notes as sentences: `Admin. by Russia; Claimed by Ukraine` → `Administered by Russia; claimed by Ukraine`. */
function expandNote(note) {
  return note
    .trim()
    .replaceAll(/\bAdmin\.?\s+by\b/gi, 'Administered by')
    .replaceAll(/\bSelf admin\./g, 'Self-administered')
    .replaceAll('Azer.', 'Azerbaijan')
    .replaceAll(/;\s*([A-Z])(?=[a-z])/g, (_, letter) => `; ${letter.toLowerCase()}`);
}

const feature = (properties, geometry) => ({ geometry, properties, type: 'Feature' });

export async function importRows() {
  const disputed = readJson(DISPUTED).features
    .filter(({ properties: p }) => /claimed/i.test(p.NOTE_BRK ?? ''));
  const countries = readJson(COUNTRIES).features;

  writeJson(`${TMP}/modern-states.json`, collection(countries.map(({ geometry, properties: p }) =>
    feature({ a3: p.ADM0_A3, name: p.NAME, part: 'state', sovereign: p.SOVEREIGNT }, geometry))));
  writeJson(`${TMP}/modern-overlays.json`, collection(disputed.map(({ geometry, properties: p }) =>
    feature({ kind: p.TYPE.toLowerCase(), name: p.BRK_NAME, note: expandNote(p.NOTE_BRK), part: 'disputed' }, geometry))));

  // Same source scale throughout; simplified as one layer so states and
  // overlays keep shared borders.
  await run([
    `-i ${TMP}/modern-states.json name=states`,
    `-i ${TMP}/modern-overlays.json name=overlays`,
    '-merge-layers target=states,overlays force name=modern',
    '-simplify 6% keep-shapes',
    `-o ${TMP}/modern.geojson geojson-type=FeatureCollection ${PRECISION}`,
  ].join(' '));
  const rows = readJson(`${TMP}/modern.geojson`).features;
  return assignIds(rows, (row) => row.properties.part === 'disputed' ?
    `disputed-${slug(row.properties.name) || 'unnamed'}` :
    row.properties.a3.toLowerCase());
}
