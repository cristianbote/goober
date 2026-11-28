# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Existing: Preact, Vite, prerendered static HTML, styled with goober itself.

## Users
Front-end and full-stack developers choosing a css-in-js library, and the coding agents (Claude Code, Cursor, Copilot, OpenCode) working in their repos. They are comparing bundle size, API familiarity and SSR support. (Inferred from the README and the maintainer's brief.)

## Product Purpose
goober is a css-in-js library with the `styled` / `css` / `keyframes` / `extractCss` API in about 1.2 KB gzipped. The landing page exists to make a developer or an agent try it in under a minute.

## Positioning
The `styled` paradigm at roughly a tenth of the bundle cost of emotion or styled-components. Framework agnostic via `setup(pragma)`, and renders into any target, including shadow roots.

## Capabilities and Constraints
- Measured 2026-11-28 (goober 2.2.0, emotion 11.14 / @emotion/styled 11.14.1, styled-components 6.7.0, esbuild 0.28, minified + gzip level 9, react external): goober 1,275 B, emotion 11,236 B, styled-components 11,092 B.
- SSR benchmark (README scenario, two runs, ops/sec): goober ~213k, emotion ~84-94k, styled-components ~32k.
- Not supported: `.attrs`, `.withComponent`, labels, ClassNames, default export. `styled.div` needs the babel plugin or macro.
- `setup(pragma)` must run once before `styled`.
- Docs live at goober.js.org (Docusaurus). The site is goober.rocks.
- Do not invent customers, testimonials or download counts.

## Brand Commitments
- Name: goober, lowercase.
- Tagline: "A less than 1KB css-in-js solution." The peanut pun: "css-in-js at the cost of peanuts".
- The user pinned dark as the base theme, sharpened, and asked for an agent-ready presentation (llms.txt, skill, markdown routes).
