import { h, createContext, render } from 'preact';
import { useContext } from 'preact/hooks';
import { setup, extractCss } from 'goober';
import { createGlobalStyles, glob } from '../index';

describe('createGlobalStyles', () => {
    it('regular', () => {
        setup(h);

        const target = document.createElement('div');

        const GlobalStyle = createGlobalStyles`
            html, body {
                background: dodgerblue;
            }
        `;

        render(
            <div>
                <GlobalStyle />
            </div>,
            target
        );

        expect(extractCss()).toMatchSnapshot();
        expect(target.innerHTML).toMatchSnapshot();
    });

    it('with theme', () => {
        const ThemeContext = createContext();
        const useTheme = () => useContext(ThemeContext);

        setup(h, null, useTheme);

        const target = document.createElement('div');

        const GlobalStyle = createGlobalStyles`
            html, body {
                margin: 0;
                background: ${(props) => props.theme.color};
            }
        `;

        render(
            <ThemeContext.Provider value={{ color: 'blue' }}>
                <div>
                    <GlobalStyle />
                </div>
            </ThemeContext.Provider>,
            target
        );

        expect(extractCss()).toMatchSnapshot();
        expect(target.innerHTML).toMatchSnapshot();
    });
});

describe('global styles', () => {
    beforeEach(() => {
        setup(h);
        extractCss();
    });

    it('keeps every glob call', () => {
        glob`html { color: red; }`;
        glob`body { margin: 0; }`;

        expect(extractCss()).toBe('html{color:red;}body{margin:0;}');
    });

    it('keeps every global component', () => {
        const Html = createGlobalStyles`html { color: red; }`;
        const Body = createGlobalStyles`body { margin: 0; }`;

        render(
            <div>
                <Html />
                <Body />
            </div>,
            document.createElement('div')
        );

        expect(extractCss()).toBe('html{color:red;}body{margin:0;}');
    });

    it('replaces the previous CSS of the same component', () => {
        const Global = createGlobalStyles`
            html {
                color: ${(props) => props.color};
            }
        `;
        const target = document.createElement('div');

        for (const color of ['red', 'blue', 'red']) render(<Global color={color} />, target);

        expect(extractCss()).toBe('html{color:red;}');
    });
});
