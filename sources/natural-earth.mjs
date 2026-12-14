// Natural Earth: public-domain world map data at 1:10m and 1:50m scale,
// <https://www.naturalearthdata.com/>.
//
// Natural Earth draws borders as they are controlled on the ground (Crimea
// inside Russia, for example), not as the UN defines them.
import path from 'node:path';

const file = (name) => path.join('sources', 'natural-earth', 'geojson', `${name}.geojson`);

/** Land, at 1:50m: every division is cut to the coastline. */
export const LAND = file('ne_50m_land');
/** Rivers and lake centre lines, at 1:50m (physical). */
export const RIVERS = file('ne_50m_rivers_lake_centerlines');
/** Named physical regions (physical). */
export const REGIONS = file('ne_10m_geography_regions_polys');
/** Countries: modern states, and building blocks for nations. */
export const COUNTRIES = file('ne_10m_admin_0_countries');
/** Disputed areas (modern). */
export const DISPUTED = file('ne_10m_admin_0_disputed_areas');
/** States and provinces: building blocks for nations (cultural). */
export const PROVINCES = file('ne_10m_admin_1_states_provinces');

/** Every file the scripts read from this source. */
export const FILES = [LAND, RIVERS, REGIONS, COUNTRIES, DISPUTED, PROVINCES];
