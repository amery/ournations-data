// The types of historical-basemaps' properties, against real features:
// compile-time assertions, checked by the type check
// (`tsconfig.tests.json`), not run by vitest. `satisfies` fails on a field
// the types leave out, and `expectTypeOf` on a change to the required
// fields or a closed set opened.
import { jsonNull, type RequiredKeys } from '@ournations/test-utils';
import { expectTypeOf } from 'vitest';

import type { HistoricalBasemapsProperties } from '../index';

/** Fields of real features, as the snapshots hold them. */
const FEATURES = {
  polity: {
    BORDERPRECISION: 1,
    NAME: 'Aaniiih',
    PARTOF: 'Aaniiih',
    SUBJECTO: 'Gros Ventre',
  } satisfies HistoricalBasemapsProperties,
  unnamedArea: {
    BORDERPRECISION: 1,
    NAME: jsonNull,
    PARTOF: jsonNull,
    SUBJECTO: jsonNull,
  } satisfies HistoricalBasemapsProperties,
};

// It requires the fields every feature of the snapshots carries, and no
// others.
expectTypeOf<RequiredKeys<HistoricalBasemapsProperties>>().toEqualTypeOf<
  'BORDERPRECISION' | 'NAME' | 'PARTOF' | 'SUBJECTO'
>();

// It takes only the known values of closed sets.
expectTypeOf({ ...FEATURES.polity, BORDERPRECISION: 4 as const })
  .not.toExtend<HistoricalBasemapsProperties>();
