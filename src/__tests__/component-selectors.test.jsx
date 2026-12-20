import { h, render } from 'preact';
import { userEvent } from 'vitest/browser';
import { setup, styled, extractCss } from '../index';

let target;

// Renders into a fresh element; returns the rendered root
const mount = (vnode) => {
    target = document.createElement('div');
    document.body.appendChild(target);
    render(vnode, target);
    return target.firstChild;
};

describe('styled components as selectors', () => {
    beforeEach(() => setup(h));

    afterEach(() => {
        if (target) {
            render(null, target);
            target.remove();
            target = null;
        }
    });

    it('colors each child on hover, even when they share styles', async () => {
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
            font-size: 80px;
            font-weight: bold;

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
        const colors = () => [...parent.children].map((el) => getComputedStyle(el).color);

        await userEvent.hover(parent);

        expect(colors()).toEqual([
            'rgb(255, 0, 0)',
            'rgb(0, 128, 0)',
            'rgb(0, 0, 255)',
            'rgb(255, 255, 0)'
        ]);
    });

    it('matches every instance of a component with dynamic styles', () => {
        const Child = styled('div')`
            color: ${(props) => props.color};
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
    });

    it('does not render the component it targets', () => {
        const color = vi.fn(() => 'red');
        const Child = styled('div')`
            color: ${color};
        `;

        styled('div')`
            ${Child} {
                margin: 0;
            }
        `({});

        expect(color).not.toHaveBeenCalled();
    });

    it('targets a component wrapped by forwardRef', () => {
        // React's forwardRef returns an object, not a function
        const forwardRef = (render) => ({ render });
        const Child = styled('div', forwardRef)`
            color: red;
        `;

        styled('div')`
            ${Child} {
                margin: 0;
            }
        `({});

        expect(extractCss()).toContain(' ' + Child.selector + '{');
    });
});
