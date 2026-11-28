import { styled, css, extractCss } from 'goober';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Container, Title, Lede } from '../../components/ui';

const presets = [
    {
        id: 'peanut',
        label: 'Peanut',
        css: `background: #f5e6c8;
color: #2a1608;
padding: 0.9em 1.7em;
border: 3px solid #2a1608;
border-radius: 999px;
font: 800 1.125rem 'Bricolage Grotesque', sans-serif;
cursor: pointer;
transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1);

&:hover {
    transform: rotate(-3deg) scale(1.04);
}
&:active {
    transform: scale(0.96);
}`
    },
    {
        id: 'neon',
        label: 'Neon',
        css: `background: transparent;
color: #6fe3ff;
padding: 0.9em 1.7em;
border: 2px solid #6fe3ff;
border-radius: 12px;
font: 600 1.05rem 'JetBrains Mono', monospace;
box-shadow: 0 0 18px #6fe3ff66, inset 0 0 12px #6fe3ff33;
cursor: pointer;
transition: background 160ms ease, color 160ms ease;

&:hover {
    background: #6fe3ff;
    color: #04141a;
}`
    },
    {
        id: 'brutal',
        label: 'Brutal',
        css: `background: #ffe14d;
color: #111;
padding: 0.9em 1.5em;
border: 3px solid #111;
border-radius: 0;
font: 800 1.1rem 'Hanken Grotesk', sans-serif;
box-shadow: 6px 6px 0 #111;
cursor: pointer;
transition: transform 120ms ease, box-shadow 120ms ease;

&:hover {
    transform: translate(-2px, -2px);
    box-shadow: 8px 8px 0 #111;
}
&:active {
    transform: translate(4px, 4px);
    box-shadow: 2px 2px 0 #111;
}`
    },
    {
        id: 'sunset',
        label: 'Sunset',
        css: `background: linear-gradient(135deg, #ed553b, #8c76ff);
color: white;
padding: 0.9em 1.8em;
border: 0;
border-radius: 14px;
font: 700 1.1rem 'Hanken Grotesk', sans-serif;
box-shadow: 0 10px 30px -8px #8c76ffaa;
cursor: pointer;
transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1), filter 160ms;

&:hover {
    filter: saturate(1.3) brightness(1.08);
}
&:active {
    transform: scale(0.97);
}`
    }
];

const Wrap = styled('section')`
    padding-block: clamp(3.5rem, 8vw, 7rem);
`;

const Head = styled('div')`
    display: grid;
    gap: 0.5rem;
    margin-bottom: clamp(1.75rem, 4vw, 3rem);

    h2 em {
        font-style: normal;
        color: var(--teal);
    }
    p {
        color: var(--muted);
    }
`;

const Frame = styled('div')`
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    border-radius: var(--slab-r);
    background: var(--surface);
    box-shadow: inset 0 0 0 1px var(--line-strong), 0 30px 60px -30px oklch(0 0 0 / 0.7);
    overflow: hidden;

    /* A ring drawn with box-shadow. An outline here is repainted, with the whole frame,
       on every keystroke because its descendants change. */
    &:has(textarea:focus-visible) {
        box-shadow: inset 0 0 0 1px var(--line-strong), 0 30px 60px -30px oklch(0 0 0 / 0.7),
            0 0 0 4px var(--bg), 0 0 0 6px var(--teal);
    }
    @media (forced-colors: active) {
        &:has(textarea:focus-visible) {
            outline: 2px solid CanvasText;
            outline-offset: 4px;
        }
    }

    @media (max-width: 52rem) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

const Editor = styled('div')`
    display: grid;
    grid-template-rows: auto auto 1fr auto;
    min-width: 0;
    border-right: 1px solid var(--line);

    @media (max-width: 52rem) {
        border-right: 0;
        border-bottom: 1px solid var(--line);
    }

    .code {
        padding: 1rem 1.5rem 0;
        font-family: var(--font-mono);
        color: var(--muted);
        font-size: 0.875rem;
        line-height: 1.7;
    }
    .code .k {
        color: var(--syn-keyword);
    }
    .code .f {
        color: var(--syn-fn);
    }
    .code .s {
        color: var(--syn-string);
    }
    .end {
        padding: 0 1.5rem 1rem;
    }
`;

const Chips = styled('div')`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding: 1.25rem 1.5rem 0;
`;

const Chip = styled('button')`
    min-height: 2.25rem;
    padding: 0 1rem;
    border: 0;
    border-radius: 999px;
    background: var(--surface-2);
    color: var(--muted);
    font-size: 0.9375rem;
    font-weight: 600;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: transform 160ms var(--ease-out), background-color 160ms ease, color 160ms ease;

    &:active {
        transform: scale(0.95);
    }
    &[aria-pressed='true'] {
        background: var(--teal);
        color: var(--ink);
    }
    @media (hover: hover) {
        &:hover:not([aria-pressed='true']) {
            color: var(--text);
            background: oklch(0.36 0.01 300);
        }
    }
`;

// A plain class instead of a styled component so the textarea can take a ref
const areaClass = css`
    display: block;
    width: 100%;
    min-height: 19rem;
    padding: 0 1.5rem;
    border: 0;
    resize: none;
    background: transparent;
    color: var(--text);
    caret-color: var(--teal);
    font-size: 0.9375rem;
    line-height: 1.7;
    tab-size: 4;
    scrollbar-width: thin;

    &:focus-visible {
        outline: none;
    }
`;

const Stage = styled('div')`
    display: grid;
    grid-template-rows: 1fr auto;
    min-width: 0;
    background: var(--bg);

    .view {
        display: grid;
        place-items: center;
        min-height: 18rem;
        padding: 2rem;
    }
    .meta {
        display: grid;
        gap: 0.25rem;
        padding: 1rem 1.5rem 1.25rem;
        border-top: 1px solid var(--line);
        color: var(--faint);
        font-size: 0.8125rem;
        line-height: 1.5;
    }
    code {
        color: var(--syn-fn);
        font-size: 0.875rem;
    }
`;

export const Play = () => {
    const [active, setActive] = useState('peanut');
    const area = useRef();
    const label = useRef();
    const host = useRef();
    const apply = useRef(() => {});

    // The preview lives in its own shadow root with its own goober sheet. Editing then never
    // touches the page stylesheet, so each keystroke restyles one button instead of the page.
    useEffect(() => {
        const shadow = host.current.attachShadow({ mode: 'open' });
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'Click me';
        shadow.appendChild(button);
        const scoped = css.bind({ target: shadow });
        let frame = 0;

        const run = () => {
            frame = 0;
            const text = area.current.value;
            extractCss(shadow);
            button.className = scoped(text);
            label.current.firstChild.data = button.className;
        };
        apply.current = () => {
            if (!frame) frame = requestAnimationFrame(run);
        };
        run();
        return () => cancelAnimationFrame(frame);
    }, []);

    const fit = () => {
        area.current.rows = Math.max(12, area.current.value.split('\n').length + 1);
    };

    const pick = (p) => {
        setActive(p.id);
        area.current.value = p.css;
        fit();
        apply.current();
    };

    return (
        <Wrap id="play">
            <Container>
                <Head>
                    <Title>
                        Edit it. <em>It's real.</em>
                    </Title>
                    <Lede>
                        The button is styled by the goober running on this page. Change the css and
                        it updates.
                    </Lede>
                </Head>
                <Frame>
                    <Editor>
                        <Chips role="group" aria-label="Presets">
                            {presets.map((p) => (
                                <Chip
                                    type="button"
                                    aria-pressed={active === p.id}
                                    onClick={() => pick(p)}
                                >
                                    {p.label}
                                </Chip>
                            ))}
                        </Chips>
                        <div class="code" style="padding-top:1.25rem">
                            <span class="k">const</span> Button = <span class="f">styled</span>(
                            <span class="s">'button'</span>)`
                        </div>
                        <textarea
                            class={areaClass}
                            ref={area}
                            aria-label="CSS for the button"
                            spellcheck={false}
                            rows={16}
                            onInput={() => {
                                setActive('');
                                fit();
                                apply.current();
                            }}
                        >
                            {presets[0].css}
                        </textarea>
                        <div class="code end">`;</div>
                    </Editor>
                    <Stage>
                        <div class="view" ref={host} />
                        <div class="meta">
                            <span>
                                Class <code ref={label}>...</code>, generated at runtime.
                            </span>
                            <span>This preview runs the same rules through css().</span>
                        </div>
                    </Stage>
                </Frame>
            </Container>
        </Wrap>
    );
};
