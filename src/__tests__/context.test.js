/**
 * How `css` and `styled` treat `this`.
 *
 * Sloppy-mode bundles call them with the global object as `this`; module namespaces and
 * frozen objects are not extensible; `css.bind({ target })` and `styled.bind({ target })`
 * are the public way to pick a target.
 */
import * as lib from 'goober';
import { css, styled, setup, extractCss } from 'goober';

describe('this', () => {
    beforeEach(() => {
        setup((tag, props) => props.className);
        extractCss();
    });

    it('ignores the global object as this', () => {
        const stray = document.createElement('div');
        globalThis.target = stray;
        try {
            const cls = css.call(globalThis, 'color: red;');
            styled.call(globalThis, 'div')`color: blue;`({});

            const text = extractCss();
            expect(text).toContain(`.${cls}{color:red;}`);
            expect(text).toContain('{color:blue;}');
            expect(stray.childNodes).toHaveLength(0);
        } finally {
            delete globalThis.target;
        }
    });

    it('writes nothing onto the global object', () => {
        const before = Object.keys(globalThis).sort();

        styled.call(globalThis, 'div')`color: red;`({ a: 1 });
        css.call(globalThis, { color: 'red' });

        expect(Object.keys(globalThis).sort()).toEqual(before);
    });

    it('writes nothing onto the object it is called on', () => {
        // e.g. `lib.styled(...)` on a CommonJS or UMD exports object
        const exportsLike = {};
        styled.call(exportsLike, 'div')`color: red;`({ secret: 1 });
        css.call(exportsLike, { color: 'red' });

        expect(exportsLike).toEqual({});
    });

    it('works called through a module namespace', () => {
        expect(typeof lib.css({ color: 'red' })).toBe('string');
        expect(typeof lib.styled('div')`color: red;`({})).toBe('string');
    });

    it('works with a non-extensible this', () => {
        const ns = Object.preventExtensions({});

        expect(typeof styled.call(ns, 'div')`color: red;`({})).toBe('string');
        expect(typeof css.call(ns, 'color: red;')).toBe('string');
    });

    it('works with an undefined this', () => {
        expect(() => css.call(undefined, 'color: green;')).not.toThrow();
        expect(() => styled.call(undefined, 'div')`color: olive;`({})).not.toThrow();
    });

    it('keeps the target of a frozen bound context', () => {
        const target = document.createElement('div');
        styled.bind(Object.freeze({ target }))('div')`color: navy;`({});
        css.bind(Object.freeze({ target }))({ color: 'navy' });

        expect(target.textContent).toContain('{color:navy;}');
        expect(target.querySelectorAll('style')).toHaveLength(1);
    });

    it('reads a target set on the bound context after definition', () => {
        const ctx = {};
        const Box = styled.bind(ctx)('div')`color: plum;`;
        ctx.target = document.createElement('div');
        Box({});

        expect(ctx.target.textContent).toContain('{color:plum;}');
    });

    it('does not need globalThis to exist', () => {
        const root = globalThis;
        let error;
        delete root.globalThis;
        // expect() needs globalThis, so assert after restoring it
        try {
            css.call({}, 'color: red;');
            styled('div')`
                color: red;
            `({});
        } catch (e) {
            error = e;
        } finally {
            root.globalThis = root;
        }
        expect(error).toBeUndefined();
    });
});
