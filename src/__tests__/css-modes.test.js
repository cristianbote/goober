import { css, glob, keyframes } from '../css';
import { extractCss } from '../core/update';

// Object styles, so formatting can't make the CSS of a pair differ
describe('the same CSS as global, keyframes and class', () => {
    beforeEach(() => extractCss());

    it('writes a scoped rule after a global one', () => {
        glob({ color: 'red' });
        const className = css({ color: 'red' });

        expect(extractCss()).toContain('.' + className + '{color:red;}');
    });

    it('writes keyframes after a scoped rule', () => {
        css({ from: { opacity: 0 } });
        const name = keyframes({ from: { opacity: 0 } });

        expect(extractCss()).toContain('@keyframes ' + name + '{');
    });
});
