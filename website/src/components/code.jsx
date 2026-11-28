import { styled } from 'goober';
import { CopyButton } from './ui';

// comment, template, string, keyword, call, number
const JS = new RegExp(
    [
        '(\\/\\/[^\\n]*)',
        '(`(?:\\\\.|[^`\\\\])*`)',
        '(\'(?:\\\\.|[^\'\\\\])*\'|"(?:\\\\.|[^"\\\\])*")',
        '(\\b(?:import|from|const|let|var|export|return|new|function|await|async)\\b)',
        '(\\b[A-Za-z_$][\\w$]*)(?=\\()',
        '(\\b\\d+(?:\\.\\d+)?\\b)'
    ].join('|'),
    'g'
);

const kinds = ['c', 't', 's', 'k', 'f', 'n'];

const interp = (text) => {
    const out = [];
    let last = 0;
    text.replace(/\$\{[^}]*\}/g, (m, i) => {
        if (i > last) out.push([null, text.slice(last, i)]);
        out.push(['f', m]);
        last = i + m.length;
    });
    if (last < text.length) out.push([null, text.slice(last)]);
    return out;
};

const cssLine = (line) => {
    const open = line.match(/^(\s*)([^:{}$][^{}]*?)(\s*\{)\s*$/);
    if (open)
        return [
            [null, open[1]],
            ['sel', open[2]],
            ['p', open[3]]
        ];
    const decl = line.match(/^(\s*)([\w-]+)(\s*:\s*)(.*?)(;?)\s*$/);
    if (decl) {
        return [
            [null, decl[1]],
            ['prop', decl[2]],
            ['p', decl[3]],
            ...interp(decl[4]),
            ['p', decl[5]]
        ];
    }
    return interp(line);
};

const template = (src) => {
    const lines = src.slice(1, -1).split('\n');
    const out = [['p', '`']];
    lines.forEach((line, i) => {
        out.push(...cssLine(line));
        if (i < lines.length - 1) out.push([null, '\n']);
    });
    out.push(['p', '`']);
    return out;
};

export const tokenize = (code) => {
    const out = [];
    let last = 0;
    code.replace(JS, (m, ...g) => {
        const at = g[6];
        if (at > last) out.push([null, code.slice(last, at)]);
        const kind = kinds[g.slice(0, 6).findIndex((x) => x !== undefined)];
        if (kind === 't') out.push(...template(m));
        else out.push([kind, m]);
        last = at + m.length;
    });
    if (last < code.length) out.push([null, code.slice(last)]);
    return out;
};

const Pre = styled('pre')`
    margin: 0;
    padding: 1.25rem 1.5rem;
    overflow-x: auto;
    font-size: 0.875rem;
    line-height: 1.7;
    tab-size: 4;
    color: var(--text);
    scrollbar-width: thin;

    [data-t='c'],
    [data-t='p'] {
        color: var(--faint);
    }
    [data-t='s'],
    [data-t='n'] {
        color: var(--syn-string);
    }
    [data-t='k'] {
        color: var(--syn-keyword);
    }
    [data-t='f'] {
        color: var(--syn-fn);
    }
    [data-t='prop'] {
        color: var(--syn-prop);
    }
    [data-t='sel'] {
        color: var(--syn-selector);
    }
`;

export const Code = ({ code, label }) => (
    <Pre tabIndex={0} aria-label={label}>
        <code>
            {tokenize(code).map(([kind, text]) =>
                kind ? <span data-t={kind}>{text}</span> : text
            )}
        </code>
    </Pre>
);

const Wrap = styled('div')`
    position: relative;
`;

const Corner = styled('div')`
    position: absolute;
    top: 0.625rem;
    right: 0.625rem;
`;

export const CodeBlock = ({ code, label }) => (
    <Wrap>
        <Code code={code} label={label} />
        <Corner>
            <CopyButton text={code} label="Copy code" compact />
        </Corner>
    </Wrap>
);
