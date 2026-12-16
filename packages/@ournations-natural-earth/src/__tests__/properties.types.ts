// The types of Natural Earth's properties, against real features:
// compile-time assertions, checked by the type check
// (`tsconfig.tests.json`), not run by vitest. `satisfies` fails on a field
// the types leave out, and `expectTypeOf` on a change to the required
// fields or a closed set opened.
import { jsonNull, type RequiredKeys } from '@ournations/test-utils';
import { expectTypeOf } from 'vitest';

import type {
  NaturalEarthCountryProperties,
  NaturalEarthDisputedProperties,
  NaturalEarthProvinceProperties,
  NaturalEarthRegionProperties,
  NaturalEarthRiverProperties,
} from '../index';

/** Fields of real features, as the files of 5.2.0-pre hold them. */
const FEATURES = {
  country: {
    ADM0_A3: 'ABW',
    NAME: 'Aruba',
    SOVEREIGNT: 'Netherlands',
  } satisfies NaturalEarthCountryProperties,
  disputed: {
    ADM0_A3: 'B35',
    BRK_NAME: 'Abkhazia',
    NOTE_BRK: 'Self admin.; Claimed by Georgia',
    TYPE: 'Breakaway',
  } satisfies NaturalEarthDisputedProperties,
  disputedWithoutNote: {
    ADM0_A3: 'ISR',
    BRK_NAME: 'Israel',
    NOTE_BRK: jsonNull,
    TYPE: 'Disputed',
  } satisfies NaturalEarthDisputedProperties,
  province: {
    adm0_a3: 'GBR',
    geonunit: 'England',
    name: 'Cornwall',
    region: 'South West',
  } satisfies NaturalEarthProvinceProperties,
  provinceWithNulls: {
    adm0_a3: 'ATA',
    geonunit: 'Antarctica',
    name: jsonNull,
    region: jsonNull,
  } satisfies NaturalEarthProvinceProperties,
  region: {
    FEATURECLA: 'Island group',
    MIN_LABEL: 4,
    NAME: 'AÇORES',
    REGION: 'Seven seas (open ocean)',
    SCALERANK: 3,
    SUBREGION: 'North Atlantic Ocean',
  } satisfies NaturalEarthRegionProperties,
  regionWithoutSubregion: {
    FEATURECLA: 'Island',
    MIN_LABEL: 6.7,
    NAME: 'Adak',
    REGION: 'North America',
    SCALERANK: 7,
    SUBREGION: jsonNull,
  } satisfies NaturalEarthRegionProperties,
  river: {
    name: 'Abay',
    scalerank: 3,
  } satisfies NaturalEarthRiverProperties,
  riverWithoutName: {
    name: jsonNull,
    scalerank: 6,
  } satisfies NaturalEarthRiverProperties,
};

// Each requires the fields every feature of its file carries, and no
// others.
expectTypeOf<RequiredKeys<NaturalEarthRiverProperties>>().toEqualTypeOf<
  'name' | 'scalerank'
>();
expectTypeOf<RequiredKeys<NaturalEarthRegionProperties>>().toEqualTypeOf<
  'FEATURECLA' | 'MIN_LABEL' | 'NAME' | 'REGION' | 'SCALERANK' | 'SUBREGION'
>();
expectTypeOf<RequiredKeys<NaturalEarthCountryProperties>>().toEqualTypeOf<
  'ADM0_A3' | 'NAME' | 'SOVEREIGNT'
>();
expectTypeOf<RequiredKeys<NaturalEarthDisputedProperties>>().toEqualTypeOf<
  'ADM0_A3' | 'BRK_NAME' | 'NOTE_BRK' | 'TYPE'
>();
expectTypeOf<RequiredKeys<NaturalEarthProvinceProperties>>().toEqualTypeOf<
  'adm0_a3' | 'geonunit' | 'name' | 'region'
>();

// They take only the known values of closed sets.
expectTypeOf({ ...FEATURES.region, FEATURECLA: 'Unknown' as const })
  .not.toExtend<NaturalEarthRegionProperties>();
expectTypeOf({ ...FEATURES.disputed, TYPE: 'Unknown' as const })
  .not.toExtend<NaturalEarthDisputedProperties>();
