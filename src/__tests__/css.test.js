import { css, glob, keyframes } from '../css';
import { extractCss } from '../core/update';

// Object styles where two calls must produce the same CSS: Prettier reformats CSS in templates
describe('css', () => {
    beforeEach(() => extractCss());

    it('writes a tagged template with interpolated props', () => {
        const className = css.bind({ p: { size: 2 } })`
            margin: ${(props) => props.size}px;
        `;

        expect(extractCss()).toContain('.' + className + '{margin:2px;}');
    });

    it('writes object styles', () => {
        const className = css({ color: 'red', '&:hover': { color: 'blue' } });

        expect(extractCss()).toContain(
            '.' + className + '{color:red;}.' + className + ':hover{color:blue;}'
        );
    });

    it('merges an array of objects and functions of props', () => {
        const className = css.call({ p: { color: 'gold' } }, [
            { opacity: 0 },
            null,
            { color: 'red' },
            (props) => ({ backgroundColor: props.color })
        ]);

        expect(extractCss()).toContain(
            '.' + className + '{opacity:0;color:red;background-color:gold;}'
        );
    });

    it('calls a function with props', () => {
        const className = css.call({ p: { color: 'red' } }, (props) => ({ color: props.color }));

        expect(extractCss()).toContain('.' + className + '{color:red;}');
    });

    it('writes to a custom target', () => {
        const target = document.createElement('div');
        const className = css.call({ target }, { color: 'olive' });

        expect(extractCss(target)).toContain('.' + className + '{color:olive;}');
        expect(extractCss()).not.toContain('olive');
    });

    it('gives the same styles the same class and writes them once', () => {
        const first = css({ color: 'teal' });

        expect(css({ color: 'teal' })).toBe(first);
        expect(css({ color: 'navy' })).not.toBe(first);
        expect(extractCss().split('{color:teal;}')).toHaveLength(2);
    });

    it('keeps a global apart from a scoped style that starts with its mode letter', () => {
        // Without a mode on both keys, `g` + ` path…` and `g path…` are the same key
        css({ 'g path': { fill: 'red' } });
        glob({ ' path': { fill: 'red' } });

        expect(extractCss()).toMatch(/\}\s*path\{fill:red;\}/);
    });

    it('writes a scoped rule after a global one with the same CSS', () => {
        // A color no other test uses, so the scoped rule isn't cached already
        glob({ color: 'plum' });
        const className = css({ color: 'plum' });

        expect(extractCss()).toContain('.' + className + '{color:plum;}');
    });
});

describe('glob', () => {
    beforeEach(() => extractCss());

    it('writes unscoped CSS', () => {
        glob`
            body {
                margin: 0;
            }
        `;

        expect(extractCss()).toEqual('body{margin:0;}');
    });

    it('keeps earlier globals', () => {
        glob({ html: { color: 'red' } });
        glob({ html: { color: 'blue' } });

        expect(extractCss()).toEqual('html{color:red;}html{color:blue;}');
    });
});

describe('keyframes', () => {
    beforeEach(() => extractCss());

    it('writes @keyframes under the returned name', () => {
        const name = keyframes`
            from {
                opacity: 0;
            }
            to {
                opacity: 1;
            }
        `;

        expect(extractCss()).toEqual('@keyframes ' + name + '{from{opacity:0;}to{opacity:1;}}');
    });

    it('writes keyframes after a scoped rule with the same CSS', () => {
        css({ from: { opacity: 0 } });
        const name = keyframes({ from: { opacity: 0 } });

        expect(extractCss()).toContain('@keyframes ' + name + '{from{opacity:0;}}');
    });
});
