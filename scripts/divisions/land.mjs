// The land mask under every division (not a division itself): drawn as the
// base of the style, and used to clip the other divisions at import time.
import { LAND } from '../../sources/natural-earth.mjs';
import {
  assignIds,
  PRECISION,
  readJson,
  run,
  TMP,
} from '../common.mjs';

export const key = 'land';
export const attribution = 'Land: Natural Earth, public domain.';

export async function importRows() {
  await run(`-i ${LAND} -simplify 40% keep-shapes -o ${TMP}/land.geojson geojson-type=FeatureCollection ${PRECISION}`);
  const rows = readJson(`${TMP}/land.geojson`).features;
  for (const row of rows) row.properties = {};
  return assignIds(rows, () => 'land');
}
