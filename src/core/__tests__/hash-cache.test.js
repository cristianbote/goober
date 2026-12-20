import { css } from '../../css';
import { extractCss } from '../update';
import { toHash } from '../to-hash';

vi.mock('../to-hash', { spy: true });

// A detached target, so filling the cache doesn't make the page parse thousands of rules
const target = document.createElement('div');
const fill = (property, count) => {
    for (let i = 0; i < count; i++) css.call({ target }, { [property]: i + 'px' });
};

describe('hash cache', () => {
    it('forgets old styles once it is full', () => {
        css({ color: 'red' });
        fill('margin', 5000);
        toHash.mockClear();

        css({ color: 'red' });

        expect(toHash).toHaveBeenCalledTimes(1);
    });

    it('keeps class names and CSS correct after it starts over', () => {
        const before = css({ color: 'blue' });
        fill('padding', 6000);
        extractCss();

        expect(css({ color: 'blue' })).toBe(before);
        expect(extractCss()).toContain('.' + before + '{color:blue;}');
    });
});
