import { setup, glob, css, extractCss } from 'goober';
import { createGlobalStyles } from '../index';

describe('createGlobalStyles', () => {
    beforeEach(() => {
        setup(
            (tag, props) => ({ tag, props }),
            null,
            () => ({ color: 'themed' })
        );
        extractCss();
    });

    it("replaces its own CSS in place and keeps everyone else's", () => {
        const Global = createGlobalStyles`html { color: ${(p) => p.color}; }`;
        const Other = createGlobalStyles({ body: { margin: 0 } });
        glob`a { x: 1; }`;
        for (const color of ['red', 'blue', 'red']) expect(Global({ color })).toBe(null);
        Other({});
        css({ y: 2 });
        Global({ color: 'green' });

        expect(extractCss()).toMatch(
            /^a\{x:1;\}html\{color:green;\}body\{margin:0;\}\.\w+\{y:2;\}$/
        );
    });

    it('gives style functions props and theme, and writes to a bound target', () => {
        const target = { data: '' };
        const Global = createGlobalStyles.call({ target }, (p) => ({
            html: { color: p.theme.color, top: p.n }
        }));
        Global({ n: 1 });
        Global({ n: 1 });

        expect(target.data).toBe('html{color:themed;top:1;}');
        expect(extractCss()).toBe('');
    });

    it('ignores a write hook on the global object', () => {
        globalThis.write = () => {
            throw new Error('called');
        };
        try {
            expect(typeof css.call(globalThis, { z: 1 })).toBe('string');
        } finally {
            delete globalThis.write;
        }
    });
});
