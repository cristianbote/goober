/** Own checks for things spec/ doesn't pin down: rule order in harder cases, parser edges. */
import { setup, styled, css, glob, keyframes, extractCss } from 'goober';

// A stand-in renderer: renders styled components all the way down, like a real one would
const h = (tag, props) => (typeof tag == 'function' ? tag(props) : props.className.split(' '));
const pos = (cls) => extractCssPeek().indexOf('.' + cls + '{');
let collector;
const extractCssPeek = () => collector.data;
const s = (tag) => styled.call({ target: collector }, tag);

beforeEach(() => {
    setup(h);
    collector = { data: '' };
});

describe('rule order', () => {
    it('puts the base before the extension when the base rendered alone first', () => {
        const Base = s('div')`color: red;`;
        const Super = s(Base)`color: blue;`;
        const [b] = Base({});
        const x = css.call({ target: collector }, 'color: green;');
        const [, , sup] = Super({ className: x });

        expect(pos(b)).toBeLessThan(pos(sup));
        expect(pos(sup)).toBeLessThan(pos(x));
    });

    it('moves a rule that was written too late', () => {
        const x = css.call({ target: collector }, 'color: green;');
        const Box = s('div')`color: red;`;
        const [b] = Box({});
        expect(pos(b)).toBeGreaterThan(pos(x));

        Box({ className: 'other ' + x });
        expect(pos(b)).toBeLessThan(pos(x));
        expect(collector.data.split('color:red;')).toHaveLength(2);
    });

    it('orders three levels whatever renders first', () => {
        const A = s('div')`color: ${(p) => p.c || 'red'};`;
        const B = s(A)`color: blue;`;
        const C = s(B)`color: green;`;
        const [cb, , bb] = B({ c: 'pink' });
        const [a] = A({});
        const [a2, , b2, , c2] = C({});

        expect(a2).toBe(a);
        expect(b2).toBe(bb);
        expect(pos(a)).toBeLessThan(pos(b2));
        expect(pos(cb)).toBeLessThan(pos(b2));
        expect(pos(b2)).toBeLessThan(pos(c2));
    });
});

describe('parser edges', () => {
    it('keeps semicolons inside parentheses', () => {
        glob({ a: { backgroundImage: 'url(data:image/png;base64,AAA=)', color: 'red' } });
        expect(extractCss()).toBe('a{background-image:url(data:image/png;base64,AAA=);color:red;}');
    });

    it('writes an empty rule set as nothing', () => {
        glob``;
        expect(extractCss()).toBe('');
    });
});

describe('names', () => {
    it('does not take a keyframes name returned by a function for a class', () => {
        const fade = keyframes({ from: { opacity: 0 } });
        extractCss();
        const cls = css`
            animation: ${() => fade} 1s;
        `;

        expect(extractCss()).toBe(`.${cls}{animation:${fade} 1s;}`);
    });
});
