/** A server with a `window` global but no `document`, as in Deno. */
globalThis.window = {};
delete globalThis.document;

const { css, extractCss } = await import('goober');

describe('server with window but no document', () => {
    it('collects CSS as a string', () => {
        const cls = css({ color: 'red' });

        expect(extractCss()).toBe(`.${cls}{color:red;}`);
    });

    it('writes into a { data } collector target', () => {
        const collector = { data: '' };
        css.bind({ target: collector })({ color: 'red' });

        expect(collector.data).toContain('{color:red;}');
    });
});
