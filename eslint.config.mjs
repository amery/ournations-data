// @ts-check
import { defineConfig } from '@poupe/eslint-config';
import globals from 'globals';

export default defineConfig({
  // Packages lint themselves, with their own configuration.
  ignores: ['.cache/**', '.tmp/**', 'dist/**', 'divisions/**', 'packages/**', 'sources/*/'],
}, {
  files: ['**/*.mjs'],
  languageOptions: { globals: globals.node },
});
