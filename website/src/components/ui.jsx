import { styled } from 'goober';
import { useRef, useState, useEffect } from 'preact/hooks';
import { CopyIcon, CheckIcon } from './icons';

export const Container = styled('div')`
    width: 100%;
    max-width: calc(var(--page) + var(--gutter) * 2);
    margin-inline: auto;
    padding-inline: var(--gutter);
`;

const tones = {
    coral: ['var(--coral)', 'var(--ink)', 'var(--ink)'],
    teal: ['var(--teal)', 'var(--ink)', 'var(--ink)'],
    violet: ['var(--violet)', 'var(--ink)', 'var(--ink)'],
    cream: ['var(--cream)', 'var(--ink)', 'var(--coral)']
};

export const Slab = styled('section')(({ $tone = 'coral' }) => {
    const [bg, fg, focus] = tones[$tone];
    return `
    position: relative;
    margin-inline: var(--gutter);
    padding: clamp(2.25rem, 6vw, 5rem) clamp(1.25rem, 4vw, 4rem);
    border-radius: var(--slab-r);
    background: ${bg};
    color: ${fg};
    --focus: ${focus};

    :focus-visible {
        outline-color: ${focus};
    }
    ::selection {
        background: ${fg};
        color: ${bg};
    }
`;
});

export const Inner = styled('div')`
    width: 100%;
    max-width: var(--page);
    margin-inline: auto;
`;

const buttonBase = `
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    min-height: 3.25rem;
    padding: 0 1.5rem;
    border: 0;
    border-radius: 999px;
    font-family: var(--font-display);
    font-weight: 800;
    font-size: 1.0625rem;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: transform 160ms var(--ease-out), background-color 160ms ease, color 160ms ease;

    &:active {
        transform: scale(0.96);
    }
`;

export const Button = styled('a')(({ $variant }) => {
    if ($variant === 'ink') {
        return `
    ${buttonBase}
    background: var(--ink);
    color: var(--cream);
    @media (hover: hover) {
        &:hover {
            background: #000;
        }
    }
`;
    }
    if ($variant === 'line') {
        return `
    ${buttonBase}
    box-shadow: inset 0 0 0 2px currentColor;
    @media (hover: hover) {
        &:hover {
            background: oklch(1 0 0 / 0.1);
        }
    }
`;
    }
    return `
    ${buttonBase}
    background: var(--cream);
    color: var(--ink);
    @media (hover: hover) {
        &:hover {
            background: #fff6e2;
        }
    }
`;
});

const Swap = styled('span')`
    position: relative;
    display: grid;
    place-items: center;
    width: 1.125rem;
    height: 1.125rem;

    > svg {
        grid-area: 1 / 1;
        transition: opacity 200ms ease, filter 200ms ease, transform 200ms var(--ease-out);
    }
    > svg:last-child {
        opacity: 0;
        filter: blur(2px);
        transform: scale(0.8);
    }
    &[data-done='true'] > svg:first-child {
        opacity: 0;
        filter: blur(2px);
        transform: scale(0.8);
    }
    &[data-done='true'] > svg:last-child {
        opacity: 1;
        filter: none;
        transform: none;
    }
`;

const CopyBtn = styled('button')(
    ({ $compact }) => `
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    flex: none;
    height: ${$compact ? '2rem' : '2.5rem'};
    min-width: ${$compact ? '2rem' : 'auto'};
    padding: ${$compact ? '0 0.4rem' : '0 0.9rem'};
    justify-content: center;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: inherit;
    opacity: 0.8;
    font-size: 0.875rem;
    font-weight: 600;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: transform 160ms var(--ease-out), background-color 160ms ease, opacity 160ms ease;

    &:active {
        transform: scale(0.94);
    }
    @media (hover: hover) {
        &:hover {
            background: oklch(0.5 0 0 / 0.18);
            opacity: 1;
        }
    }
`
);

export const CopyButton = ({ text, label = 'Copy', compact = false }) => {
    const [done, setDone] = useState(false);
    const timer = useRef();

    useEffect(() => () => clearTimeout(timer.current), []);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
        } catch (e) {
            const area = document.createElement('textarea');
            area.value = text;
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            document.execCommand('copy');
            area.remove();
        }
        setDone(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setDone(false), 1600);
    };

    return (
        <CopyBtn type="button" $compact={compact} onClick={copy} aria-label={label}>
            <Swap data-done={done}>
                <CopyIcon />
                <CheckIcon />
            </Swap>
            {!compact && <span aria-live="polite">{done ? 'Copied' : 'Copy'}</span>}
            {compact && (
                <span
                    aria-live="polite"
                    style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"
                >
                    {done ? 'Copied' : ''}
                </span>
            )}
        </CopyBtn>
    );
};

const Command = styled('div')(
    ({ $tone }) => `
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    width: 100%;
    max-width: 24rem;
    min-height: 3.25rem;
    padding: 0.25rem 0.5rem 0.25rem 1.25rem;
    border-radius: 999px;
    background: ${$tone === 'dark' ? 'var(--ink)' : 'var(--surface-2)'};
    color: ${$tone === 'dark' ? 'var(--cream)' : 'var(--text)'};
    box-shadow: inset 0 0 0 1px var(--line-strong);
    font-family: var(--font-mono);
    font-size: 0.9375rem;

    code {
        overflow-x: auto;
        white-space: nowrap;
        scrollbar-width: none;
    }
    b {
        font-weight: 500;
        opacity: 0.6;
        user-select: none;
        margin-right: 0.75em;
    }
`
);

export const InstallCommand = ({ command = 'npm i goober', tone }) => (
    <Command $tone={tone}>
        <code>
            <b aria-hidden="true">$</b>
            {command}
        </code>
        <CopyButton text={command} label={`Copy ${command}`} />
    </Command>
);

export const Title = styled('h2')`
    font-family: var(--font-display);
    font-weight: 800;
    font-size: clamp(2.5rem, 6.4vw, 4.75rem);
    line-height: 0.98;
    letter-spacing: -0.025em;
`;

export const Lede = styled('p')`
    max-width: 36rem;
    margin-top: 1.25rem;
    font-size: 1.1875rem;
    line-height: 1.55;


    code {
        padding: 0.1em 0.4em;
        border-radius: 6px;
        background: oklch(1 0 0 / 0.28);
        font-size: 0.88em;
    }
`;
