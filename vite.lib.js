import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { defineConfig } from 'vite';

// Fails the build when a file listed in package.json "filesize" gzips over its budget.
const sizeBudget = {
    name: 'size-budget',
    generateBundle(_, bundle) {
        const budgets = JSON.parse(readFileSync('package.json', 'utf8')).filesize || {};
        for (const { fileName, code } of Object.values(bundle)) {
            const max = parseInt(budgets['./dist/' + fileName]?.gzip);
            const size = gzipSync(code, { level: 9 }).length;
            if (size > max) this.error(`${fileName} is ${size} B gzipped, over ${max} B`);
        }
    }
};

/** Builds a package's entry (src/index.js by default) to dist/<file>.{cjs,esm.js,modern.js,umd.js}. */
export const lib = (name, file, entry = 'src/index.js') =>
    defineConfig({
        plugins: [sizeBudget],
        build: {
            outDir: 'dist',
            // Evergreen browsers and current Node; webpack 4 can't parse this output
            target: 'es2022',
            lib: { entry, name },
            rolldownOptions: {
                external: ['goober'],
                output: [
                    { format: 'cjs', entryFileNames: file + '.cjs' },
                    // The same build twice: "module" names .esm.js, "exports" and the README badge .modern.js
                    { format: 'es', entryFileNames: file + '.esm.js' },
                    { format: 'es', entryFileNames: file + '.modern.js' },
                    {
                        format: 'umd',
                        entryFileNames: file + '.umd.js',
                        name,
                        globals: { goober: 'goober' }
                    }
                ].map((o) => ({
                    ...o,
                    minify: true,
                    comments: false,
                    generatedCode: { symbols: false }
                }))
            }
        }
    });
