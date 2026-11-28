import { styled } from 'goober';
import { Slab, Inner, Title, Lede } from '../../components/ui';
import { CodeBlock } from '../../components/code';

const cards = [
    {
        id: 'styled',
        span: 4,
        text:
            'Components with props-driven styles. Pass a tag, or any component that takes a className.',
        code: `import { styled } from 'goober';

const Button = styled('button')\`
    background: royalblue;
    color: white;

    &:hover {
        background: crimson;
    }
\`;

// Styles can read props
const Dot = styled('span')((props) => ({
    opacity: props.dim ? 0.4 : 1
}));`
    },
    {
        id: 'setup',
        span: 2,
        text: 'Run it once, before the first styled call. goober never imports your framework.',
        code: `import { setup } from 'goober';
import { createElement } from 'react';

// Preact: setup(h)
setup(createElement);`
    },
    {
        id: 'css',
        span: 2,
        text: 'A class name, with no framework at all.',
        code: `import { css } from 'goober';

const card = css\`
    border-radius: 12px;
    padding: 1rem;
\`;

el.classList.add(card);`
    },
    {
        id: 'keyframes',
        span: 2,
        text: 'Declare once, interpolate anywhere.',
        code: `import { styled, keyframes } from 'goober';

const spin = keyframes\`
    to {
        transform: rotate(360deg);
    }
\`;

const Wheel = styled('div')\`
    animation: \${spin} 1s linear infinite;
\`;`
    },
    {
        id: 'extractCss',
        span: 2,
        text: 'Critical css on the server. Hydration picks it up by id.',
        code: `import { extractCss } from 'goober';

const html = renderToString(<App />);

const page =
    '<style id="_goober">' +
    extractCss() +
    '</style>' +
    html;`
    }
];

const extras = [
    ['createGlobalStyles', 'api/createGlobalStyles'],
    ['shouldForwardProp', 'api/shouldForwardProp'],
    ['targets', 'api/targets'],
    ['theming', 'api/setup#with-theme'],
    ['TypeScript', 'features/typescript'],
    ['babel plugin', 'integrations/babel-plugin']
];

const Grid = styled('div')`
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 1rem;
    margin-top: clamp(2rem, 4vw, 3rem);

    @media (max-width: 52rem) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

const Card = styled('article')`
    grid-column: span ${(p) => p.$span};
    display: flex;
    flex-direction: column;
    min-width: 0;
    border-radius: 1.25rem;
    background: var(--ink);
    color: var(--text);
    overflow: hidden;

    @media (max-width: 52rem) {
        grid-column: auto;
    }

    header {
        padding: 1.25rem 1.5rem 0.25rem;
    }
    h3 {
        color: var(--cream);
        font-family: var(--font-mono);
        font-size: 1rem;
        font-weight: 600;
    }
    p {
        margin-top: 0.25rem;
        color: var(--muted);
        font-size: 0.9375rem;
        line-height: 1.5;
    }
`;

const Extras = styled('div')`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin-top: 1.5rem;

    span {
        margin-right: 0.5rem;
        font-weight: 700;
    }
    a {
        display: inline-flex;
        align-items: center;
        min-height: 2.5rem;
        padding: 0 1rem;
        border-radius: 999px;
        box-shadow: inset 0 0 0 2px var(--ink);
        font-family: var(--font-mono);
        font-size: 0.875rem;
        font-weight: 600;
        transition: background-color 160ms ease, color 160ms ease, transform 160ms var(--ease-out);
    }
    a:active {
        transform: scale(0.96);
    }
    @media (hover: hover) {
        a:hover {
            background: var(--ink);
            color: var(--cream);
        }
    }
`;

export const Api = () => (
    <Slab $tone="violet" id="api">
        <Inner>
            <Title>The API you already know.</Title>
            <Lede>
                Built on the shoulders of emotion and styled-components, so the shapes are familiar.{' '}
                <code>as</code>, <code>forwardRef</code>, theming and vendor prefixing are in the
                box.
            </Lede>
            <Grid>
                {cards.map((c) => (
                    <Card $span={c.span}>
                        <header>
                            <h3>{c.id}</h3>
                            <p>{c.text}</p>
                        </header>
                        <CodeBlock code={c.code} label={`${c.id} example`} />
                    </Card>
                ))}
            </Grid>
            <Extras>
                <span>Also in the box</span>
                {extras.map(([label, path]) => (
                    <a href={`https://goober.js.org/${path}`}>{label}</a>
                ))}
            </Extras>
        </Inner>
    </Slab>
);
