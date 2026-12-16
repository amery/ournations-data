import { describe, expect, it } from 'vitest';

import {
  naturalEarthDisputedTypes,
  naturalEarthFeatureClasses,
  naturalEarthRegions,
  naturalEarthSubregions,
} from '../index';

describe('@ournations/natural-earth', () => {
  it.each([
    { name: 'naturalEarthDisputedTypes', values: naturalEarthDisputedTypes },
    { name: 'naturalEarthFeatureClasses', values: naturalEarthFeatureClasses },
    { name: 'naturalEarthRegions', values: naturalEarthRegions },
    { name: 'naturalEarthSubregions', values: naturalEarthSubregions },
  ])('exports $name as a list of strings', ({ values }) => {
    expect(values.length).toBeGreaterThan(0);
    for (const value of values) {
      expect(value).toBeTypeOf('string');
    }
  });
});
