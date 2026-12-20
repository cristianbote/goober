import { styled, setup } from '../styled';
import { extractCss } from '../core/update';

const pragma = vi.fn((tag, props) => {
    return { tag, props: { ...props, className: props.className.replace(/go\d+/g, 'go') } };
});

const vnode = (tag, props) => ({ tag, props });

describe('styled', () => {
    beforeEach(() => {
        pragma.mockClear();
        setup(pragma);
        extractCss();
    });

    it('calls pragma', () => {
        setup(undefined);
        expect(() => styled()()()).toThrow();

        setup(pragma);
        const out = styled('div')``();

        expect(pragma).toBeCalledTimes(1);
        expect(out).toEqual(
            vnode('div', {
                className: 'go go'
            })
        );
    });

    it('extend props', () => {
        const out = styled('tag')`
            color: peachpuff;
        `({ bar: 1 });

        expect(out).toEqual(
            vnode('tag', {
                bar: 1,
                className: 'go go'
            })
        );
        expect(extractCss()).toEqual('.go3183460609{color:peachpuff;}');
    });

    it('concat className if present in props', () => {
        const out = styled('tag')`
            color: peachpuff;
        `({ bar: 1, className: 'existing' });

        expect(out).toEqual(
            vnode('tag', {
                bar: 1,
                className: 'go go existing'
            })
        );
    });

    it('pass template function', () => {
        const out = styled('tag')((props) => ({ color: props.color }))({ color: 'red' });

        expect(out).toEqual(
            vnode('tag', {
                className: 'go go',
                color: 'red'
            })
        );
        expect(extractCss()).toEqual('.go3433634237{color:red;}');
    });

    it('change tag via "as" prop', () => {
        const Tag = styled('tag')`
            color: red;
        `;

        // Simulate a render
        let out = Tag();
        expect(out).toEqual(vnode('tag', { className: 'go go' }));

        // Simulate a render with
        out = Tag({ as: 'foo' });
        // Expect it to be changed to foo
        expect(out).toEqual(vnode('foo', { className: 'go go' }));

        // Simulate a render
        out = Tag();
        expect(out).toEqual(vnode('tag', { className: 'go go' }));
    });

    it('support forwardRef', () => {
        const forwardRef = vi.fn((fn) => (props) => fn(props, 'ref'));
        const out = styled('tag', forwardRef)`
            color: red;
        `({ bar: 1 });

        expect(out).toEqual(
            vnode('tag', {
                bar: 1,
                className: 'go go',
                ref: 'ref'
            })
        );
    });

    it('setup useTheme', () => {
        setup(pragma, null, () => 'theme');

        const styleFn = vi.fn(() => ({}));
        const out = styled('tag')(styleFn)({ bar: 1 });

        expect(styleFn).toBeCalledWith({ bar: 1, theme: 'theme' });
        expect(out).toEqual(
            vnode('tag', {
                bar: 1,
                className: 'go go'
            })
        );
    });

    it('setup useTheme with theme prop override', () => {
        setup(pragma, null, () => 'theme');

        const styleFn = vi.fn(() => ({}));
        const out = styled('tag')(styleFn)({ theme: 'override' });

        expect(styleFn).toBeCalledWith({ theme: 'override' });
        expect(out).toEqual(vnode('tag', { className: 'go go', theme: 'override' }));
    });

    it('uses babel compiled classNames', () => {
        const Comp = styled('tag')``;
        Comp.className = 'foobar';
        const out = Comp({});
        expect(out).toEqual(vnode('tag', { className: 'go go foobar' }));
    });

    it('uses babel compiled classNames with forwardRef', () => {
        const forwardRef = (render) => (props) => render(props, null);
        const Comp = styled('tag', forwardRef)``;
        Comp.className = 'foobar';
        expect(Comp({}).props.className).toEqual('go go foobar');
    });

    it('omits css prop with falsy should forward prop function', () => {
        const shouldForwardProp = (props) => {
            for (let prop in props) {
                if (prop.includes('$')) delete props[prop];
            }
        };
        // Overwrite setup for this test
        setup(pragma, undefined, undefined, shouldForwardProp);

        const out = styled('tag')`
            color: peachpuff;
        `({ bar: 1, $templateColumns: '1fr 1fr' });

        expect(out).toEqual(vnode('tag', { className: 'go go', bar: 1 }));
    });

    it('pass truthy logical and operator', () => {
        const Tag = styled('tag')((props) => props.draw && { color: 'yellow' });

        // Simulate a render
        let out = Tag({ draw: true });

        expect(out).toEqual(vnode('tag', { className: 'go go', draw: true }));
        expect(extractCss()).toEqual('.go2986228274{color:yellow;}');
    });
});
