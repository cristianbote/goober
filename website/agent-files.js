import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
const docsDir = join(root, '..', 'docs', 'docs');
const site = 'https://goober.rocks';
const docsSite = 'https://goober.js.org';
const data = JSON.parse(readFileSync(join(root, 'src/data/measurements.json'), 'utf8'));

// Same order as docs/sidebars.js
const pages = [
    ['introduction', 'Introduction', 'What goober is, install, and a first styled component'],
    [
        'api/styled',
        'styled',
        'Create components with template strings, functions, objects or arrays'
    ],
    [
        'api/setup',
        'setup',
        'Required once at the entry file: pragma, prefixer, theme, forwardProps'
    ],
    ['api/css', 'css', 'Get a class name, no framework needed'],
    ['api/targets', 'targets', 'Render styles into a shadow root or any other node'],
    ['api/extractCss', 'extractCss', 'Critical css for server rendering'],
    ['api/createGlobalStyles', 'createGlobalStyles', 'Global styles as a component'],
    ['api/keyframes', 'keyframes', 'Reusable animations'],
    ['api/shouldForwardProp', 'shouldForwardProp', 'Keep custom props off the DOM'],
    ['integrations/babel-plugin', 'Babel plugin', 'The styled.div syntax'],
    ['integrations/babel-macro-plugin', 'Babel macro', 'styled.div via babel-plugin-macros'],
    ['integrations/gatsby', 'Gatsby', 'gatsby-plugin-goober'],
    ['integrations/preact-cli-plugin', 'Preact CLI', 'Critical css on pre-rendered pages'],
    ['integrations/css-prop', 'CSS prop', 'A css prop on html elements'],
    ['features/checklist', 'Checklist', 'Supported features'],
    ['features/sharing-style', 'Sharing style', 'Extending and the as prop'],
    ['features/autoprefixer', 'Autoprefixer', 'Vendor prefixing via goober/prefixer'],
    ['features/typescript', 'TypeScript', 'Prop types and theme typing'],
    ['contributing', 'Contributing', 'How to contribute']
];

const urlFor = (id) => (id === 'introduction' ? docsSite + '/' : `${docsSite}/${id}`);

const stripFrontmatter = (src) => src.replace(/^---\n[\s\S]*?\n---\n/, '').trim();

const absolutize = (md) =>
    md.replace(
        /\]\((?:\.{1,2}\/)+([\w/-]+)\.md(#[\w-]*)?\)/g,
        (_, id, hash = '') => `](${urlFor(id)}${hash})`
    );

const size = Object.fromEntries(data.size.map((s) => [s.name, s.bytes]));
const ssr = Object.fromEntries(data.ssr.map((s) => [s.name, s.opsPerSec]));
const version = (name) => data.size.find((s) => s.name === name).version;
const kb = (n) => (n / 1024).toFixed(1);
const num = (n) => n.toLocaleString('en-US');

const summary = `goober is a css-in-js library with the styled paradigm in about ${kb(
    size.goober
)} KB gzipped. API: styled, css, keyframes, extractCss, createGlobalStyles, setup. Framework agnostic: call setup(pragma) once before the first styled() call.`;

const llms = `# goober

> ${summary}

Key facts for coding agents:

- Install: \`npm i goober\`.
- Call \`setup(React.createElement)\` (or \`setup(h)\` for Preact) once in the entry file, before any \`styled()\`.
- Import named exports only: \`import { styled, css, keyframes } from 'goober'\`. There is no default export.
- Not supported: \`.attrs\`, \`.withComponent\`, labels, ClassNames. \`styled.div\` needs the babel plugin or macro.
- Add-ons: \`goober/global\`, \`goober/prefixer\`, \`goober/should-forward-prop\`.

## Docs

${pages.map(([id, title, note]) => `- [${title}](${urlFor(id)}): ${note}`).join('\n')}

## Agent resources

- [llms-full.txt](${site}/llms-full.txt): all of the docs above in one file
- [SKILL.md](${site}/skill/SKILL.md): an Agent Skill for goober. Install with \`npx skills add cristianbote/goober\`
- [This site as markdown](${site}/index.md)

## Optional

- [GitHub](https://github.com/cristianbote/goober): source, issues, the README
- [The Great Shave Off](${site}/the-great-shave-off.md): a bounty for removing bytes
`;

const full = `# goober, full documentation

> ${summary}

Generated from the docs at ${docsSite}. Index: ${site}/llms.txt

${pages
    .map(([id, title]) => {
        const body = absolutize(stripFrontmatter(readFileSync(join(docsDir, id + '.md'), 'utf8')));
        return `---\n\n# ${title}\n\nSource: ${urlFor(id)}\n\n${body}`;
    })
    .join('\n\n')}
`;

const home = `# goober

css-in-js at the cost of peanuts. ${summary}

\`\`\`sh
npm i goober
\`\`\`

\`\`\`js
import { styled, setup } from 'goober';
import { createElement } from 'react';

setup(createElement);

const Button = styled('button')\`
    background: royalblue;
    color: white;

    &:hover {
        background: crimson;
    }
\`;
\`\`\`

## Weigh-in

Measured ${data.measuredOn}. ${data.method}

| Library | min + gzip | SSR renderToString |
| --- | --- | --- |
| goober ${version('goober')} | ${num(size.goober)} B | ${num(Math.round(ssr.goober))} ops/sec |
| ${version('emotion')} | ${num(size.emotion)} B | ${num(Math.round(ssr.emotion))} ops/sec |
| styled-components ${version('styled-components')} | ${num(size['styled-components'])} B | ${num(
    Math.round(ssr['styled-components'])
)} ops/sec |

Reproduce: https://github.com/cristianbote/goober/tree/master/website/measure

## Use it with an agent

- Tell it: "Add goober to this project. Read ${site}/llms.txt first."
- Install the skill: \`npx skills add cristianbote/goober\`
- Index: ${site}/llms.txt
- Everything in one file: ${site}/llms-full.txt

## Links

- Docs: ${docsSite}
- GitHub: https://github.com/cristianbote/goober
- npm: https://www.npmjs.com/package/goober
`;

const shave = `# The Great Shave Off

goober is about keeping it small while offering the same functionality. Remove bytes from goober's minified, gzipped output and get paid 1 USD for each 1 B removed.

1. Clone https://github.com/cristianbote/goober
2. Shave off some bytes.
3. Open a PR. An action builds the changes and computes the shavings.
4. Submit an expense on https://opencollective.com/goober for the bytes the action reports.

\`\`\`
-1 B    = 1 USD
-10 B   = 10 USD
-100 B  = 100 USD
\`\`\`
`;

const write = (file, text) => {
    const out = join(dist, file);
    if (!existsSync(dirname(out))) mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, text);
    console.log(`  agent file: ${file} (${Buffer.byteLength(text)} B)`);
};

write('llms.txt', llms);
write('llms-full.txt', full);
write('index.md', home);
write('the-great-shave-off.md', shave);
write('skill/SKILL.md', readFileSync(join(root, '..', 'skills', 'goober', 'SKILL.md'), 'utf8'));
