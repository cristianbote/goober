/** Runs in Node, like a server rendering the same components as the client. */
import { styled, setup } from '../index';

const nextRun = () => Promise.resolve();

const define = (create = styled) => [
    create('button')`
        color: gray;
    `,
    create('a')`
        color: gray;
    `,
    create('a')`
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

    it('stay the same for a component defined during render', async () => {
        setup((tag, props) => props.className);
        const render = () =>
            styled('div')`
                color: gray;
            `({});

        const first = render();
        await nextRun();
        expect(render()).toBe(first);
    });

    it('accept BigInt values in object styles', () => {
        expect(() => styled('div')({ zIndex: 1n })).not.toThrow();
    });
});
