import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import ts from 'typescript-eslint'
import hooks from 'eslint-plugin-react-hooks'
import refresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
export default defineConfig(
  globalIgnores([
    'dist/**',
    'dist-native/**',
    'dist-windows/**',
    'release/**',
    '.cache/**',
    'android/**',
    'ios/**',
    'dev-dist/**',
    'coverage/**',
    'test-results/**',
    'playwright-report/**',
    'tham-khao/**',
  ]),
  js.configs.recommended,
  {
    files: ['windows/*.mjs', 'scripts/*.mjs'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [ts.configs.recommended],
    rules: { '@typescript-eslint/no-explicit-any': 'error' },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    extends: [hooks.configs.flat.recommended, refresh.configs.vite],
  },
)
