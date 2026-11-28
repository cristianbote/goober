import { styled } from 'goober';
import { useEffect, useRef } from 'preact/hooks';
import { Slab, Inner, Title, Lede } from '../../components/ui';
import { WORLD, PEANUT_PATH, makeWorld, spawn, poke, step, draw } from '../../lib/peanuts';
import data from '../../data/measurements.json';

const BYTES_PER_PEANUT = 100;

const measured = new Date(data.measuredOn + 'T00:00:00Z').toLocaleDateString('en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
});

const version = (name) => data.size.find((s) => s.name === name).version;

const Grid = styled('div')`
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    gap: clamp(2rem, 5vw, 4.5rem);
    align-items: start;

    @media (max-width: 62rem) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

const Jars = styled('div')`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: clamp(0.5rem, 2vw, 1.5rem);
    align-items: start;
`;

const Cell = styled('figure')`
    margin: 0;

    canvas {
        cursor: pointer;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
        width: 100%;
        height: auto;
        aspect-ratio: ${WORLD.w + 6} / ${WORLD.h + WORLD.head + 6};
    }
    figcaption {
        display: grid;
        gap: 0.125rem;
        margin-top: 0.75rem;
        text-align: center;
    }
    b {
        font-family: var(--font-display);
        font-weight: 800;
        font-size: clamp(1rem, 2.4vw, 1.5rem);
        line-height: 1.1;
        letter-spacing: -0.01em;
        overflow-wrap: anywhere;
    }
    span {
        font-family: var(--font-mono);
        font-size: clamp(0.6875rem, 1.4vw, 0.875rem);
        font-variant-numeric: tabular-nums;
    }
    small {
        font-size: clamp(0.75rem, 1.5vw, 0.9375rem);
    }
`;

const Jar = ({ name, bytes }) => {
    const ref = useRef();
    const count = Math.round(bytes / BYTES_PER_PEANUT);

    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const theme = { shell: '#e9c58a', ink: '#3a1f0e', glass: '#1a1110' };
        const world = makeWorld();
        let raf = 0;
        let spawned = 0;
        let last = 0;
        let acc = 0;
        let since = 0;
        let live = false;
        let finished = false;
        let doneAt = 0;
        const W0 = WORLD.w + 6;
        const H0 = WORLD.h + WORLD.head + 6;

        const fit = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const width = canvas.clientWidth;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(canvas.width * (H0 / W0));
            return (width * dpr) / W0;
        };
        let px = fit();

        const render = () => {
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.save();
            ctx.translate(3 * px, 3 * px);
            draw(ctx, world, px, theme);
            ctx.restore();
        };

        const frame = (t) => {
            const dt = Math.min(64, t - (last || t));
            last = t;
            acc += dt;
            while (acc >= 1000 / 60) {
                acc -= 1000 / 60;
                since += 1000 / 60;
                if (spawned < count && since >= 34) {
                    since = 0;
                    spawn(world, ++spawned);
                }
                step(world);
            }
            render();
            if (spawned >= count && !doneAt) doneAt = t;
            if (spawned < count || (world.quiet < 30 && t - doneAt < 5000)) {
                raf = requestAnimationFrame(frame);
            } else {
                live = false;
                finished = true;
            }
        };

        const start = () => {
            if (live || finished) return;
            live = true;
            if (calm) {
                for (let i = 0; i < count; i++) {
                    spawn(world, i + 1);
                    for (let k = 0; k < 4; k++) step(world);
                }
                for (let k = 0; k < 150; k++) step(world);
                render();
                live = false;
                return;
            }
            last = 0;
            raf = requestAnimationFrame(frame);
        };

        const wake = () => {
            if (live || calm) return;
            live = true;
            finished = false;
            doneAt = 0;
            last = 0;
            acc = 0;
            raf = requestAnimationFrame(frame);
        };

        const shake = (x, y) => {
            if (calm) return;
            poke(world, x, y);
            wake();
        };
        const onPointer = (e) => {
            const r = canvas.getBoundingClientRect();
            shake(
                ((e.clientX - r.left) / r.width) * W0 - 3,
                ((e.clientY - r.top) / r.height) * H0 - 3 - WORLD.head
            );
        };
        const onKey = (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            shake(WORLD.w / 2, WORLD.h);
        };
        canvas.addEventListener('pointerdown', onPointer);
        canvas.addEventListener('keydown', onKey);

        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    start();
                } else if (live) {
                    cancelAnimationFrame(raf);
                    live = false;
                }
            },
            { threshold: 0.2 }
        );
        io.observe(canvas);

        const onResize = () => {
            px = fit();
            render();
        };
        window.addEventListener('resize', onResize);
        render();

        return () => {
            io.disconnect();
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', onResize);
            canvas.removeEventListener('pointerdown', onPointer);
            canvas.removeEventListener('keydown', onKey);
        };
    }, []);

    return (
        <Cell>
            <canvas
                ref={ref}
                role="button"
                tabIndex={0}
                aria-label={`${count} peanuts in a jar, for ${name}. Activate to shake them.`}
            />
            <figcaption>
                <b>{name}</b>
                <span>{bytes.toLocaleString('en-US')} B</span>
                <small>{count} peanuts</small>
            </figcaption>
        </Cell>
    );
};

const Race = styled('div')`
    margin-top: clamp(2rem, 4vw, 3rem);

    h3 {
        font-family: var(--font-display);
        font-weight: 800;
        font-size: 1.5rem;
        letter-spacing: -0.015em;
    }
    p {
        margin-top: 0.25rem;
        font-size: 0.9375rem;
    }
`;

const Lanes = styled('div')`
    display: grid;
    gap: 0.875rem;
    margin-top: 1.25rem;
`;

const Lane = styled('div')`
    display: grid;
    grid-template-columns: 11rem minmax(0, 1fr) 4rem;
    align-items: center;
    gap: 0.75rem;

    @media (max-width: 34rem) {
        grid-template-columns: minmax(0, 1fr) 3.5rem;
        .track {
            grid-column: 1 / -1;
            grid-row: 2;
        }
    }

    .name {
        font-weight: 700;
        font-size: 0.9375rem;
    }
    .ops {
        text-align: right;
        font-family: var(--font-mono);
        font-size: 0.8125rem;
        font-variant-numeric: tabular-nums;
    }
    .track {
        position: relative;
        height: 2rem;
        border-bottom: 3px dashed oklch(0 0 0 / 0.35);
        overflow: hidden;
    }
    .runner {
        position: absolute;
        bottom: 2px;
        left: 0;
        width: 1.5rem;
        height: 1.5rem;
        color: var(--ink);
        animation: lap var(--t) linear infinite;
    }
    @keyframes lap {
        from {
            transform: translateX(-1.75rem);
        }
        to {
            transform: translateX(var(--track));
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .runner {
            animation: none;
            transform: translateX(calc(var(--track) * var(--frac)));
        }
    }
`;

const Peanut = () => (
    <svg
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="var(--shell)"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linejoin="round"
        aria-hidden="true"
    >
        <g transform="rotate(90 12 12)">
            <path d={PEANUT_PATH} />
        </g>
    </svg>
);

const lapSeconds = 1.6;

export const Peanuts = () => {
    const top = Math.max(...data.ssr.map((s) => s.opsPerSec));
    return (
        <Slab $tone="coral" id="weigh">
            <Inner>
                <Grid>
                    <div>
                        <Title>Pay in peanuts.</Title>
                        <Lede>
                            One peanut is {BYTES_PER_PEANUT} bytes. Each jar holds the gzipped cost
                            of one <code>styled</code> button. goober fits in a handful. Click a jar
                            to shake it.
                        </Lede>
                        <Race>
                            <h3>And it renders faster</h3>
                            <p>
                                One lap is one <code>renderToString</code>. Laps per second are
                                drawn to scale.
                            </p>
                            <Lanes>
                                {data.ssr.map((s) => (
                                    <Lane
                                        style={`--t:${((lapSeconds * top) / s.opsPerSec).toFixed(
                                            2
                                        )}s;--frac:${(s.opsPerSec / top).toFixed(
                                            3
                                        )};--track:calc(100cqw - 1.5rem)`}
                                    >
                                        <span class="name">{s.name}</span>
                                        <div class="track" style="container-type:inline-size">
                                            <div class="runner">
                                                <Peanut />
                                            </div>
                                        </div>
                                        <span class="ops">{Math.round(s.opsPerSec / 1000)}k/s</span>
                                    </Lane>
                                ))}
                            </Lanes>
                        </Race>
                    </div>
                    <div>
                        <Jars>
                            {data.size.map((s) => (
                                <Jar name={s.name} bytes={s.bytes} />
                            ))}
                        </Jars>
                    </div>
                </Grid>
                <p style="margin-top:2rem;max-width:48rem;font-size:0.875rem;line-height:1.6">
                    Measured {measured}: {version('goober')}, {version('emotion')},
                    styled-components {version('styled-components')}. esbuild, minified, gzip level
                    9, react external. SSR is the median of five runs on one laptop. Reproduce it
                    from{' '}
                    <a
                        style="text-decoration:underline;text-underline-offset:0.2em"
                        href="https://github.com/cristianbote/goober/tree/master/website/measure"
                    >
                        website/measure
                    </a>
                    .
                </p>
            </Inner>
        </Slab>
    );
};
