'use strict';
// Finds mistakes in the code. Run with: npm run lint. The rules are listed here, so no extra packages are needed.
const names = list => Object.fromEntries(list.split(/\s+/).map(name => [name, 'readonly']));

const browser = names('self window document navigator location localStorage indexedDB caches crypto fetch console matchMedia getComputedStyle addEventListener setTimeout clearTimeout setInterval clearInterval requestAnimationFrame structuredClone URL Blob FormData Event MessageChannel AbortSignal Request Response SpeechSynthesisUtterance Image Audio Storage DOMException MutationObserver NodeFilter AudioContext CSS URLSearchParams history scrollTo scrollY innerWidth innerHeight dispatchEvent File FileReader TextEncoder TextDecoder');
const node = names('require module process __dirname console setTimeout clearTimeout setInterval clearInterval Buffer URL structuredClone fetch AbortSignal');

const rules = {
  'no-undef': 'error', 'no-unused-vars': ['error', { args: 'after-used', caughtErrors: 'all' }], 'no-redeclare': 'error', 'no-dupe-keys': 'error', 'no-dupe-args': 'error', 'no-dupe-else-if': 'error', 'no-duplicate-case': 'error',
  'no-unreachable': 'error', 'no-const-assign': 'error', 'no-func-assign': 'error', 'no-import-assign': 'error', 'no-self-assign': 'error', 'no-self-compare': 'error', 'no-cond-assign': 'error', 'no-constant-condition': 'error',
  'no-empty': 'error', 'no-fallthrough': 'error', 'no-sparse-arrays': 'error', 'no-unsafe-finally': 'error', 'no-unsafe-negation': 'error', 'no-unsafe-optional-chaining': 'error', 'no-invalid-regexp': 'error', 'no-prototype-builtins': 'error',
  'use-isnan': 'error', 'valid-typeof': 'error', 'getter-return': 'error', 'no-setter-return': 'error', 'no-loss-of-precision': 'error', 'no-async-promise-executor': 'error', 'no-promise-executor-return': 'off', 'no-shadow-restricted-names': 'error',
  eqeqeq: ['error', 'always', { null: 'ignore' }], 'no-var': 'error', 'prefer-const': ['error', { destructuring: 'all' }], strict: ['error', 'global'],
  // Safety: never run text as code, and never clear storage that our other apps share.
  'no-eval': 'error', 'no-implied-eval': 'error', 'no-new-func': 'error', 'no-script-url': 'error', 'no-debugger': 'error',
  'no-restricted-properties': ['error',
    { object: 'document', property: 'write', message: 'Build page parts with textContent instead.' },
    { object: 'localStorage', property: 'clear', message: 'All our apps share this storage. Remove only this app’s own keys.' },
    { object: 'indexedDB', property: 'deleteDatabase', message: 'This would erase people’s information.' }],
  'no-restricted-globals': ['error', { name: 'alert', message: 'Use Kit.open or Kit.toast.' }, { name: 'confirm', message: 'Use Kit.ask.' }, { name: 'prompt', message: 'Use a form in Kit.open.' }]
};

module.exports = [
  { ignores: ['node_modules/', 'test-results/', 'playwright-report/', 'blob-report/'] },
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  { files: ['*.js'], languageOptions: { ecmaVersion: 2024, sourceType: 'script', globals: { ...browser, ...names('APP') } }, rules: { ...rules, 'no-console': 'error' } },
  // The shared files are written as "const Working = …", so the app can use the name.
  { files: ['*.js'], ignores: ['working.js'], languageOptions: { globals: names('Working') } },
  { files: ['working.js', 'saves.js', 'vote.js'], rules: { 'no-unused-vars': ['error', { varsIgnorePattern: '^(Working|Saves|Vote)$' }] } },
  { files: ['version.js', 'starter.js', 'sw.js'], rules: { strict: 'off' } },
  // app.js was written before these checks. It has four leftover names and two "let" that could be "const". They do no harm,
  // and tidying them would send everyone an update for nothing. Remove these exceptions the next time app.js changes.
  { files: ['app.js'], languageOptions: { globals: names('Saves Vote') }, rules: { strict: ['error', 'function'], 'prefer-const': 'off', 'no-unused-vars': ['error', { varsIgnorePattern: '^(startKeys|name|s)$', argsIgnorePattern: '^f$', caughtErrors: 'all' }] } },
  { files: ['sw.js'], languageOptions: { globals: names('importScripts') } },
  { files: ['eslint.config.js', 'playwright.config.js', 'scripts/**/*.js', 'tests/**/*.js'], languageOptions: { ecmaVersion: 2024, sourceType: 'commonjs', globals: node }, rules },
  { files: ['eslint.config.js', 'playwright.config.js', 'scripts/**/*.js'], rules: { 'no-console': 'off' } },
  // Browser tests hand some code to the page, so they use page names too.
  { files: ['tests/browser/**/*.js'], languageOptions: { globals: { ...browser, ...names('APP Working Saves') } } }
];
