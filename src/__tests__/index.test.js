import * as goober from '../index';

describe('goober', () => {
    it('exports', () => {
        expect(Object.keys(goober).sort()).toEqual([
            'css',
            'extractCss',
            'glob',
            'keyframes',
            'setup',
            'styled'
        ]);
    });

    it('replaces a cached global rule after extracting the sheet', () => {
        const theme = Object.freeze({ body: Object.freeze({ color: 'teal' }) });
        goober.glob(theme);
        expect(goober.extractCss().trim()).toBe('body{color:teal;}');

        goober.glob`body { color: red; }`;
        goober.glob(theme);
        expect(goober.extractCss()).toBe('body{color:teal;}');

        goober.glob(theme);
        goober.glob`body { color: navy; }`;
        expect(goober.extractCss()).toBe('body{color:navy;}');
    });
});
