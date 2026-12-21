/** A server that shims `document` but has no `window`. */
delete globalThis.window;
globalThis.document = { head: {}, createElement: () => ({}), querySelector: () => null };

const { css, extractCss } = await import('goober');

describe('server with document but no window', () => {
    it('collects CSS as a string', () => {
        const cls = css({ color: 'red' });

        expect(extractCss()).toBe(`.${cls}{color:red;}`);
    });
});
