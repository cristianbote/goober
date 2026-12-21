import { css, extractCss } from 'goober';

// A detached target, so filling the cache doesn't make the page parse thousands of rules
const target = document.createElement('div');
const fill = (property, count) => {
    for (let i = 0; i < count; i++) css.call({ target }, { [property]: i + 'px' });
};

describe('cache', () => {
    it('keeps class names and CSS correct after many distinct styles', () => {
        const before = css({ color: 'blue' });
        fill('padding', 6000);
        extractCss();

        expect(css({ color: 'blue' })).toBe(before);
        expect(extractCss()).toBe('.' + before + '{color:blue;}');
    });
});
