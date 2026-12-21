/** Runs in Node, where there is no window or document. */
import { setup, styled, css, glob, keyframes, extractCss } from 'goober';

describe('server', () => {
    it('collects CSS as a string', () => {
        extractCss();
        const cls = css({ color: 'red' });
        glob({ body: { margin: 0 } });

        expect(extractCss()).toBe(`.${cls}{color:red;}body{margin:0;}`);
        expect(extractCss()).toBe('');
    });

    it('collects the CSS of rendered components', () => {
        setup((tag, props) => ({ tag, props }));
        extractCss();
        const fade = keyframes`from { opacity: 0; }`;
        const Box = styled('div')`
            color: ${(p) => p.color};
            animation: ${fade} 1s;
        `;

        const names = Box({ color: 'red' }).props.className.split(' ');
        const cls = names.find((n) => '.' + n != Box.selector);

        expect(names).toContain(Box.selector.slice(1));
        expect(extractCss()).toBe(
            `@keyframes ${fade}{from{opacity:0;}}.${cls}{color:red;animation:${fade} 1s;}`
        );
    });

    it('writes into a { data } collector target', () => {
        const collector = { data: '' };
        const cls = css.bind({ target: collector })({ color: 'blue' });

        expect(collector.data).toBe(`.${cls}{color:blue;}`);
        expect(extractCss(collector)).toBe(`.${cls}{color:blue;}`);
        expect(collector.data).toBe('');
    });

    it('writes CSS again for the next request after extractCss', () => {
        extractCss();
        const cls = css({ color: 'purple' });
        extractCss();

        css({ color: 'purple' });
        expect(extractCss()).toBe(`.${cls}{color:purple;}`);
    });
});
