import { describe, expect, it } from 'vitest';

import { jsonNull } from '../index';

describe('@ournations/test-utils', () => {
  it('exports jsonNull as null', () => {
    expect(jsonNull).toBeNull();
  });
});
