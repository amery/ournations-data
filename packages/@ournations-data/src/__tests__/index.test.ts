import { describe, expect, it } from 'vitest';

import { DATA_ORIGIN } from '../index';

describe('@ournations/data', () => {
  it('names the origin the data is published at', () => {
    expect(DATA_ORIGIN).toBe('https://data.ournations.earth');
  });
});
