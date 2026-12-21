/**
 * Browser render benchmark: `npm run bench:browser`.
 * Logs the median time to render 1000 styled elements, recalculate styles and unmount.
 */
import { h, render } from 'preact';
import { setup, styled, extractCss } from '../src/index';
import { createGlobalStyles } from '../global/src/index';

const median = (run, times = 30, prepare = () => {}) => {
    for (let i = 0; i < 5; i++) run();
    const samples = Array.from({ length: times }, () => {
        prepare();
        const start = performance.now();
        run();
        return performance.now() - start;
    });
    return samples.sort((a, b) => a - b)[times >> 1];
};

const target = document.createElement('div');
document.body.appendChild(target);

const fill = (rules) => {
    extractCss();
    for (let i = 0; i < rules; i++)
        styled('i')`
            margin: ${i}px;
        `({});
};

describe('render', () => {
    setup(h);

    const Box = styled('div')`
        color: ${(props) => props.color};
        padding: 4px;
        &:hover {
            color: black;
        }
    `;
    const renderBoxes = (color) => {
        render(
            <div>
                {Array.from({ length: 1000 }, (_, i) => (
                    <Box color={color(i)} />
                ))}
            </div>,
            target
        );
        getComputedStyle(target.firstChild.firstChild).color;
        render(null, target);
    };

    it('1000 elements and a global styles component, 5000 other rules', () => {
        const Global = createGlobalStyles`
            body {
                margin: 0;
            }
        `;
        fill(5000);
        const time = median(() => {
            Global({});
            renderBoxes((i) => `rgb(${i % 50}, 0, 0)`);
        });
        console.log(`1000 elements and a global styles component: ${time.toFixed(2)} ms`);
    });

    for (const rules of [0, 1000, 5000]) {
        it(`1000 elements, ${rules} other rules`, () => {
            fill(rules);
            const time = median(() => renderBoxes((i) => `rgb(${i % 50}, 0, 0)`));
            console.log(`1000 elements, ${rules} other rules: ${time.toFixed(2)} ms`);
        });
    }

    it('1000 elements, each with new styles, 1000 other rules', () => {
        let run = 0;
        const time = median(
            () => {
                run++;
                renderBoxes((i) => `rgb(${i % 250}, ${(i / 250) | 0}, ${run})`);
            },
            10,
            () => fill(1000)
        );
        console.log(`1000 elements, each with new styles, 1000 other rules: ${time.toFixed(2)} ms`);
    }, 60000);
});
