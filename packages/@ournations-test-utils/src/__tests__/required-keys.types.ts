// `RequiredKeys`, checked by the type check (`tsconfig.tests.json`), not
// run by vitest.
import { expectTypeOf } from 'vitest';

import type { RequiredKeys } from '../index';

interface Fields {
  maybeNull: null | string
  maybeUndefined: string | undefined
  optional?: string
  optionalUndefined?: string | undefined
  required: string
}

// A key is required unless it is marked optional, whatever its values.
expectTypeOf<RequiredKeys<Fields>>().toEqualTypeOf<
  'maybeNull' | 'maybeUndefined' | 'required'
>();

// None when every key is optional.
expectTypeOf<RequiredKeys<Partial<Fields>>>().toEqualTypeOf<never>();
