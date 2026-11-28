import { styled, keyframes } from 'goober';
import { useState } from 'preact/hooks';
import { Container, Button, InstallCommand } from '../../components/ui';
import { LiveLogo } from '../../components/logo';
import { ArrowIcon } from '../../components/icons';
import data from '../../data/measurements.json';

const goober = data.size.find((s) => s.name === 'goober').bytes;
const kb = (bytes) => (bytes / 1024).toFixed(1);

const rise = keyframes`
    from {
        opacity: 0;
        transform: translateY(12px);
    }
`;

const Wrap = styled('section')`
    padding-block: clamp(1.5rem, 4vw, 3rem) clamp(2.5rem, 6vw, 4.5rem);
`;

const LogoBox = styled('div')`
    width: min(100%, 72rem);
    margin-inline: auto;
    animation: ${rise} 700ms var(--ease-out) both;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const Row = styled('div')`
    display: grid;
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
    gap: clamp(1.5rem, 4vw, 4rem);
    align-items: start;
    margin-top: clamp(1.5rem, 4vw, 3rem);
    animation: ${rise} 700ms var(--ease-out) 140ms both;

    @media (max-width: 52rem) {
        grid-template-columns: minmax(0, 1fr);
    }
    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const Tagline = styled('p')`
    font-family: var(--font-display);
    font-weight: 800;
    font-size: clamp(2.25rem, 5vw, 4rem);
    line-height: 1;
    letter-spacing: -0.03em;
    text-wrap: balance;

    span {
        padding-bottom: 0.14em;
        background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='10' viewBox='0 0 28 10'%3E%3Cpath d='M0 5q3.5-5 7 0t7 0 7 0 7 0' fill='none' stroke='%23ed553b' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E")
            repeat-x 0 100% / 28px 10px;
    }
`;

const Side = styled('div')`
    display: grid;
    gap: 1.25rem;
    justify-items: start;

    p {
        max-width: 28rem;
        color: var(--muted);
        font-size: 1.1875rem;
        line-height: 1.5;
    }
    strong {
        color: var(--text);
        font-weight: 600;
    }
`;

const Buttons = styled('div')`
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
`;

const scroll = keyframes`
    to {
        transform: translateX(-50%);
    }
`;

const Marquee = styled('div')`
    position: relative;
    margin-top: clamp(2rem, 5vw, 3.5rem);
    border-block: 1px solid var(--line);
    overflow: hidden;

    .belt {
        display: flex;
        width: max-content;
        animation: ${scroll} 38s linear infinite;
    }
    &:hover .belt,
    &[data-paused='true'] .belt {
        animation-play-state: paused;
    }
    .toggle {
        position: absolute;
        top: 50%;
        right: var(--gutter);
        z-index: 1;
        display: grid;
        place-items: center;
        width: 2.5rem;
        height: 2.5rem;
        margin-top: -1.25rem;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: var(--surface-2);
        color: var(--text);
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        box-shadow: 0 0 0 1px var(--line-strong);
        transition: transform 160ms var(--ease-out);
    }
    .toggle:active {
        transform: scale(0.92);
    }
    ul {
        display: flex;
        flex: none;
        align-items: center;
        gap: 2rem;
        margin: 0;
        padding: 1rem 1rem 1rem 0;
        list-style: none;
    }
    li {
        display: inline-flex;
        align-items: center;
        gap: 2rem;
        font-family: var(--font-display);
        font-weight: 800;
        font-size: clamp(1.25rem, 2.4vw, 1.75rem);
        letter-spacing: -0.01em;
        white-space: nowrap;
    }
    li::after {
        content: '';
        width: 0.5rem;
        height: 0.5rem;
        border-radius: 50%;
        background: var(--line-strong);
    }
    li:nth-child(5n + 1) {
        color: var(--coral);
    }
    li:nth-child(5n + 2) {
        color: var(--teal);
    }
    li:nth-child(5n + 3) {
        color: var(--violet);
    }
    li:nth-child(5n + 4) {
        color: var(--salmon);
    }
    li:nth-child(5n) {
        color: var(--cream);
    }
    @media (prefers-reduced-motion: reduce) {
        .belt {
            animation: none;
        }
        .toggle {
            display: none;
        }
    }
`;

const words = [
    'styled',
    'css',
    'keyframes',
    'extractCss',
    'createGlobalStyles',
    'setup',
    'shouldForwardProp',
    'targets',
    `${kb(goober)} KB`
];

export const Hero = () => {
    const [paused, setPaused] = useState(false);
    return (
        <Wrap>
            <Container>
                <h1 class="sr-only">goober, css-in-js at the cost of peanuts</h1>
                <LogoBox>
                    <LiveLogo />
                </LogoBox>
                <Row>
                    <Tagline>
                        css-in-js at the cost of <span>peanuts</span>.
                    </Tagline>
                    <Side>
                        <p>
                            The <strong>styled</strong> API in {kb(goober)} KB gzipped. Works with
                            React, Preact, Fre and plain JavaScript.
                        </p>
                        <InstallCommand />
                        <Buttons>
                            <Button href="https://goober.js.org/">
                                Read the docs
                                <ArrowIcon />
                            </Button>
                            <Button $variant="line" href="#play">
                                Try it live
                            </Button>
                        </Buttons>
                    </Side>
                </Row>
            </Container>
            <Marquee data-paused={paused}>
                <button
                    type="button"
                    class="toggle"
                    aria-pressed={paused}
                    aria-label="Pause the scrolling list"
                    onClick={() => setPaused(!paused)}
                >
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="currentColor"
                        aria-hidden="true"
                    >
                        {paused ? (
                            <path d="M3 1.5v11l9-5.5z" />
                        ) : (
                            <path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" />
                        )}
                    </svg>
                </button>
                <div class="belt" aria-hidden="true">
                    <ul>
                        {words.map((w) => (
                            <li>{w}</li>
                        ))}
                    </ul>
                    <ul>
                        {words.map((w) => (
                            <li>{w}</li>
                        ))}
                    </ul>
                </div>
            </Marquee>
        </Wrap>
    );
};
