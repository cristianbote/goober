import { css, glob, keyframes, extractCss, setup } from 'goober';
import { norm } from './util.js';

const out = () => norm(extractCss());

describe('css', () => {
    beforeEach(() => {
        setup(null);
        extractCss();
    });

    it('returns a class name for a tagged template and writes its rule', () => {
        const cls = css`
            color: red;
            margin: ${4}px;
        `;

        expect(cls).toMatch(/^[a-zA-Z_][\w-]*$/);
        expect(out()).toBe(`.${cls}{color:red;margin:4px;}`);
    });

    it('accepts a plain string', () => {
        const cls = css('color: maroon;');

        expect(out()).toBe(`.${cls}{color:maroon;}`);
    });

    it('accepts an object, nesting rules with &', () => {
        const cls = css({ color: 'red', '&:hover': { color: 'blue' } });

        expect(out()).toBe(`.${cls}{color:red;}.${cls}:hover{color:blue;}`);
    });

    it('accepts a function returning styles', () => {
        const cls = css(() => ({ color: 'coral' }));

        expect(out()).toBe(`.${cls}{color:coral;}`);
    });

    it('merges an array of objects and functions, skipping falsy entries', () => {
        const cls = css([
            { opacity: 0 },
            null,
            false,
            { color: 'red' },
            () => ({ backgroundColor: 'gold' })
        ]);

        expect(out()).toBe(`.${cls}{opacity:0;color:red;background-color:gold;}`);
    });

    it('lets later array entries override earlier properties', () => {
        const cls = css([{ color: 'red', opacity: 1 }, { color: 'blue' }]);

        expect(out()).toBe(`.${cls}{color:blue;opacity:1;}`);
    });

    it('gives the same styles the same class and writes them once', () => {
        const first = css({ color: 'teal' });

        expect(css({ color: 'teal' })).toBe(first);
        expect(css`
            color: teal;
        `).toBe(css`
            color: teal;
        `);
        expect(css({ color: 'navy' })).not.toBe(first);
        expect(extractCss().split(`.${first}{color:teal;}`)).toHaveLength(2);
    });

    it('gives different styles different classes', () => {
        const a = css`
            background: red;
            color: black;
        `;
        const b = css`
            background: black;
            color: red;
        `;

        expect(a).not.toBe(b);
    });

    it('returns the same class for the same styles across calls in a loop', () => {
        const names = new Set();
        for (let i = 0; i < 10; i++) names.add(css({ padding: '1px' }));

        expect(names.size).toBe(1);
    });

    it('applies the generated class to elements', () => {
        const el = document.createElement('div');
        el.className = css({ color: 'rgb(1, 2, 3)' });
        document.body.append(el);

        expect(getComputedStyle(el).color).toBe('rgb(1, 2, 3)');
        el.remove();
    });

    it('writes a scoped rule even when a global rule has the same CSS', () => {
        glob({ color: 'plum' });
        const cls = css({ color: 'plum' });

        expect(out()).toContain(`.${cls}{color:plum;}`);
    });

    it('keeps a scoped rule apart from a global rule with similar source', () => {
        css({ 'g path': { fill: 'red' } });
        glob({ ' path': { fill: 'red' } });

        expect(extractCss()).toMatch(/(^|\})\s*path\{fill:red;\}/);
    });
});

describe('interpolations', () => {
    beforeEach(() => {
        setup(null);
        extractCss();
    });

    it('writes numbers, including 0', () => {
        const cls = css`
            margin: ${0};
            z-index: ${2};
        `;

        expect(out()).toBe(`.${cls}{margin:0;z-index:2;}`);
    });

    it('writes nothing for false, null and undefined from functions', () => {
        const cls = css`
            color: red;
            ${() => false}
            ${() => null}
            ${() => undefined}
            opacity: 1;
        `;

        expect(out()).toBe(`.${cls}{color:red;opacity:1;}`);
    });

    it('writes the CSS of a `condition && string` function when the condition holds', () => {
        const rule = (on) => css`
            color: red;
            ${() => on && 'border: 1px solid red;'}
        `;

        const on = rule(true);
        const off = rule(false);

        const text = out();
        expect(text).toContain(`.${on}{color:red;border:1px solid red;}`);
        expect(text).toContain(`.${off}{color:red;}`);
    });

    it('writes a style object returned by a function as declarations', () => {
        const color = () => ({ color: 'red' });
        const background = () => ({ backgroundColor: 'blue' });
        const cls = css`
            opacity: 1;
            ${color}
            ${background}
        `;

        expect(out()).toBe(`.${cls}{opacity:1;color:red;background-color:blue;}`);
    });

    it('writes strings from functions as text, class names included', () => {
        const child = css({ color: 'red' });
        const fade = keyframes({ to: { opacity: 1 } });
        const cls = css`
            color: ${() => 'gold'};
            animation: ${() => fade} 1s;
            font-family: ${() => child};
        `;

        expect(out()).toContain(`.${cls}{color:gold;animation:${fade} 1s;font-family:${child};}`);
    });

    it('targets a class name written as a selector', () => {
        const child = css({ color: 'red' });
        const cls = css`
            .${child} {
                margin: 0;
            }
        `;

        expect(out()).toContain(`.${cls} .${child}{margin:0;}`);
    });
});

describe('glob', () => {
    beforeEach(() => {
        setup(null);
        extractCss();
    });

    it('writes unscoped CSS from a template', () => {
        glob`
            body {
                margin: 0;
            }
        `;

        expect(out()).toBe('body{margin:0;}');
    });

    it('writes unscoped CSS from a string and an object', () => {
        glob('html, body { padding: 0; }');
        glob({ main: { display: 'block' } });

        expect(out()).toBe('html,body{padding:0;}main{display:block;}');
    });

    it('keeps every call, in order', () => {
        glob({ html: { color: 'red' } });
        glob({ html: { color: 'blue' } });

        expect(out()).toBe('html{color:red;}html{color:blue;}');
    });

    it('writes identical global CSS once', () => {
        glob`html { color: red; }`;
        glob`html { color: red; }`;

        expect(out()).toBe('html{color:red;}');
    });

    it('writes a rule that is the end of a longer rule already written', () => {
        glob({ '.card a': { color: 'red' } });
        glob({ a: { color: 'red' } });

        expect(out()).toBe('.card a{color:red;}a{color:red;}');
    });
});

describe('keyframes', () => {
    beforeEach(() => {
        setup(null);
        extractCss();
    });

    it('writes @keyframes under the returned name', () => {
        const name = keyframes`
            from {
                opacity: 0;
            }
            to {
                opacity: 1;
            }
        `;

        expect(name).toMatch(/^[a-zA-Z_][\w-]*$/);
        expect(out()).toBe(`@keyframes ${name}{from{opacity:0;}to{opacity:1;}}`);
    });

    it('accepts an object', () => {
        const name = keyframes({ '0%': { opacity: 0 }, '100%': { opacity: 1 } });

        expect(out()).toBe(`@keyframes ${name}{0%{opacity:0;}100%{opacity:1;}}`);
    });

    it('writes keyframes even when a scoped rule has the same CSS', () => {
        css({ from: { opacity: 0 } });
        const name = keyframes({ from: { opacity: 0 } });

        expect(out()).toContain(`@keyframes ${name}{from{opacity:0;}}`);
    });

    it('can be used by name in another rule', () => {
        const fade = keyframes`from { opacity: 0; }`;
        const cls = css`
            animation: ${fade} 1s ease-in;
        `;

        expect(out()).toContain(`.${cls}{animation:${fade} 1s ease-in;}`);
    });
});

describe('prefixer', () => {
    afterEach(() => setup(null));

    it('writes each declaration through the prefixer set up', () => {
        setup(null, (key, value) => `-x-${key}:${value};${key}:${value};`);
        extractCss();

        const cls = css({ userSelect: 'none', '&:hover': { opacity: 1 } });
        glob({ body: { margin: 0 } });

        expect(out()).toBe(
            `.${cls}{-x-user-select:none;user-select:none;}` +
                `.${cls}:hover{-x-opacity:1;opacity:1;}` +
                'body{-x-margin:0;margin:0;}'
        );
    });
});
