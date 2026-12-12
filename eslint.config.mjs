// @ts-check
import { defineConfig } from '@poupe/eslint-config';
import globals from 'globals';

export default defineConfig({
  ignores: ['.cache/**', 'dist/**', 'divisions/**', 'sources/**'],
}, {
  files: ['**/*.mjs'],
  languageOptions: { globals: globals.node },
});
