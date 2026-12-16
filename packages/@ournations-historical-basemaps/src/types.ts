/**
 * The properties of historical-basemaps' features, and the closed sets of
 * values among them, as its snapshots hold them on 1 December 2026. The
 * type names some of the snapshots' fields; the snapshots carry more.
 */

/** The values of {@link HistoricalBasemapsBorderPrecision}. */
export const historicalBasemapsBorderPrecisions = [0, 1, 2, 3] as const;

/**
 * How precise a border is, its `BORDERPRECISION`: 1 approximate, 2
 * moderately precise, 3 determined by international law. Its README
 * doesn't define the 0 a few features carry.
 */
export type HistoricalBasemapsBorderPrecision =
  (typeof historicalBasemapsBorderPrecisions)[number];

/**
 * `world_<year>.geojson`, and `world_bc<year>.geojson` for years BC: a
 * polity, or an unnamed area, in a snapshot.
 */
export interface HistoricalBasemapsProperties {
  BORDERPRECISION: HistoricalBasemapsBorderPrecision
  /** The polity's name: null or blank for an area without one. */
  NAME: null | string
  /** The larger cultural area the polity is part of. */
  PARTOF: null | string
  /** The colonial power over the polity, or the polity's own name. */
  SUBJECTO: null | string
}
