import { styled } from 'goober';
import { useState, useRef } from 'preact/hooks';
import { Container, Section, SectionTitle, Lede } from '../../components/ui';
import { CodeBlock } from '../../components/code';

const tabs = [
    {
        id: 'styled',
        label: 'styled',
        text:
            'Components with props-driven styles. Pass a tag, or any component that accepts a className.',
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
        label: 'setup',
        text:
            'goober does not import a framework. Hand it your pragma once, in your entry file, before the first styled call.',
        code: `import { setup } from 'goober';
import { createElement } from 'react';

// Preact: setup(h)
setup(createElement);`
    },
    {
        id: 'css',
        label: 'css',
        text:
            'Skip the component and get a class name. Works in plain JavaScript, with no framework at all.',
        code: `import { css } from 'goober';

const card = css\`
    border-radius: 12px;
    padding: 1rem;
\`;

document.querySelector('#card').classList.add(card);`
    },
    {
        id: 'keyframes',
        label: 'keyframes',
        text: 'Declare an animation once and interpolate it into any component.',
        code: `import { styled, keyframes } from 'goober';

const spin = keyframes\`
    from, to {
        transform: rotate(0deg);
    }
    50% {
        transform: rotate(180deg);
    }
\`;

const Wicked = styled('div')\`
    animation: \${spin} 1s ease-in-out;
\`;`
    },
    {
        id: 'ssr',
        label: 'extractCss',
        text:
            'On the server, pull the critical css for the current render and inline it. Hydration picks it up by id.',
        code: `import { extractCss } from 'goober';

const html = renderToString(<App />);

const page = '<style id="_goober">' + extractCss() + '</style>' + html;`
    }
];

const Layout = styled('div')`
    display: grid;
    grid-template-columns: 12rem minmax(0, 1fr);
    gap: 2rem;
    margin-top: clamp(2.5rem, 5vw, 3.5rem);
    align-items: start;

    @media (max-width: 48rem) {
        grid-template-columns: minmax(0, 1fr);
        gap: 1rem;
    }
`;

const List = styled('div')`
    display: grid;
    gap: 0.25rem;

    @media (max-width: 48rem) {
        display: flex;
        overflow-x: auto;
        scrollbar-width: none;
        padding-bottom: 0.25rem;
    }
`;

const Tab = styled('button')`
    display: flex;
    align-items: center;
    min-height: 2.75rem;
    padding: 0 1rem;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: var(--muted);
    font-family: var(--font-mono);
    font-size: 0.9375rem;
    text-align: left;
    white-space: nowrap;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 160ms ease, color 160ms ease, transform 160ms var(--ease-out);

    &:active {
        transform: scale(0.97);
    }
    &:focus-visible {
        outline-offset: -2px;
    }
    &[aria-selected='true'] {
        background: var(--surface-2);
        color: var(--text);
        box-shadow: 0 0 0 1px var(--line-strong);
    }
    @media (hover: hover) {
        &:hover:not([aria-selected='true']) {
            color: var(--text);
            background: oklch(1 0 0 / 0.05);
        }
    }
`;

const Pane = styled('div')`
    border: 1px solid transparent;
    border-radius: 14px;
    background: var(--surface);
    box-shadow: 0 0 0 1px var(--line-strong), 0 1px 2px oklch(0 0 0 / 0.4),
        0 24px 48px -16px oklch(0 0 0 / 0.5);
    overflow: hidden;

    p {
        padding: 1rem 1.5rem;
        border-bottom: 1px solid var(--line);
        color: var(--muted);
        font-size: 1rem;
        line-height: 1.5;
    }
`;

export const Tour = () => {
    const [active, setActive] = useState(0);
    const refs = useRef([]);

    const onKey = (e) => {
        const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
        let next = active;
        if (e.key in keys) next = (active + keys[e.key] + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        else return;
        e.preventDefault();
        setActive(next);
        refs.current[next]?.focus();
    };

    const tab = tabs[active];

    return (
        <Section id="api" style="padding-top:0">
            <Container>
                <SectionTitle>The API you already know.</SectionTitle>
                <Lede>
                    Built on the shoulders of emotion and styled-components, so the shapes are
                    familiar. <code>as</code>, <code>forwardRef</code>, theming, global styles and
                    vendor prefixing are in the box.
                </Lede>
                <Layout>
                    <List role="tablist" aria-label="goober API" onKeyDown={onKey}>
                        {tabs.map((t, i) => (
                            <Tab
                                role="tab"
                                id={`tab-${t.id}`}
                                aria-selected={i === active}
                                aria-controls="tour-pane"
                                tabIndex={i === active ? 0 : -1}
                                ref={(el) => (refs.current[i] = el)}
                                onClick={() => setActive(i)}
                            >
                                {t.label}
                            </Tab>
                        ))}
                    </List>
                    <Pane role="tabpanel" id="tour-pane" aria-labelledby={`tab-${tab.id}`}>
                        <p>{tab.text}</p>
                        <CodeBlock code={tab.code} label={`${tab.label} example`} />
                    </Pane>
                </Layout>
            </Container>
        </Section>
    );
};
