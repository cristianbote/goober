# Measure

Reproduces the numbers on the landing page.

```sh
npm i
npm run size    # min + gzip bytes of one styled button, react external
npm run bench   # SSR renderToString ops/sec
```

`src/data/measurements.json` holds the results. `ssr[].opsPerSec` is the median of the five runs listed in `ssrRuns` (run `npm run bench` five times and take the median). Emotion's numbers vary a lot between runs, so the raw runs are kept.
