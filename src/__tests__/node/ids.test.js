/** Component selectors, as a server computes them: they must match the client's. */
import { styled } from 'goober';

const nextRun = () => Promise.resolve();

const define = () => [
    styled('button')`
        color: gray;
    `,
    styled('a')`
        color: gray;
    `,
    styled('a')`
        color: gray;
    `
];

const selectors = (components) => components.map((component) => component.selector);

describe('component selectors', () => {
    it('differ between identical definitions', () => {
        expect(new Set(selectors(define())).size).toBe(3);
    });

    it('are the same when the same definitions run again, as on another machine', async () => {
        await nextRun();
        const first = selectors(define());
        await nextRun();

        expect(selectors(define())).toEqual(first);
    });

    it('do not depend on other definitions', async () => {
        await nextRun();
        const alone = styled('p')`
            color: gray;
        `.selector;
        await nextRun();

        define();
        expect(styled('p')`
            color: gray;
        `.selector).toBe(alone);
    });

    it('differ between different tags and styles', () => {
        expect(styled('i')`
            color: red;
        `.selector).not.toBe(styled('b')`
            color: red;
        `.selector);
        expect(styled('i')`
            color: red;
        `.selector).not.toBe(styled('i')`
            color: blue;
        `.selector);
    });

    it('accept BigInt values in object styles', () => {
        expect(() => styled('div')({ zIndex: 1n })).not.toThrow();
    });
});
