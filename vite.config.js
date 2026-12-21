import { fileURLToPath } from 'node:url';
import { playwright } from '@vitest/browser-playwright';
import dts from 'vite-plugin-dts';
import { lib } from './vite.lib.js';

const core = lib('goober', 'goober', 'src/index.ts');

// Tests that fake a server environment, or read files from disk.
const node = [
    'src/__tests__/component-ids.test.js',
    'src/core/__tests__/get-sheet-ssr.test.js',
    'src/core/__tests__/get-sheet-no-window.test.js',
    'src/core/__tests__/get-sheet-deno-ssr.test.js',
    'packages/**/*.test.js'
];

// Vitest writes the project name into each instance, so every project needs its own
const browser = () => ({
    enabled: true,
    headless: true,
    provider: playwright(),
    instances: [{ browser: 'chromium' }]
});

export default {
    ...core,
    plugins: [
        ...core.plugins,
        // Writes dist/index.d.ts, and the files it imports, from the source
        dts({
            include: ['src/**/*.ts'],
            // The UMD build's global
            beforeWriteFile: (filePath, content) => {
                if (filePath.endsWith('index.d.ts'))
                    return { content: content + '\nexport as namespace goober;\n' };
            }
        })
    ],
    resolve: { alias: { goober: fileURLToPath(new URL('src/index.ts', import.meta.url)) } },
    oxc: { jsx: { runtime: 'classic', pragma: 'h', development: false } },
    test: {
        globals: true,
        projects: [
            { extends: true, test: { name: 'node', include: node } },
            {
                extends: true,
                test: { name: 'benchmark', include: ['benchmarks/*.bench.jsx'], browser: browser() }
            },
            {
                extends: true,
                test: {
                    name: 'chromium',
                    include: ['**/*.test.{js,jsx}'],
                    exclude: [...node, '**/node_modules/**'],
                    browser: browser()
                }
            }
        ]
    }
};
