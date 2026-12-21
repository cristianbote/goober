/**
 * `styled` with a stand-in pragma: rendering a component returns `{ tag, props }`, so the
 * props a real renderer would receive can be inspected directly.
 */
import { styled, setup, css, extractCss } from 'goober';
import { norm } from './util.js';

const pragma = vi.fn((tag, props) => ({ tag, props }));
const out = () => norm(extractCss());
const split = (className) => className.split(' ').filter(Boolean);

describe('styled', () => {
    beforeEach(() => {
        pragma.mockClear();
        setup(pragma);
        extractCss();
    });

    it('renders through the pragma with a style class and the component class', () => {
        const Box = styled('div')`
            color: peachpuff;
        `;
        const vnode = Box({ id: 'x' });

        expect(pragma).toHaveBeenCalledTimes(1);
        expect(vnode.tag).toBe('div');
        expect(vnode.props.id).toBe('x');

        const names = split(vnode.props.className);
        expect(names).toHaveLength(2);
        expect(names).toContain(Box.selector.slice(1));

        const style = names.find((n) => '.' + n != Box.selector);
        expect(out()).toBe(`.${style}{color:peachpuff;}`);
    });

    it('exposes a class selector', () => {
        const Box = styled('div')`
            color: red;
        `;

        expect(Box.selector).toMatch(/^\.[a-zA-Z_][\w-]*$/);
    });

    it('renders with no props and with empty styles', () => {
        const vnode = styled('div')``();

        expect(vnode.tag).toBe('div');
        expect(split(vnode.props.className).length).toBeGreaterThan(0);
    });

    it('does not change the props object it is given', () => {
        const props = Object.freeze({ a: 1, className: 'x' });

        expect(() =>
            styled('div')`
                color: red;
            `(props)
        ).not.toThrow();
    });

    it('keeps a className passed in, last', () => {
        const vnode = styled('div')`
            color: peachpuff;
        `({ className: 'existing' });

        const names = split(vnode.props.className);
        expect(names).toHaveLength(3);
        expect(names[2]).toBe('existing');
    });

    it('passes props to style functions', () => {
        const Box = styled('div')`
            color: ${(p) => p.color};
        `;
        const vnode = Box({ color: 'red' });

        expect(vnode.props.color).toBe('red');
        expect(out()).toMatch(/\{color:red;\}$/);
    });

    it('accepts a function returning an object, a string or an array', () => {
        styled('a')((p) => ({ color: p.c }))({ c: 'red' });
        styled('b')((p) => `color: ${p.c};`)({ c: 'green' });
        styled('i')((p) => [{ color: p.c }, p.m != null && { margin: p.m }])({ c: 'blue' });

        const text = out();
        expect(text).toMatch(/\{color:red;\}/);
        expect(text).toMatch(/\{color:green;\}/);
        expect(text).toMatch(/\{color:blue;\}/);
        expect(text).not.toContain('margin');
    });

    it('accepts an array of objects and functions', () => {
        styled('div')([
            { foo: 1 },
            (p) => ({ color: p.on ? 'red' : 'tomato' }),
            null,
            false,
            { baz: 0 }
        ])({
            on: true
        });

        expect(out()).toMatch(/^\.[\w-]+\{foo:1;color:red;baz:0;\}$/);
    });

    it('accepts a `condition && object` style function', () => {
        const Tag = styled('div')((p) => p.draw && { color: 'yellow' });

        Tag({ draw: true });

        expect(out()).toMatch(/^\.[\w-]+\{color:yellow;\}$/);
    });

    it('gives each distinct set of props its own class, and reuses it', () => {
        const Box = styled('div')`
            color: ${(p) => p.c};
        `;
        const style = (vnode) => split(vnode.props.className)[0];

        const red = style(Box({ c: 'red' }));
        const blue = style(Box({ c: 'blue' }));

        expect(red).not.toBe(blue);
        expect(style(Box({ c: 'red' }))).toBe(red);
        expect(extractCss().split('{color:red;}')).toHaveLength(2);
    });

    it('renders another tag given as `as`, without passing `as` on', () => {
        const Tag = styled('span')`
            color: red;
        `;

        expect(Tag({}).tag).toBe('span');

        const vnode = Tag({ as: 'a' });
        expect(vnode.tag).toBe('a');
        expect(vnode.props).not.toHaveProperty('as');

        expect(Tag({}).tag).toBe('span');
    });

    it('renders a component given as `as`', () => {
        const Other = () => null;
        const vnode = styled('span')`
            color: red;
        `({ as: Other });

        expect(vnode.tag).toBe(Other);
    });

    it('passes `as` on when it wraps a component', () => {
        const Inner = () => null;
        const vnode = styled(Inner)`
            color: red;
        `({ as: 'a' });

        expect(vnode.tag).toBe(Inner);
        expect(vnode.props.as).toBe('a');
    });

    it('wraps a component and passes it the class', () => {
        const Btn = ({ className }) => className;
        const vnode = styled(Btn)`
            color: tomato;
        `({ label: 'x' });

        expect(vnode.tag).toBe(Btn);
        expect(vnode.props.label).toBe('x');
        expect(split(vnode.props.className)).toHaveLength(2);
    });

    it('supports a forwardRef function', () => {
        const forwardRef = vi.fn((render) => (props) => render(props, 'the-ref'));
        const Box = styled('div', forwardRef)`
            color: red;
        `;

        expect(forwardRef).toHaveBeenCalledTimes(1);
        expect(Box({ bar: 1 }).props).toMatchObject({ bar: 1, ref: 'the-ref' });
    });

    it('sets no ref without a forwardRef function', () => {
        expect(
            styled('div')`
                color: red;
            `({}).props
        ).not.toHaveProperty('ref');
    });

    it('lets the component carry a className set after definition', () => {
        const Comp = styled('div')``;
        Comp.className = 'Comp-1';

        expect(split(Comp({}).props.className).pop()).toBe('Comp-1');

        const Ref = styled('div', (render) => (props) => render(props, null))``;
        Ref.className = 'Ref-1';

        expect(split(Ref({}).props.className).pop()).toBe('Ref-1');
    });

    it('lets displayName be set', () => {
        const Comp = styled('div')``;
        Comp.displayName = 'Comp';

        expect(Comp.displayName).toBe('Comp');
    });
});

describe('setup', () => {
    beforeEach(() => {
        pragma.mockClear();
        extractCss();
    });

    afterEach(() => setup(pragma));

    it('gives style functions the theme from the theme hook', () => {
        const useTheme = vi.fn(() => 'theme');
        setup(pragma, null, useTheme);

        const styleFn = vi.fn(() => ({}));
        const vnode = styled('div')(styleFn)({ bar: 1 });

        expect(useTheme).toHaveBeenCalledTimes(1);
        expect(styleFn).toHaveBeenCalledWith({ bar: 1, theme: 'theme' });
        expect(vnode.props).not.toHaveProperty('theme');
    });

    it('lets a theme prop override the theme hook, and still calls the hook', () => {
        const useTheme = vi.fn(() => 'theme');
        setup(pragma, null, useTheme);

        const styleFn = vi.fn(() => ({}));
        const vnode = styled('div')(styleFn)({ theme: 'override' });

        // Hooks must be called on every render
        expect(useTheme).toHaveBeenCalledTimes(1);
        expect(styleFn).toHaveBeenCalledWith({ theme: 'override' });
        expect(vnode.props.theme).toBe('override');
    });

    it('lets the forwardProps function remove props from elements', () => {
        setup(pragma, undefined, undefined, (props) => {
            for (let prop in props) if (prop[0] == '$') delete props[prop];
        });

        const vnode = styled('div')`
            color: peachpuff;
        `({ bar: 1, $columns: 2 });

        expect(vnode.props).toEqual({ bar: 1, className: vnode.props.className });
    });

    it('does not call forwardProps for components', () => {
        const forwardProps = vi.fn();
        setup(pragma, undefined, undefined, forwardProps);

        styled(() => null)`
            color: red;
        `({ $a: 1 });
        styled('div')`
            color: red;
        `({ as: () => null });

        expect(forwardProps).not.toHaveBeenCalled();
    });

    it('gives forwardProps the props after the class is set and `as` is removed', () => {
        let seen;
        setup(pragma, undefined, undefined, (props) => (seen = { ...props }));

        styled('div')`
            color: red;
        `({ as: 'p', x: 1 });

        expect(seen).not.toHaveProperty('as');
        expect(seen.x).toBe(1);
        expect(seen.className).toBeTruthy();
    });
});

describe('extending', () => {
    beforeEach(() => {
        setup(pragma);
        extractCss();
    });

    it('passes both classes, and the outer component class, to the inner component', () => {
        const Base = styled('div')`
            color: red;
        `;
        const Super = styled(Base)`
            color: blue;
        `;

        const outer = Super({});
        expect(outer.tag).toBe(Base);

        const inner = Base(outer.props);
        const names = split(inner.props.className);

        expect(names).toContain(Base.selector.slice(1));
        expect(names).toContain(Super.selector.slice(1));
        expect(names).toHaveLength(4);
    });

    it('accepts a class name from css() as a className', () => {
        const extra = css({ margin: 0 });
        const vnode = styled('div')`
            color: red;
        `({ className: extra });

        expect(split(vnode.props.className)).toContain(extra);
    });
});
