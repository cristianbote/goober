/**
 * Real rendering with Preact into the document, checked through computed styles.
 */
import { h, render, createContext } from 'preact';
import { useContext, forwardRef } from 'preact/compat';
import { userEvent } from 'vitest/browser';
import { setup, styled, css, keyframes, extractCss } from 'goober';
import { classes } from './util.js';

let root;

const mount = (vnode) => {
    root = document.createElement('div');
    document.body.append(root);
    render(vnode, root);
    return root.firstChild;
};

const color = (el) => getComputedStyle(el).color;

const RED = 'rgb(255, 0, 0)';
const GREEN = 'rgb(0, 128, 0)';
const BLUE = 'rgb(0, 0, 255)';
const YELLOW = 'rgb(255, 255, 0)';

beforeEach(() => setup(h));

afterEach(() => {
    if (root) {
        render(null, root);
        root.remove();
        root = null;
    }
});

describe('rendering', () => {
    it('styles an element', () => {
        const Box = styled('div')`
            color: red;
        `;

        expect(color(mount(<Box />))).toBe(RED);
    });

    it('styles from props and from a theme', () => {
        const Theme = createContext();
        setup(h, null, () => useContext(Theme));

        const Box = styled('div')`
            color: ${(p) => p.color || p.theme.color};
        `;

        const el = mount(
            <Theme.Provider value={{ color: 'blue' }}>
                <div>
                    <Box color="red" />
                    <Box />
                    <Box theme={{ color: 'green' }} />
                </div>
            </Theme.Provider>
        );

        expect([...el.children].map(color)).toEqual([RED, BLUE, GREEN]);
    });

    it('forwards refs', () => {
        const ref = vi.fn();
        const Span = styled('span', forwardRef)`
            color: red;
        `;

        mount(<Span ref={ref} />);

        expect(ref).toHaveBeenCalledWith(expect.objectContaining({ tagName: 'SPAN' }));
    });

    it('lets an extending component override the component it extends', () => {
        const Base = styled('div')`
            color: red;
            background: ${(p) => p.bg || 'none'};
        `;
        const Super = styled(Base)`
            color: blue;
        `;

        // Render the extension first too, so write order can't decide the result
        const el = mount(
            <div>
                <Super />
                <Base />
                <Super bg="yellow" />
            </div>
        );

        expect([...el.children].map(color)).toEqual([BLUE, RED, BLUE]);
        expect(getComputedStyle(el.children[2]).backgroundColor).toBe(YELLOW);
    });

    it('lets a css() class passed in override the component styles', () => {
        const override = css({ color: 'green' });
        const Box = styled('div')`
            color: red;
        `;

        expect(color(mount(<Box className={override} />))).toBe(GREEN);
    });

    it('renders `as` another element, and an extension `as` another element', () => {
        setup(h, undefined, undefined, (props) => {
            for (let prop in props) if (['p', 'bg'].includes(prop)) delete props[prop];
        });

        const Base = styled('div')(({ p = 0 }) => ({ color: 'white', padding: p + 'em' }));
        const Super = styled(Base)`
            background: ${(p) => p.bg};
        `;

        const el = mount(
            <div>
                <Base />
                <Base p={2} as="span" />
                <Super bg="red" as="button" />
            </div>
        );

        expect([...el.children].map((c) => c.tagName)).toEqual(['DIV', 'SPAN', 'BUTTON']);
        expect([...el.children].map((c) => [...c.attributes].map((a) => a.name))).toEqual([
            ['class'],
            ['class'],
            ['class']
        ]);
        expect(getComputedStyle(el.children[1]).paddingTop).toBe(
            parseFloat(getComputedStyle(el.children[1]).fontSize) * 2 + 'px'
        );
        expect(getComputedStyle(el.children[2]).backgroundColor).toBe(RED);
    });

    it('animates with keyframes', () => {
        const fade = keyframes`
            from { color: rgb(1, 2, 3); }
            to { color: rgb(1, 2, 3); }
        `;
        const Box = styled('div')`
            animation: ${fade} 10s linear;
        `;

        const el = mount(<Box />);

        expect(getComputedStyle(el).animationName).toBe(fade);
        expect(color(el)).toBe('rgb(1, 2, 3)');
    });

    it('needs one rule for values passed as custom properties', () => {
        extractCss();
        const Box = styled('div')`
            color: var(--color);
        `;

        const seen = new Set();
        root = document.createElement('div');
        document.body.append(root);
        for (let i = 0; i < 20; i++) {
            render(<Box style={{ '--color': `rgb(${i}, 0, 0)` }} />, root);
            seen.add(color(root.firstChild));
        }

        expect(seen.size).toBe(20);
        expect(extractCss().match(/\{/g)).toHaveLength(1);
    });
});

describe('components as selectors', () => {
    it('targets each child on hover, even when children share styles', async () => {
        const R = styled('div')`
            color: gray;
        `;
        const G = styled('div')`
            color: gray;
        `;
        const B = styled('div')`
            color: gray;
        `;
        const Y = styled(B)`
            color: hotpink;
        `;

        const Parent = styled('div')`
            font-size: 40px;

            &:hover {
                ${R} {
                    color: red;
                }
                ${G} {
                    color: green;
                }
                ${B} {
                    color: blue;
                }
                ${Y} {
                    color: yellow;
                }
            }
        `;

        const parent = mount(
            <Parent>
                <R>R</R>
                <G>G</G>
                <B>B</B>
                <Y>Y</Y>
            </Parent>
        );

        await userEvent.hover(parent);

        expect([...parent.children].map(color)).toEqual([RED, GREEN, BLUE, YELLOW]);
    });

    it('matches every instance of a component with dynamic styles', () => {
        const Child = styled('div')`
            color: ${(p) => p.color};
        `;
        const Parent = styled('div')`
            ${Child} {
                outline-style: solid;
            }
        `;

        const parent = mount(
            <Parent>
                <Child color="red" />
                <Child color="blue" />
            </Parent>
        );

        expect([...parent.children].map((el) => getComputedStyle(el).outlineStyle)).toEqual([
            'solid',
            'solid'
        ]);
        expect(classes(parent.children[0])).toContain(Child.selector.slice(1));
    });

    it('does not render the component it targets', () => {
        const fn = vi.fn(() => 'red');
        const Child = styled('div')`
            color: ${fn};
        `;

        styled('div')`
            ${Child} {
                margin: 0;
            }
        `;
        css`
            ${Child} {
                margin: 0;
            }
        `;

        expect(fn).not.toHaveBeenCalled();
    });

    it('targets a component wrapped by a forwardRef that returns an object', () => {
        const objectForwardRef = (render) => ({ render });
        const Child = styled('div', objectForwardRef)`
            color: red;
        `;

        expect(Child.selector).toMatch(/^\./);

        extractCss();
        const cls = css`
            ${Child} {
                margin: 0;
            }
        `;

        expect(extractCss()).toContain(`.${cls} ${Child.selector}{margin:0;}`);
    });
});
