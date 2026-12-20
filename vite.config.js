import { fileURLToPath } from 'node:url';
import { playwright } from '@vitest/browser-playwright';
import { lib } from './vite.lib.js';

// Tests that fake a server environment, or read files from disk.
const node = [
    'src/__tests__/syntax.test.js',
    'src/__tests__/component-ids.test.js',
    'src/core/__tests__/get-sheet-ssr.test.js',
    'src/core/__tests__/get-sheet-no-window.test.js',
    'src/core/__tests__/get-sheet-deno-ssr.test.js',
    'packages/**/*.test.js'
];

export default {
    ...lib('goober', 'goober'),
    resolve: { alias: { goober: fileURLToPath(new URL('src/index.js', import.meta.url)) } },
    oxc: { jsx: { runtime: 'classic', pragma: 'h', development: false } },
    test: {
        globals: true,
        projects: [
            { extends: true, test: { name: 'node', include: node } },
            {
                extends: true,
                test: {
                    name: 'chromium',
                    include: ['**/*.test.{js,jsx}'],
                    exclude: [...node, '**/node_modules/**'],
                    browser: {
                        enabled: true,
                        headless: true,
                        provider: playwright(),
                        instances: [{ browser: 'chromium' }]
                    }
                }
            }
        ]
    }
};
