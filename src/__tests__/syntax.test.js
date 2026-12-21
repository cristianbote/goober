/**
 * How style objects and CSS text become CSS. Everything goes through the public API:
 * `glob` for unscoped CSS, `css` for CSS scoped to the returned class.
 */
import { css, glob, extractCss, setup } from 'goober';
import { norm } from './util.js';

const out = () => norm(extractCss());

beforeEach(() => {
    setup(null);
    extractCss();
});

describe('object styles', () => {
    it('scopes nested selectors, with & standing for the parent', () => {
        const c = css({
            display: 'block',
            button: { border: '0' },
            '&.nested': { width: '1px', transform: 'scale(1) translate(1px)' }
        });

        expect(out()).toBe(
            `.${c}{display:block;}` +
                `.${c} button{border:0;}` +
                `.${c}.nested{width:1px;transform:scale(1) translate(1px);}`
        );
    });

    it('turns camelCase properties into kebab-case', () => {
        const c = css({ fooBarProperty: 'v', button: { webkitPressSomeButton: '0' } });

        expect(out()).toBe(`.${c}{foo-bar-property:v;}.${c} button{webkit-press-some-button:0;}`);
    });

    it('keeps the case of custom properties', () => {
        glob({ ':root': { '--cP': 'red', '--c-P': 'red', '--cp': 'red' } });

        expect(out()).toBe(':root{--cP:red;--c-P:red;--cp:red;}');
    });

    it('omits null and undefined values, and keeps 0', () => {
        glob({ div: { opacity: 0, color: null, background: undefined } });

        expect(out()).toBe('div{opacity:0;}');
    });

    it('writes BigInt values', () => {
        glob({ div: { zIndex: 1n } });

        expect(out()).toBe('div{z-index:1;}');
    });

    it('writes own declarations before nested rules', () => {
        const c = css({ '&:hover': { color: 'blue' }, color: 'red' });

        expect(out()).toBe(`.${c}{color:red;}.${c}:hover{color:blue;}`);
    });

    it('scopes each selector of a list, and nests lists in lists', () => {
        const c = css({
            '&:hover,&:focus': { border: '0', span: { zIndex: 1 } },
            'p,b': { display: 'block', '&:focus,input': { opacity: 1 } }
        });

        expect(out()).toBe(
            norm(
                `.${c}:hover,.${c}:focus{border:0;}` +
                    `.${c}:hover span,.${c}:focus span{z-index:1;}` +
                    `.${c} p,.${c} b{display:block;}` +
                    `.${c} p:focus,.${c} p input,.${c} b:focus,.${c} b input{opacity:1;}`
            )
        );
    });

    it('puts the parent wherever & stands', () => {
        const c = css({
            '*:has(:focus-visible) > &': { color: 'blue' },
            ':not(.inactive) &': { color: 'red' },
            '& + &': { margin: 0 }
        });

        expect(out()).toBe(
            `*:has(:focus-visible) > .${c}{color:blue;}` +
                `:not(.inactive) .${c}{color:red;}` +
                `.${c} + .${c}{margin:0;}`
        );
    });

    it('only splits selector lists on commas outside parentheses', () => {
        const c = css({
            '*:has(.a, .b) > &, &:hover': { color: 'blue' },
            '&:is(.a, .b) ~ :is(.c, .d)': { color: 'red' },
            '&:not(:is(.a, .b))': { color: 'green' },
            '&:where(.a, .b)': { span: { color: 'gold' } }
        });

        expect(out()).toBe(
            norm(
                `*:has(.a, .b) > .${c}, .${c}:hover{color:blue;}` +
                    `.${c}:is(.a, .b) ~ :is(.c, .d){color:red;}` +
                    `.${c}:not(:is(.a, .b)){color:green;}` +
                    `.${c}:where(.a, .b) span{color:gold;}`
            )
        );
    });

    it('keeps functional selectors whole when nesting unscoped rules', () => {
        glob({ div: { ':where(a, b)': { color: 'blue' } } });

        expect(out()).toBe(norm('div :where(a, b){color:blue;}'));
    });

    it('writes top-level declarations of global styles bare', () => {
        glob({ '--foo': 1, opacity: 1, '@supports': { '--bar': 'none' }, html: { color: 'red' } });

        expect(out()).toBe('--foo:1;opacity:1;@supports{--bar:none;}html{color:red;}');
    });
});

describe('at-rules', () => {
    it('wraps the scoped rule in @media', () => {
        const c = css({ '@media (min-width: 1px)': { position: 'relative' } });

        expect(out()).toBe(`@media (min-width: 1px){.${c}{position:relative;}}`);
    });

    it('nests @supports and @media', () => {
        const c = css({
            '@supports (display: grid)': { '@media (min-width: 1px)': { display: 'grid' } },
            '@supports': { opacity: 1 }
        });

        expect(out()).toBe(
            `@supports (display: grid){@media (min-width: 1px){.${c}{display:grid;}}}` +
                `@supports{.${c}{opacity:1;}}`
        );
    });

    it('does not scope the contents of @keyframes and @font-face', () => {
        const c = css({
            '@font-face': { fontWeight: 100 },
            '@keyframes spin': { from: { opacity: 0 }, '11.1%, 50%': { opacity: 0.5 } }
        });

        expect(c).toBeTruthy();
        expect(out()).toBe(
            norm(
                '@font-face{font-weight:100;}@keyframes spin{from{opacity:0;}11.1%, 50%{opacity:0.5;}}'
            )
        );
    });

    it('moves @import before every rule', () => {
        const c = css({
            textAlign: 'center',
            '@import': "url('path/to')",
            '.logo': { height: '40vmin' }
        });

        expect(out()).toBe(
            `@import url('path/to');.${c}{text-align:center;}.${c} .logo{height:40vmin;}`
        );
    });

    it('writes a whole stylesheet', () => {
        const c = css({
            '@import': "url('path/to')",
            '@font-face': { 'font-weight': 100 },
            'text-align': 'center',
            '.logo': { animation: 'spin infinite 20s linear', 'pointer-events': 'none' },
            '.link': { color: '#61dafb' },
            '@keyframes spin': {
                from: { transform: 'rotate(0deg)' },
                to: { transform: 'rotate(360deg)' }
            }
        });

        expect(out()).toBe(
            "@import url('path/to');" +
                `.${c}{text-align:center;}` +
                '@font-face{font-weight:100;}' +
                `.${c} .logo{animation:spin infinite 20s linear;pointer-events:none;}` +
                `.${c} .link{color:#61dafb;}` +
                '@keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}'
        );
    });
});

describe('CSS text', () => {
    it('reads declarations, nested rules and at-rules', () => {
        const c = css`
            color: red;
            @media screen and (min-width: 100px) {
                opacity: 1;
                span {
                    margin: 1px;
                    b {
                        margin: 2px;
                    }
                }
            }
            .a {
                background-image: url('/path-to.png');
                box-shadow: 0 1px rgba(0, 2, 33, 4) inset;
            }
            &:hover {
                -webkit-touch: none;
            }
            opacity: 0;
        `;

        expect(out()).toBe(
            norm(
                `.${c}{color:red;opacity:0;}` +
                    `@media screen and (min-width: 100px){.${c}{opacity:1;}.${c} span{margin:1px;}.${c} span b{margin:2px;}}` +
                    `.${c} .a{background-image:url('/path-to.png');box-shadow:0 1px rgba(0, 2, 33, 4) inset;}` +
                    `.${c}:hover{-webkit-touch:none;}`
            )
        );
    });

    it('reads @keyframes', () => {
        glob`
            @keyframes foo {
                0% { opacity: 0; }
                50% { opacity: 1; }
            }
        `;

        expect(out()).toBe('@keyframes foo{0%{opacity:0;}50%{opacity:1;}}');
    });

    it('reads selector lists over several lines', () => {
        const c = css`
            .a,
            &:hover {
                color: red;
            }
        `;

        expect(out()).toBe(norm(`.${c} .a, .${c}:hover{color:red;}`));
    });

    it('strips comments', () => {
        const c = css`
            color: red;
            /*
                some comment
            */
            transform: translate3d(0, 0, 0);
            /**
             * other comment
             */
            font-size: xx-large; /* inline comment */
            /* foo: bar */
            font-weight: bold;
        `;

        expect(out()).toBe(
            norm(
                `.${c}{color:red;transform:translate3d(0, 0, 0);font-size:xx-large;font-weight:bold;}`
            )
        );
    });

    it('reads any run of whitespace as one space, and trims values', () => {
        glob(
            'a {\n\tmargin: 0  auto;\n\tpadding:\t1px /* y */ 2px;\n\tfont-size: first\n\t\tsecond;\n}'
        );

        expect(extractCss()).toBe('a{margin:0 auto;padding:1px 2px;font-size:first second;}');
    });

    it('keeps any valid identifier', () => {
        glob`
            :root {
                --azAZ-_中文09: 0;
            }
        `;

        expect(out()).toBe(':root{--azAZ-_中文09:0;}');
    });

    it('keeps quotes, slashes and markup in values', () => {
        const svg = `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M7.5 36.7h58.4v10.6H7.5z"/></svg>')`;
        glob(`div { background: ${svg}
            center/contain; }`);

        expect(extractCss()).toBe(`div{background:${svg} center/contain;}`);
    });

    it('reads CSS on one line', () => {
        glob(
            'h1 { font-size: 1rem; } @media only screen and (min-width: 850px) { h1 { font-size: 2rem; } }'
        );

        expect(out()).toBe(
            'h1{font-size:1rem;}@media only screen and (min-width: 850px){h1{font-size:2rem;}}'
        );
    });

    it('reads a declaration right after a closing brace', () => {
        const c = css`
            &:hover {
                color: blue;
            }
            color: red;
        `;

        expect(out()).toBe(`.${c}{color:red;}.${c}:hover{color:blue;}`);
    });

    it('reads @import', () => {
        glob`@import url('a.css'); html { color: red; }`;

        expect(out()).toBe("@import url('a.css');html{color:red;}");
    });

    it('reads :has() and other functional selectors in lists', () => {
        const c = css`
            label:has(input, select),
            :has(foo, boo) {
                color: red;
            }
        `;

        expect(out()).toBe(
            norm(`.${c} label:has(input, select), .${c} :has(foo, boo){color:red;}`)
        );
    });
});
