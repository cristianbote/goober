import { styled, css, keyframes } from 'goober';
import { Container, Button, InstallCommand } from '../../components/ui';
import { ArrowIcon } from '../../components/icons';
import { Code } from '../../components/code';
import data from '../../data/measurements.json';

const demoRules = (tag) => tag`
    background: royalblue;
    color: white;
    border: 0;
    padding: 0.7em 1.2em;
    border-radius: 8px;
    font: 600 1rem var(--font-body);
    cursor: pointer;

    &:hover {
        background: crimson;
    }
`;

const DemoButton = demoRules(styled('button'));
const demoClass = demoRules(css);

const source = `import { styled } from 'goober';

const Button = styled('button')\`
    background: royalblue;
    color: white;

    &:hover {
        background: crimson;
    }
\`;`;

const output = `.${demoClass} {
    background: royalblue;
    color: white;
    border: 0;
    padding: 0.7em 1.2em;
    border-radius: 8px;
    font: 600 1rem var(--font-body);
    cursor: pointer;
}
.${demoClass}:hover {
    background: crimson;
}`;

const goober = data.size.find((s) => s.name === 'goober').bytes;
const kb = (bytes) => (bytes / 1024).toFixed(1);

const Wrap = styled('section')`
    padding-block: clamp(2rem, 5vw, 4.5rem) clamp(4rem, 9vw, 7rem);
`;

const Grid = styled('div')`
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
    gap: clamp(2.5rem, 6vw, 5rem);
    align-items: center;

    @media (max-width: 58rem) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

const riseIn = keyframes`
    from {
        opacity: 0;
        transform: translateY(10px);
    }
`;

const rise = `
    animation: ${riseIn} 560ms var(--ease-out) both;
    animation-delay: var(--d, 0ms);

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const Title = styled('h1')`
    font-family: var(--font-display);
    font-weight: 800;
    font-size: clamp(3.5rem, 10.5vw, 6rem);
    line-height: 0.9;
    letter-spacing: -0.005em;
    text-transform: uppercase;
    ${rise}

    em {
        font-style: normal;
        color: var(--accent);
    }
`;

const Sub = styled('p')`
    max-width: 30rem;
    margin-top: 1.5rem;
    color: var(--muted);
    font-size: 1.25rem;
    line-height: 1.5;
    --d: 70ms;
    ${rise}

    strong {
        color: var(--text);
        font-weight: 600;
    }
`;

const Actions = styled('div')`
    display: grid;
    gap: 0.875rem;
    margin-top: 2rem;
    --d: 140ms;
    ${rise}
`;

const ButtonRow = styled('div')`
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
`;

const Fine = styled('p')`
    margin-top: 1.25rem;
    color: var(--faint);
    font-size: 0.9375rem;
    --d: 200ms;
    ${rise}
`;

const Card = styled('div')`
    position: relative;
    border: 1px solid transparent;
    border-radius: 14px;
    background: var(--surface);
    box-shadow: 0 0 0 1px var(--line-strong), 0 1px 2px oklch(0 0 0 / 0.4),
        0 24px 48px -16px oklch(0 0 0 / 0.6);
    --d: 120ms;
    ${rise}
`;

const Bar = styled('div')`
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 2.75rem;
    padding: 0 1.5rem;
    border-bottom: 1px solid var(--line);
    color: var(--faint);
    font-family: var(--font-mono);
    font-size: 0.8125rem;
`;

const Stamp = styled('div')`
    position: absolute;
    top: -0.875rem;
    right: 1.25rem;
    padding: 0.3rem 0.65rem;
    border: 1.5px solid var(--accent);
    border-radius: 4px;
    background: var(--bg);
    color: var(--accent-strong);
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    transform: rotate(-3deg);
`;

const Result = styled('div')`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 1.125rem 1.5rem;
    border-top: 1px solid var(--line);
    background: var(--surface-2);

    span {
        color: var(--faint);
        font-family: var(--font-mono);
        font-size: 0.8125rem;
    }
`;

const Out = styled('div')`
    border-top: 1px solid var(--line);
    border-radius: 0 0 13px 13px;
    background: var(--bg);

    pre {
        color: var(--muted);
    }
`;

export const Hero = () => (
    <Wrap>
        <Container>
            <Grid>
                <div>
                    <Title>
                        CSS-in-JS at the cost of <em>peanuts.</em>
                    </Title>
                    <Sub>
                        goober is the <strong>styled</strong> API in {kb(goober)} KB gzipped. The
                        same <strong>styled</strong>, <strong>css</strong>,{' '}
                        <strong>keyframes</strong> and server rendering, without the bundle bill.
                    </Sub>
                    <Actions>
                        <InstallCommand />
                        <ButtonRow>
                            <Button href="https://goober.js.org/">
                                Read the docs
                                <ArrowIcon />
                            </Button>
                            <Button $variant="ghost" href="/#weigh">
                                See the weigh-in
                            </Button>
                        </ButtonRow>
                    </Actions>
                    <Fine>Works with React, Preact, Fre and plain JavaScript.</Fine>
                </div>
                <Card>
                    <Stamp>Net wt {goober.toLocaleString('en-US')} B</Stamp>
                    <Bar>Button.jsx</Bar>
                    <Code code={source} label="goober example" />
                    <Result>
                        <DemoButton type="button">Click me</DemoButton>
                        <span>rendered by goober, right here</span>
                    </Result>
                    <Out>
                        <Code code={output} label="Generated css, formatted" />
                    </Out>
                </Card>
            </Grid>
        </Container>
    </Wrap>
);
