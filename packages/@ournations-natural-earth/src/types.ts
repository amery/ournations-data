/**
 * The properties of Natural Earth's features, file by file, and the
 * closed sets of values among them, as the files of 5.2.0-pre hold them.
 * Each type names some of its file's fields; the files carry more.
 */

/** The values of {@link NaturalEarthFeatureClass}. */
export const naturalEarthFeatureClasses = [
  'Basin',
  'Coast',
  'Continent',
  'Delta',
  'Depression',
  'Desert',
  'Dragons-be-here',
  'Foothills',
  'Geoarea',
  'Gorge',
  'Island',
  'Island group',
  'Isthmus',
  'Lake',
  'Lowland',
  'Pen/cape',
  'Peninsula',
  'Plain',
  'Plateau',
  'Range/mtn',
  'Tundra',
  'Valley',
  'Wetlands',
] as const;

/**
 * What a geography region is: `FEATURECLA` of
 * `ne_10m_geography_regions_polys`.
 */
export type NaturalEarthFeatureClass =
  (typeof naturalEarthFeatureClasses)[number];

/** The values of {@link NaturalEarthRegion}. */
export const naturalEarthRegions = [
  'Africa',
  'Antarctica',
  'Asia',
  'Europe',
  'North America',
  'Oceania',
  'Seven seas (open ocean)',
  'South America',
] as const;

/** Where a geography region is: its `REGION`. */
export type NaturalEarthRegion = (typeof naturalEarthRegions)[number];

/** The values of {@link NaturalEarthSubregion}. */
export const naturalEarthSubregions = [
  'Arabian Sea',
  'Arctic Archipelago',
  'Arctic Ocean',
  'Australasia',
  'Bay of Bengal',
  'British Isles',
  'Central America',
  'Comores',
  'Falkland Islands',
  'Galapagos Islands',
  'Greenland',
  'Iceland',
  'Indian Ocean',
  'Is. Revillagigedo',
  'Malay Archipelago',
  'Mascarene Islands',
  'Mediterranean Sea',
  'Melanesia',
  'Micronesia',
  'New Zealand',
  'North Atlantic Ocean',
  'Polynesia',
  'Seychelles',
  'South Atlantic Ocean',
  'South China Sea',
  'Southern Atlantic Ocean',
  'Southern Indian Ocean',
  'West Indies',
] as const;

/** Where a geography region is, closer: its `SUBREGION`. */
export type NaturalEarthSubregion = (typeof naturalEarthSubregions)[number];

/** The values of {@link NaturalEarthDisputedType}. */
export const naturalEarthDisputedTypes = [
  'Breakaway',
  'Disputed',
  'Geo subunit',
  'Geo unit',
  'Indeterminate',
  'Lease',
  'Overlay',
] as const;

/** What a disputed area is: `TYPE` of `ne_10m_admin_0_disputed_areas`. */
export type NaturalEarthDisputedType =
  (typeof naturalEarthDisputedTypes)[number];

/** `ne_50m_rivers_lake_centerlines`: a river. */
export interface NaturalEarthRiverProperties {
  name: null | string
  scalerank: number
}

/** `ne_10m_geography_regions_polys`: a named geography region. */
export interface NaturalEarthRegionProperties {
  FEATURECLA: NaturalEarthFeatureClass
  MIN_LABEL: number
  NAME: string
  REGION: NaturalEarthRegion
  SCALERANK: number
  /** Null for most regions. */
  SUBREGION: NaturalEarthSubregion | null
}

/** `ne_10m_admin_0_countries`: a country. */
export interface NaturalEarthCountryProperties {
  ADM0_A3: string
  NAME: string
  SOVEREIGNT: string
}

/** `ne_10m_admin_0_disputed_areas`: a disputed area. */
export interface NaturalEarthDisputedProperties {
  ADM0_A3: string
  BRK_NAME: string
  NOTE_BRK: null | string
  TYPE: NaturalEarthDisputedType
}

/** `ne_10m_admin_1_states_provinces`: a province. */
export interface NaturalEarthProvinceProperties {
  adm0_a3: string
  geonunit: null | string
  name: null | string
  region: null | string
}
