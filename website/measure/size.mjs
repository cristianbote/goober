import { build } from 'esbuild';
import { gzipSync } from 'zlib';

const out = {};
for (const name of ['goober', 'emotion', 'sc']) {
    const r = await build({
        entryPoints: [new URL(`./${name}.js`, import.meta.url).pathname],
        bundle: true,
        minify: true,
        write: false,
        format: 'esm',
        external: ['react', 'react-dom'],
        define: { 'process.env.NODE_ENV': '"production"' }
    });
    out[name] = gzipSync(r.outputFiles[0].contents, { level: 9 }).length;
}
console.log(JSON.stringify(out));
