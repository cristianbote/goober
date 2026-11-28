import { styled, keyframes } from 'goober';
import { useEffect } from 'preact/hooks';
import { LOGO } from './logo-data';

const bob = keyframes`
    from {
        transform: translateY(0);
    }
    to {
        transform: translateY(-5px);
    }
`;

const boing = keyframes`
    0% {
        transform: scale(1, 1);
    }
    25% {
        transform: scale(1.22, 0.78);
    }
    50% {
        transform: scale(0.9, 1.12);
    }
    75% {
        transform: scale(1.05, 0.96);
    }
    100% {
        transform: scale(1, 1);
    }
`;

// Each letter is its own html element so bob, tilt and boing run on the compositor.
// Animating svg children instead repaints the whole vector logo on every frame.
const Wrap = styled('div')`
    position: relative;
    width: 100%;
    aspect-ratio: ${LOGO.width} / ${LOGO.height};

    .float {
        position: absolute;
        top: 0;
        height: 100%;
        will-change: transform;
    }

    .letter {
        width: 100%;
        height: 100%;
        cursor: pointer;
        will-change: transform;
        transform-origin: 50% 100%;
        transition: transform 380ms var(--ease-out);
        transform: translateY(var(--ty, 0px)) rotate(var(--rot, 0deg));
        -webkit-tap-highlight-color: transparent;
    }

    .letter svg {
        width: 100%;
        height: 100%;
        overflow: visible;
        transform-origin: 50% 100%;
    }

    @media (prefers-reduced-motion: no-preference) {
        &[data-live='true'] .float {
            animation: ${bob} 2.6s ease-in-out infinite alternate;
            animation-delay: calc(var(--i) * -0.55s);
        }
        .letter.boing svg {
            animation: ${boing} 520ms var(--ease-out);
        }
    }
`;

const Glyph = ({ l }) => (
    <svg viewBox={`0 0 ${l.width} ${LOGO.height}`} aria-hidden="true">
        <g transform={`scale(${LOGO.scale})`} fill={l.color}>
            {l.paths.map((p) => (
                <path d={p.d} transform={`translate(${p.x},${p.y})`} />
            ))}
        </g>
    </svg>
);

const Glyphs = () =>
    LOGO.letters.map((l) => (
        <g transform={`translate(${l.x} 0)`}>
            <g transform={`scale(${LOGO.scale})`} fill={l.color}>
                {l.paths.map((p) => (
                    <path d={p.d} transform={`translate(${p.x},${p.y})`} />
                ))}
            </g>
        </g>
    ));

export const Logo = ({ height = 32, label = 'goober' }) => (
    <svg
        viewBox={`0 0 ${LOGO.width} ${LOGO.height}`}
        height={height}
        width={(height * LOGO.width) / LOGO.height}
        role="img"
        aria-label={label}
        style="overflow:visible"
    >
        <Glyphs />
    </svg>
);

export const LiveLogo = ({ id = 'live-logo' }) => {
    useEffect(() => {
        const root = document.getElementById(id);
        if (!root) return;
        const letters = [...root.querySelectorAll('[data-letter]')];
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let frame = 0;
        let point = null;
        let visible = false;

        const apply = () => {
            frame = 0;
            const rects = letters.map((el) => el.getBoundingClientRect());
            letters.forEach((el, i) => {
                if (!point) {
                    el.style.removeProperty('--ty');
                    el.style.removeProperty('--rot');
                    return;
                }
                const r = rects[i];
                const dx = point.x - (r.left + r.width / 2);
                const dy = point.y - (r.top + r.height / 2);
                const k = Math.max(0, 1 - Math.hypot(dx, dy) / 340);
                const rot = Math.max(-1, Math.min(1, dx / 220)) * 14 * k;
                el.style.setProperty('--ty', `${(-18 * k).toFixed(1)}px`);
                el.style.setProperty('--rot', `${rot.toFixed(1)}deg`);
            });
        };
        const queue = () => {
            if (!frame) frame = requestAnimationFrame(apply);
        };

        const watch = new IntersectionObserver(([e]) => {
            visible = e.isIntersecting;
            root.dataset.live = visible;
            if (!visible) {
                point = null;
                queue();
            }
        });
        watch.observe(root);

        const move = (e) => {
            if (e.pointerType === 'touch' || !visible) return;
            point = { x: e.clientX, y: e.clientY };
            queue();
        };
        const leave = () => {
            point = null;
            queue();
        };
        const pop = (e) => {
            const el = e.target.closest('[data-letter]');
            if (!el) return;
            el.classList.remove('boing');
            void el.getBoundingClientRect();
            el.classList.add('boing');
        };
        const done = (e) => e.target.closest('[data-letter]')?.classList.remove('boing');

        if (!calm) {
            window.addEventListener('pointermove', move, { passive: true });
            document.documentElement.addEventListener('pointerleave', leave);
        }
        root.addEventListener('click', pop);
        root.addEventListener('animationend', done);
        return () => {
            window.removeEventListener('pointermove', move);
            document.documentElement.removeEventListener('pointerleave', leave);
            root.removeEventListener('click', pop);
            root.removeEventListener('animationend', done);
            watch.disconnect();
            cancelAnimationFrame(frame);
        };
    }, []);

    return (
        <Wrap id={id} data-live="false" aria-hidden="true">
            {LOGO.letters.map((l, i) => (
                <div
                    class="float"
                    style={`left:${(l.x / LOGO.width) * 100}%;width:${
                        (l.width / LOGO.width) * 100
                    }%;--i:${i}`}
                >
                    <div class="letter" data-letter={i}>
                        <Glyph l={l} />
                    </div>
                </div>
            ))}
        </Wrap>
    );
};
