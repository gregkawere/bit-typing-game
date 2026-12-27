import js from '@eslint/js';
import ts from 'typescript-eslint';

export default ts.config(
  { ignores: ['sw.js', 'dist', 'play', 'dist-preview', 'release', 'test-results', 'playwright-report', 'scripts/sw-template.js'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  { files: ['scripts/*.mjs'], languageOptions: { globals: { process: 'readonly', console: 'readonly', URL: 'readonly' } } },
);
