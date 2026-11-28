import { styled } from 'goober';
import { useEffect } from 'preact/hooks';
import { Container, Section, SectionTitle, Lede } from '../../components/ui';
import data from '../../data/measurements.json';

const measured = new Date(data.measuredOn + 'T00:00:00Z').toLocaleDateString('en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
});

const Panels = styled('div')`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
    margin-top: clamp(2.5rem, 5vw, 3.5rem);

    @media (max-width: 52rem) {
        grid-template-columns: minmax(0, 1fr);
    }

    &[data-state='armed'] .fill {
        transform: scaleX(0);
    }
    &[data-state='in'] .fill {
        transform: scaleX(1);
        transition: transform 900ms var(--ease-out);
        transition-delay: calc(var(--i) * 90ms);
    }

    @media (prefers-reduced-motion: reduce) {
        &[data-state] .fill {
            transform: none;
            transition: none;
        }
    }
`;

const Panel = styled('div')`
    padding: 1.5rem;
    border: 1px solid transparent;
    border-radius: 14px;
    background: var(--surface);
    box-shadow: 0 0 0 1px var(--line-strong), 0 1px 2px oklch(0 0 0 / 0.4);

    h3 {
        font-size: 1.0625rem;
        font-weight: 600;
    }
    p {
        margin-top: 0.125rem;
        color: var(--faint);
        font-size: 0.875rem;
    }
`;

const Rows = styled('div')`
    display: grid;
    gap: 1.125rem;
    margin-top: 1.75rem;
`;

const Row = styled('div')`
    display: grid;
    grid-template-columns: 8.75rem minmax(0, 1fr) 4.75rem;
    align-items: center;
    gap: 0.875rem;

    @media (max-width: 36rem) {
        grid-template-columns: 1fr auto;
        gap: 0.5rem 0.875rem;
        .track {
            grid-column: 1 / -1;
            grid-row: 2;
        }
    }

    .name {
        color: var(--muted);
        font-size: 0.9375rem;
        font-weight: 500;
    }
    .value {
        text-align: right;
        font-family: var(--font-mono);
        font-size: 0.875rem;
        font-variant-numeric: tabular-nums;
        color: var(--muted);
    }
    .track {
        height: 0.875rem;
        border-radius: 4px;
        background: oklch(1 0 0 / 0.06);
        overflow: hidden;
    }
    .fill {
        height: 100%;
        border-radius: 4px;
        background: oklch(1 0 0 / 0.3);
        transform-origin: left center;
    }
    &[data-hero='true'] .name,
    &[data-hero='true'] .value {
        color: var(--accent-strong);
    }
    &[data-hero='true'] .fill {
        background: var(--accent);
    }
`;

const Note = styled('p')`
    max-width: 48rem;
    margin-top: 1.5rem;
    color: var(--faint);
    font-size: 0.875rem;
    line-height: 1.6;

    a {
        color: var(--muted);
        text-decoration: underline;
        text-decoration-color: var(--line-strong);
        text-underline-offset: 0.2em;
    }
    @media (hover: hover) {
        a:hover {
            color: var(--text);
        }
    }
`;

const Bars = ({ title, hint, rows }) => {
    const max = Math.max(...rows.map((r) => r.amount));
    return (
        <Panel>
            <h3>{title}</h3>
            <p>{hint}</p>
            <Rows>
                {rows.map((row, i) => (
                    <Row data-hero={row.name === 'goober'}>
                        <span class="name">{row.name}</span>
                        <div class="track" aria-hidden="true">
                            <div
                                class="fill"
                                style={`width:${(row.amount / max) * 100}%;--i:${i}`}
                            />
                        </div>
                        <span class="value">{row.label}</span>
                    </Row>
                ))}
            </Rows>
        </Panel>
    );
};

export const Weigh = () => {
    useEffect(() => {
        const el = document.getElementById('weigh-panels');
        if (!el || !('IntersectionObserver' in window)) return;
        el.dataset.state = 'armed';
        const io = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                el.dataset.state = 'in';
                io.disconnect();
            },
            { threshold: 0.35 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    return (
        <Section id="weigh">
            <Container>
                <SectionTitle>Almost nine times lighter.</SectionTitle>
                <Lede>
                    The cost of one <code>styled</code> button, minified and gzipped. Same API
                    shape, a fraction of the bytes. Measured {measured}.
                </Lede>
                <Panels id="weigh-panels">
                    <>
                        <Bars
                            title="Bundle size"
                            hint="min + gzip, smaller is better"
                            rows={data.size.map((s) => ({
                                name: s.name,
                                amount: s.bytes,
                                label: s.bytes.toLocaleString('en-US') + ' B'
                            }))}
                        />
                        <Bars
                            title="Server rendering"
                            hint="renderToString, ops/sec, bigger is better"
                            rows={data.ssr.map((s) => ({
                                name: s.name,
                                amount: s.opsPerSec,
                                label: Math.round(s.opsPerSec / 1000) + 'k'
                            }))}
                        />
                    </>
                </Panels>
                <Note>
                    goober 2.2.0 against {data.size[1].version} and styled-components{' '}
                    {data.size[2].version}. Bundled with esbuild, react left external. The SSR
                    figure is the average of two runs on one laptop. Run it yourself from{' '}
                    <a href="https://github.com/cristianbote/goober/tree/master/website/measure">
                        website/measure
                    </a>
                    .
                </Note>
            </Container>
        </Section>
    );
};
