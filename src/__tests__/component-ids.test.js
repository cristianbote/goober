/** Runs in Node, like a server rendering the same components as the client. */
import { styled } from '../index';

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

describe('component ids', () => {
    it('differ between identical definitions', () => {
        expect(new Set(selectors(define())).size).toBe(3);
    });

    it('are the same when definitions run again', async () => {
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

    it('accept BigInt values in object styles', () => {
        expect(() => styled('div')({ zIndex: 1n })).not.toThrow();
    });
});
