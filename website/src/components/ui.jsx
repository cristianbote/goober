import { styled } from 'goober';
import { useRef, useState, useEffect } from 'preact/hooks';
import { CopyIcon, CheckIcon } from './icons';

export const Container = styled('div')`
    width: 100%;
    max-width: calc(var(--page) + var(--gutter) * 2);
    margin-inline: auto;
    padding-inline: var(--gutter);
`;

const buttonBase = `
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    min-height: 3rem;
    padding: 0 1.25rem;
    border: 1px solid transparent;
    border-radius: 10px;
    font-weight: 600;
    font-size: 1rem;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: transform 160ms var(--ease-out), background-color 160ms ease;

    &:active {
        transform: scale(0.97);
    }
`;

export const Button = styled('a')(({ $variant }) =>
    $variant === 'ghost'
        ? `
    ${buttonBase}
    box-shadow: 0 0 0 1px var(--line-strong);
    @media (hover: hover) {
        &:hover {
            background: var(--surface-2);
        }
    }
`
        : `
    ${buttonBase}
    background: var(--accent);
    color: var(--on-accent);
    @media (hover: hover) {
        &:hover {
            background: var(--accent-strong);
        }
    }
`
);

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
        color: var(--accent-strong);
    }
`;

const CopyBtn = styled('button')(
    ({ $compact }) => `
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    flex: none;
    height: ${$compact ? '2rem' : '2.25rem'};
    min-width: ${$compact ? '2rem' : 'auto'};
    padding: ${$compact ? '0 0.4rem' : '0 0.75rem'};
    justify-content: center;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--muted);
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: transform 160ms var(--ease-out), background-color 160ms ease, color 160ms ease;

    &:active {
        transform: scale(0.95);
    }
    @media (hover: hover) {
        &:hover {
            background: oklch(1 0 0 / 0.08);
            color: var(--text);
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

const Command = styled('div')`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    width: 100%;
    max-width: 30rem;
    min-height: 3rem;
    padding: 0.375rem 0.5rem 0.375rem 1.125rem;
    border: 1px solid transparent;
    border-radius: 10px;
    background: var(--surface);
    box-shadow: 0 0 0 1px var(--line-strong), 0 1px 2px oklch(0 0 0 / 0.4);
    font-family: var(--font-mono);
    font-size: 0.9375rem;

    code {
        overflow-x: auto;
        white-space: nowrap;
        scrollbar-width: none;
    }
    b {
        font-weight: 500;
        color: var(--faint);
        user-select: none;
        margin-right: 0.75em;
    }
`;

export const InstallCommand = ({ command = 'npm i goober' }) => (
    <Command>
        <code>
            <b aria-hidden="true">$</b>
            {command}
        </code>
        <CopyButton text={command} label={`Copy ${command}`} />
    </Command>
);

export const SectionTitle = styled('h2')`
    font-family: var(--font-display);
    font-weight: 800;
    font-size: clamp(2.5rem, 6vw, 4.25rem);
    line-height: 0.95;
    letter-spacing: -0.005em;
    text-transform: uppercase;
`;

export const Lede = styled('p')`
    max-width: 38rem;
    margin-top: 1.25rem;
    color: var(--muted);
    font-size: 1.1875rem;
    line-height: 1.55;

    code {
        padding: 0.1em 0.35em;
        border-radius: 4px;
        background: var(--surface-2);
        color: var(--text);
        font-size: 0.88em;
    }
`;

export const Section = styled('section')`
    padding-block: clamp(4.5rem, 10vw, 8rem);
`;
