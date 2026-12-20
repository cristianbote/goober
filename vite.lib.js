import { defineConfig } from 'vite';

/** Builds a package's src/index.js to dist/<file>.{cjs,esm.js,modern.js,umd.js}. */
export const lib = (name, file) =>
    defineConfig({
        build: {
            outDir: 'dist',
            // ES2017 keeps the minifier from writing ?? and ?., which webpack 4 can't parse
            target: 'es2017',
            lib: { entry: 'src/index.js', name },
            rolldownOptions: {
                external: ['goober'],
                output: [
                    { format: 'cjs', entryFileNames: file + '.cjs' },
                    { format: 'es', entryFileNames: file + '.esm.js' },
                    { format: 'es', entryFileNames: file + '.modern.js' },
                    {
                        format: 'umd',
                        entryFileNames: file + '.umd.js',
                        name,
                        globals: { goober: 'goober' }
                    }
                ].map((o) => ({ ...o, minify: true, generatedCode: { symbols: false } }))
            }
        }
    });
