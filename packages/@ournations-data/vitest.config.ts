import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/__tests__/**/*.test.ts'],
  },
  // tsconfig.json leaves the tests out, so Vite's search for the
  // configuration that matches them would climb out of the package.
  tsconfig: 'tsconfig.tests.json',
});
