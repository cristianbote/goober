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

    it('accepts a style dictionary without an Object prototype', () => {
        const styles = Object.assign(Object.create(null), { color: 'teal' });
        const name = goober.css(styles);

        expect(goober.css({ color: 'teal' })).toBe(name);
        expect(goober.extractCss().trim()).toBe('.' + name + '{color:teal;}');
    });

    it('accepts keyframes without an Object prototype', () => {
        const frames = Object.assign(Object.create(null), {
            from: { opacity: 0 },
            to: { opacity: 1 }
        });
        const name = goober.keyframes(frames);

        expect(goober.extractCss().trim()).toBe(
            '@keyframes ' + name + '{from{opacity:0;}to{opacity:1;}}'
        );
    });
});
