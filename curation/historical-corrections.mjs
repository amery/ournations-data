// Corrections to aourednik/historical-basemaps, each with its reason.
// Corrected polygons carry a `NOTE` (shown on the map) and a `SOURCE`, so
// the map says where each claim comes from. Field names are upstream's
// (NAME, SUBJECTO = overlord, PARTOF); scripts/divisions/historical.mjs
// applies them.
//
// Israel and Palestine. Upstream's 1938 snapshot has an "Israel" polygon on
// top of Mandatory Palestine, and from 1945 on its "Israel" covers the whole
// former Mandate, the West Bank and Gaza included. Israel was declared on
// 14 May 1948; the 1949 armistice lines (the Green Line) left the West Bank,
// with East Jerusalem, to Jordan and the Gaza Strip to Egypt until 1967,
// when Israel occupied both. Their shapes come from Natural Earth.
import { UN_POSITIONS } from './un-positions.mjs';

/**
 * Years added between upstream snapshots: each is a copy of the latest
 * snapshot before it, plus that year's corrections.
 */
export const EXTRA_YEARS = [1948, 1967];

const CORRECTED = 'Our Nations correction of historical-basemaps';

const MANDATE = {
  NAME: 'Mandatory Palestine (GB)',
  NOTE: 'British Mandate until 14 May 1948; historical-basemaps labels this snapshot Israel.',
  PARTOF: 'Mandatory Palestine (GB)',
  SOURCE: CORRECTED,
  SUBJECTO: 'United Kingdom of Great Britain and Ireland',
};

const ISRAEL = {
  NOTE: 'Within the 1949 armistice lines (Green Line); historical-basemaps extends it over the West Bank and Gaza.',
  SOURCE: `${CORRECTED}; armistice lines from Natural Earth`,
};

const OCCUPIED = 'Occupied by Israel since 1967; part of the occupied Palestinian territory.';
const UN_OCCUPATION = UN_POSITIONS['East Jerusalem'].source;

const ARMISTICE = {
  gaza: {
    NAME: 'Gaza Strip',
    NOTE: 'Under Egyptian administration from 1948 to 1967.',
    SOURCE: CORRECTED,
    SUBJECTO: 'Egypt',
  },
  westBank: {
    NAME: 'West Bank',
    NOTE: 'Held by Jordan from 1948 and annexed in 1950, an annexation few states recognised; occupied by Israel in 1967.',
    SOURCE: CORRECTED,
    SUBJECTO: 'Jordan',
  },
};
const OCCUPATION = {
  gaza: { NAME: 'Gaza Strip', NOTE: OCCUPIED, SOURCE: UN_OCCUPATION },
  westBank: { NAME: 'West Bank', NOTE: `${OCCUPIED} Includes East Jerusalem.`, SOURCE: UN_OCCUPATION },
};
const OSLO = {
  gaza: { NAME: 'Gaza Strip', NOTE: `${OCCUPIED} Self-governed by the Palestinian Authority from 1994 (Oslo Accords).`, SOURCE: UN_OCCUPATION },
  westBank: { NAME: 'West Bank', NOTE: `${OCCUPIED} Includes East Jerusalem; partly self-governed by the Palestinian Authority from 1994 (Oslo Accords).`, SOURCE: UN_OCCUPATION },
};

/** Upstream polygons to remove, by year: names. */
export const DROP = {
  // On top of Mandatory Palestine, years before Israel existed.
  1938: ['Israel'],
};

/** Upstream polygons to relabel, by year: name → new fields. */
export const RELABEL = {
  1945: { Israel: MANDATE },
  1948: { Israel: ISRAEL },
  1960: { Israel: ISRAEL },
  1967: { Israel: ISRAEL },
  1994: { Israel: ISRAEL },
  2010: { Israel: ISRAEL },
};

/**
 * Territories cut out of an upstream polygon, by year: the polygon's name
 * and, per Natural Earth shape (`gaza`, `westBank`), the fields of the new
 * polygon. Each territory is clipped to that polygon, so its neighbours keep
 * their upstream shapes.
 */
export const CUT = {
  1948: { from: 'Israel', territories: ARMISTICE },
  1960: { from: 'Israel', territories: ARMISTICE },
  1967: { from: 'Israel', territories: OCCUPATION },
  1994: { from: 'Israel', territories: OSLO },
  2010: { from: 'Israel', territories: OSLO },
};
