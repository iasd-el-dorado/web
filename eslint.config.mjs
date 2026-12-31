// @ts-check
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import eslintPluginAstro from 'eslint-plugin-astro';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores([
    'dist/',
    '.astro/',
    'node_modules/',
    'test-results/',
    'playwright-report/',
    'blob-report/',
    'public/',
    'src/lib/icons.ts'
  ]),

  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,

  {
    files: ['src/**/*.{js,mjs,ts,astro}'],
    languageOptions: {
      globals: {
        ...globals.browser
      }
    }
  },

  {
    files: [
      'scripts/**/*.mjs',
      'astro.config.mjs',
      'eslint.config.mjs',
      'playwright.config.ts'
    ],
    languageOptions: {
      globals: {
        ...globals.node
      }
    }
  },

  // Desactiva reglas de ESLint que conflictúan con Prettier (siempre al final)
  eslintConfigPrettier
]);
