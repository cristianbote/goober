/** Runs in Node, where there is no window or document. */
import { getSheet } from '../get-sheet';

describe('getSheet: server side', () => {
    it('returns the SSR fallback', () => {
        expect(() => getSheet()).not.toThrow();
        expect(getSheet()).toHaveProperty('data');
    });

    it('returns a custom collector', () => {
        const collector = { data: '' };

        expect(getSheet(collector)).toBe(collector);
    });
});
