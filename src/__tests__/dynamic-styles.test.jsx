import { h, render } from 'preact';
import { setup, styled } from '../index';
import { extractCss } from '../core/update';

describe('values that change often', () => {
    it('need one rule when passed as custom properties', () => {
        setup(h);
        extractCss();
        const target = document.createElement('div');
        document.body.appendChild(target);

        const Box = styled('div')`
            font-size: 80px;
            color: var(--color);
        `;

        const colors = [];
        for (let i = 0; i < 50; i++) {
            render(<Box style={{ '--color': `rgb(${i}, 0, 0)` }} />, target);
            colors.push(getComputedStyle(target.firstChild).color);
        }

        expect(new Set(colors).size).toBe(50);
        expect(extractCss().match(/\{/g)).toHaveLength(1);

        render(null, target);
        target.remove();
    });
});
