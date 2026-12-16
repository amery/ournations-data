/**
 * Helpers for the tests of the ournations-data packages.
 *
 * @packageDocumentation
 */

/**
 * The JSON value `null`, for fixtures of JSON that holds it, so
 * `unicorn/no-null` can stay on for the rest of the code.
 */
// eslint-disable-next-line unicorn/no-null -- JSON has null, not undefined
export const jsonNull = null;

/** The keys of `T` a value has to carry. */
export type RequiredKeys<T> = {
  [K in keyof T]-?: Partial<Pick<T, K>> extends Pick<T, K> ? never : K
}[keyof T];
