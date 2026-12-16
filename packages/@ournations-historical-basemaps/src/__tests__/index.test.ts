import { describe, expect, it } from 'vitest';

import { historicalBasemapsBorderPrecisions } from '../index';

describe('@ournations/historical-basemaps', () => {
  it('exports historicalBasemapsBorderPrecisions as a list of integers', () => {
    expect(historicalBasemapsBorderPrecisions.length).toBeGreaterThan(0);
    for (const value of historicalBasemapsBorderPrecisions) {
      expect(Number.isInteger(value)).toBe(true);
    }
  });
});
